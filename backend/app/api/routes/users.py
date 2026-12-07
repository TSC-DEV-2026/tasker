from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User, UserRole
from app.schemas.user import UserCreate, UserDetail, UserPublic, UserUpdate
from app.services.auth_service import AuthService

router = APIRouter(prefix="/users", tags=["users"])


@router.post("", response_model=UserDetail, status_code=201)
def create_user(
    payload: UserCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> User:
    return AuthService(db).create_user(payload, current_user)


@router.get("", response_model=list[UserDetail] | list[UserPublic])
def list_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[UserDetail] | list[UserPublic]:
    users = AuthService(db).list_users(current_user)
    if current_user.role == UserRole.ADMIN:
        return [UserDetail.model_validate(user) for user in users]
    return [UserPublic.model_validate(user) for user in users]


@router.patch("/{user_id}", response_model=UserDetail)
def update_user(
    user_id: int,
    payload: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> User:
    return AuthService(db).update_user(user_id, payload, current_user)


@router.get("/{user_id}", response_model=UserDetail)
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> User:
    return AuthService(db).get_user(user_id, current_user)
