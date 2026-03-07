from __future__ import annotations

from typing import Optional

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import create_access_token, create_refresh_token, get_password_hash, verify_password
from app.models.user import User
from app.schemas.user import AuthResponse, Token, UserCreate, UserRead


async def get_user_by_email(session: AsyncSession, email: str) -> Optional[User]:
    result = await session.execute(select(User).where(User.email == email))
    return result.scalar_one_or_none()


async def get_user_by_id(session: AsyncSession, user_id: str) -> Optional[User]:
    result = await session.execute(select(User).where(User.id == user_id))
    return result.scalar_one_or_none()


async def create_user(session: AsyncSession, user_in: UserCreate) -> User:
    user = User(
        email=user_in.email.lower(),
        name=user_in.name,
        avatar_url=str(user_in.avatar_url) if user_in.avatar_url else None,
        hashed_password=get_password_hash(user_in.password),
    )
    session.add(user)

    try:
        await session.commit()
    except IntegrityError:
        await session.rollback()
        raise

    await session.refresh(user)
    return user


async def create_oauth_user(session: AsyncSession, email: str, name: str, avatar_url: Optional[str]) -> User:
    user = User(
        email=email.lower(),
        name=name,
        avatar_url=avatar_url,
        hashed_password=get_password_hash(email + "_oauth"),
    )
    session.add(user)
    try:
        await session.commit()
    except IntegrityError:
        await session.rollback()
        raise
    await session.refresh(user)
    return user


async def authenticate_user(session: AsyncSession, email: str, password: str) -> Optional[User]:
    user = await get_user_by_email(session, email.lower())
    if not user:
        return None
    if not verify_password(password, user.hashed_password):
        return None
    return user


def build_auth_response(user: User) -> AuthResponse:
    tokens = Token(
        access_token=create_access_token(user.id),
        refresh_token=create_refresh_token(user.id),
    )
    return AuthResponse(user=UserRead.model_validate(user), tokens=tokens)
