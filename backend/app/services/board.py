from __future__ import annotations

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.models.board import Board

async def create_board(session: AsyncSession, board_in, owner_id: str):
    board = Board(
        title=board_in.title,
        description=board_in.description,
        bg_color=board_in.bg_color,
        is_private=board_in.is_private,
        owner_id=owner_id,
    )
    session.add(board)
    await session.commit()
    await session.refresh(board)
    return board

async def get_user_boards(session: AsyncSession, owner_id: str):
    result = await session.execute(select(Board).where(Board.owner_id == owner_id))
    return result.scalars().all()

async def get_board(session: AsyncSession, board_id: str, owner_id: str):
    result = await session.execute(select(Board).where(Board.id == board_id, Board.owner_id == owner_id))
    return result.scalar_one_or_none()

async def update_board(session: AsyncSession, board_id: str, board_in, owner_id: str):
    board = await get_board(session, board_id, owner_id)
    if not board:
        return None
    for field in ['title', 'description', 'bg_color', 'is_private']:
        setattr(board, field, getattr(board_in, field, getattr(board, field)))
    await session.commit()
    await session.refresh(board)
    return board

async def delete_board(session: AsyncSession, board_id: str, owner_id: str):
    board = await get_board(session, board_id, owner_id)
    if board:
        await session.delete(board)
        await session.commit()
