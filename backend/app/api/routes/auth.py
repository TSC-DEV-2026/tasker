from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user, get_optional_refresh_token
from app.db.session import get_db
from app.models.user import User
from app.schemas.user import (
    AccessTokenResponse,
    ChangePasswordRequest,
    ForgotPasswordRequest,
    LoginRequest,
    RefreshRequest,
    ResetPasswordRequest,
    TokenResponse,
    UserDetail,
)
from app.services.auth_service import AuthService

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Login",
    description="Confere CPF e senha no Auther e devolve access e refresh tokens.",
)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> TokenResponse:
    service = AuthService(db)
    access_token, refresh_token, user = service.login(payload.cpf, payload.password)
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        user=UserDetail.model_validate(user),
    )


@router.post(
    "/refresh",
    response_model=AccessTokenResponse,
    summary="Renovar tokens",
)
def refresh(payload: RefreshRequest, db: Session = Depends(get_db)) -> AccessTokenResponse:
    service = AuthService(db)
    access_token, refresh_token, _user = service.refresh(payload.refresh_token)
    return AccessTokenResponse(access_token=access_token, refresh_token=refresh_token)


@router.post("/logout", summary="Sair deste aparelho")
def logout(
    payload: RefreshRequest | None = None,
    db: Session = Depends(get_db),
    header_refresh: str | None = Depends(get_optional_refresh_token),
) -> dict[str, str]:
    token = payload.refresh_token if payload else header_refresh
    AuthService(db).logout(token)
    return {"message": "Logout realizado."}


@router.post("/logout-all", summary="Sair de todos os aparelhos")
def logout_all(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict[str, str]:
    AuthService(db).logout_all(current_user)
    return {"message": "Todas as sessões foram encerradas."}


@router.post("/change-password", summary="Trocar senha")
def change_password(
    payload: ChangePasswordRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> dict[str, str]:
    AuthService(db).change_password(
        current_user,
        payload.current_password,
        payload.new_password,
    )
    return {"message": "Senha alterada. Faça login novamente."}


@router.post("/forgot-password", summary="Esqueci a senha")
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)) -> dict[str, str]:
    AuthService(db).forgot_password(payload.email)
    return {"message": "Se o e-mail estiver cadastrado, enviaremos o link para definir a senha."}


@router.post("/reset-password", summary="Definir senha pelo link do e-mail")
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)) -> dict[str, str]:
    AuthService(db).reset_password(payload.token, payload.new_password)
    return {"message": "Senha definida. Você já pode entrar."}


@router.get("/me", response_model=UserDetail, summary="Usuário autenticado")
def me(current_user: User = Depends(get_current_user)) -> User:
    return current_user
