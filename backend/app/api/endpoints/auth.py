from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db_session
from app.schemas.user import AuthResponse, UserCreate, UserLogin, UserRead
from app.services import auth as auth_service

router = APIRouter()


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def register_user(user_in: UserCreate, session: AsyncSession = Depends(get_db_session)) -> AuthResponse:
    existing_user = await auth_service.get_user_by_email(session, user_in.email)
    if existing_user:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    user = await auth_service.create_user(session, user_in)
    return auth_service.build_auth_response(user)


@router.post("/login", response_model=AuthResponse)
async def login_user(credentials: UserLogin, session: AsyncSession = Depends(get_db_session)) -> AuthResponse:
    user = await auth_service.authenticate_user(session, credentials.email, credentials.password)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    return auth_service.build_auth_response(user)


@router.get("/me", response_model=UserRead)
async def read_current_user(current_user=Depends(get_current_user)) -> UserRead:
    return UserRead.model_validate(current_user)
