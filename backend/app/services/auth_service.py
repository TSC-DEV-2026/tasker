from datetime import datetime, timedelta, timezone
import jwt
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.exceptions import AppError, ConflictError, ForbiddenError, NotFoundError, UnauthorizedError
from app.core.logger import get_logger
from app.core.permissions import require_admin, same_organization
from app.core.security import (
    create_access_token,
    decode_access_token,
    generate_refresh_token,
    hash_refresh_token,
    normalize_cpf,
)
from app.models.organization import Organization
from app.models.refresh_token import RefreshToken
from app.models.user import User, UserRole
from app.repositories.organization_repository import OrganizationRepository
from app.repositories.refresh_token_repository import RefreshTokenRepository
from app.repositories.user_repository import UserRepository
from app.schemas.user import UserCreate, UserUpdate
from app.services.authenticator_client import AuthenticatorClient, get_authenticator
from app.services.project_service import ProjectService

logger = get_logger("app.auth")

INVALID_LOGIN = "CPF ou senha inválidos."
EXPIRED_SESSION = "Sessão expirada. Faça login novamente."


class AuthService:
    def __init__(self, db: Session, authenticator: AuthenticatorClient | None = None) -> None:
        self.db = db
        self.users = UserRepository(db)
        self.organizations = OrganizationRepository(db)
        self.refresh_tokens = RefreshTokenRepository(db)
        self.authenticator = authenticator or get_authenticator()

    def create_user(self, payload: UserCreate, actor: User) -> User:
        require_admin(actor)
        cpf = self._valid_cpf(payload.cpf)
        if self.users.get_by_cpf(cpf):
            raise ConflictError("CPF já cadastrado no Tasker.")

        person_id = self._upsert_person(cpf, payload.name, payload.email)
        if self.users.get_by_person_id(person_id):
            raise ConflictError("CPF já cadastrado no Tasker.")

        user = User(
            organization_id=actor.organization_id,
            cpf=cpf,
            person_id=person_id,
            name=payload.name.strip(),
            role=payload.role,
            is_active=True,
        )
        try:
            self.users.add(user)
            ProjectService(self.db).ensure_general(actor.organization_id, actor.id)
            self.db.commit()
            self.db.refresh(user)
        except IntegrityError:
            self.db.rollback()
            raise ConflictError("CPF já cadastrado no Tasker.")
        return user

    def create_admin(
        self,
        name: str,
        cpf: str,
        email: str | None = None,
        organization_name: str | None = None,
    ) -> User:
        cpf = normalize_cpf(cpf)
        if len(cpf) != 11:
            raise ValueError("Informe um CPF com 11 dígitos.")
        if self.users.get_by_cpf(cpf):
            raise ValueError("CPF já cadastrado no Tasker.")

        org_name = (organization_name or f"Organização de {name}").strip()
        if not org_name:
            raise ValueError("O nome da organização é obrigatório.")

        try:
            person_id = self._upsert_person(cpf, name, email)
        except AppError as exc:
            raise ValueError(exc.message) from None

        organization = Organization(name=org_name)
        try:
            self.organizations.add(organization)
            user = User(
                organization_id=organization.id,
                cpf=cpf,
                person_id=person_id,
                name=name.strip(),
                role=UserRole.ADMIN,
                is_active=True,
            )
            self.users.add(user)
            ProjectService(self.db).ensure_general(organization.id, user.id)
            self.db.commit()
            self.db.refresh(user)
        except IntegrityError:
            self.db.rollback()
            raise ValueError("CPF já cadastrado no Tasker.")
        return user

    def change_password(self, actor: User, current_password: str, new_password: str) -> None:
        if actor.person_id is None:
            raise UnauthorizedError(EXPIRED_SESSION)
        self.authenticator.change_password(actor.person_id, current_password, new_password)
        self._revoke_all(actor)
        self.db.commit()

    def forgot_password(self, email: str) -> None:
        try:
            self.authenticator.forgot_password(email.strip(), get_settings().public_app_url)
        except AppError as exc:
            if exc.status_code >= 500:
                raise
            logger.info("forgot-password recusado pelo autenticador: %s", exc.message)

    def reset_password(self, token: str, new_password: str) -> None:
        self.authenticator.reset_password(token, new_password)

    def update_user(self, user_id: int, payload: UserUpdate, actor: User) -> User:
        require_admin(actor)
        user = self._get_org_user(user_id, actor)

        next_role = payload.role if payload.role is not None else user.role
        next_active = payload.is_active if payload.is_active is not None else user.is_active
        losing_admin = user.role == UserRole.ADMIN and user.is_active and (
            next_role != UserRole.ADMIN or next_active is False
        )
        if losing_admin:
            active_admins = [
                item
                for item in self.users.list_by_organization(actor.organization_id)
                if item.role == UserRole.ADMIN and item.is_active
            ]
            if len(active_admins) <= 1:
                raise ConflictError("Não é possível remover o último administrador ativo.")

        if payload.name is not None:
            user.name = payload.name.strip()
        if payload.role is not None:
            user.role = payload.role
        if payload.is_active is not None:
            if user.is_active and payload.is_active is False:
                self._revoke_all(user)
            user.is_active = payload.is_active

        self.db.commit()
        self.db.refresh(user)
        return user

    def list_users(self, actor: User) -> list[User]:
        return self.users.list_by_organization(actor.organization_id)

    def get_user(self, user_id: int, actor: User) -> User:
        require_admin(actor)
        return self._get_org_user(user_id, actor)

    def login(self, cpf: str, password: str) -> tuple[str, str, User]:
        cpf = normalize_cpf(cpf)
        if len(cpf) != 11:
            raise UnauthorizedError(INVALID_LOGIN)
        try:
            person = self.authenticator.verify(cpf, password)
        except AppError as exc:
            if exc.status_code >= 500:
                raise
            raise UnauthorizedError(INVALID_LOGIN) from None
        if not person.is_active:
            raise UnauthorizedError(INVALID_LOGIN)

        user = self.users.get_by_person_id(person.person_id) or self.users.get_by_cpf(person.cpf)
        if user is None or not user.is_active:
            raise ForbiddenError("Seu CPF não tem acesso ao Tasker.")

        user.person_id = person.person_id
        user.cpf = person.cpf
        user.auth_version = person.auth_version
        access_token = create_access_token(user.id, user.role.value, user.token_version)
        refresh_plain, _refresh = self._issue_refresh_token(user.id)
        self.db.commit()
        self.db.refresh(user)
        return access_token, refresh_plain, user

    def refresh(self, refresh_token: str) -> tuple[str, str, User]:
        token_hash = hash_refresh_token(refresh_token)
        stored = self.refresh_tokens.get_by_hash(token_hash)
        now = datetime.now(timezone.utc)

        if (
            stored is None
            or stored.revoked_at is not None
            or stored.expires_at <= now
        ):
            raise UnauthorizedError(EXPIRED_SESSION)

        user = self.users.get_by_id(stored.user_id)
        if user is None or not user.is_active or user.person_id is None:
            raise UnauthorizedError(EXPIRED_SESSION)

        if not self._person_still_valid(user):
            self._revoke_all(user)
            self.db.commit()
            raise UnauthorizedError(EXPIRED_SESSION)

        self.refresh_tokens.revoke(stored)
        access_token = create_access_token(user.id, user.role.value, user.token_version)
        refresh_plain, _new = self._issue_refresh_token(user.id)
        self.db.commit()
        return access_token, refresh_plain, user

    def logout(self, refresh_token: str | None) -> None:
        if not refresh_token:
            return
        stored = self.refresh_tokens.get_by_hash(hash_refresh_token(refresh_token))
        if stored is not None and stored.revoked_at is None:
            self.refresh_tokens.revoke(stored)
            self.db.commit()

    def logout_all(self, actor: User) -> None:
        self._revoke_all(actor)
        self.db.commit()

    def get_user_from_access_token(self, token: str) -> User:
        try:
            payload = decode_access_token(token)
        except jwt.ExpiredSignatureError:
            raise UnauthorizedError("Token expirado.")
        except jwt.InvalidTokenError:
            raise UnauthorizedError("Token inválido.")

        user_id = payload.get("sub")
        if not user_id:
            raise UnauthorizedError("Token inválido.")

        try:
            parsed_id = int(user_id)
        except (TypeError, ValueError):
            raise UnauthorizedError("Token inválido.")

        user = self.users.get_by_id(parsed_id)
        if user is None or not user.is_active:
            raise UnauthorizedError("Usuário inativo ou inexistente.")
        if payload.get("ver", 0) != user.token_version:
            raise UnauthorizedError(EXPIRED_SESSION)
        return user

    def _person_still_valid(self, user: User) -> bool:
        try:
            person = self.authenticator.person_state(user.person_id)
        except AppError as exc:
            if exc.status_code >= 500:
                logger.warning("autenticador indisponível no refresh user_id=%s", user.id)
                return True
            return False
        if not person.is_active:
            return False
        return user.auth_version is None or person.auth_version == user.auth_version

    def _revoke_all(self, user: User) -> None:
        user.token_version += 1
        self.refresh_tokens.revoke_all_for_user(user.id)

    def _upsert_person(self, cpf: str, name: str, email: str | None) -> int:
        person_id, _created = self.authenticator.upsert_person(
            cpf=cpf,
            email=(email or "").strip() or None,
            full_name=name.strip(),
            redirect_url=get_settings().public_app_url,
        )
        return person_id

    @staticmethod
    def _valid_cpf(value: str) -> str:
        cpf = normalize_cpf(value)
        if len(cpf) != 11:
            raise AppError("Informe um CPF com 11 dígitos.", 422)
        return cpf

    def _get_org_user(self, user_id: int, actor: User) -> User:
        user = self.users.get_by_id(user_id)
        if user is None or not same_organization(actor, user):
            raise NotFoundError("Usuário não encontrado.")
        return user

    def _issue_refresh_token(self, user_id: int) -> tuple[str, RefreshToken]:
        settings = get_settings()
        plain = generate_refresh_token()
        record = RefreshToken(
            user_id=user_id,
            token_hash=hash_refresh_token(plain),
            expires_at=datetime.now(timezone.utc)
            + timedelta(days=settings.refresh_token_expire_days),
        )
        self.refresh_tokens.add(record)
        return plain, record
