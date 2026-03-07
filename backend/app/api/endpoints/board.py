from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db_session
from app.schemas.board import BoardCreate, BoardRead, BoardUpdate
from app.models.board import Board
from app.services import board as board_service

router = APIRouter()

@router.post("/", response_model=BoardRead, status_code=status.HTTP_201_CREATED)
async def create_board(
    board_in: BoardCreate,
    session: AsyncSession = Depends(get_db_session),
    current_user=Depends(get_current_user),
) -> BoardRead:
    board = await board_service.create_board(session, board_in, current_user.id)
    return BoardRead.model_validate(board)

@router.get("/", response_model=list[BoardRead])
async def list_boards(
    session: AsyncSession = Depends(get_db_session),
    current_user=Depends(get_current_user),
) -> list[BoardRead]:
    boards = await board_service.get_user_boards(session, current_user.id)
    return [BoardRead.model_validate(b) for b in boards]

@router.get("/{board_id}", response_model=BoardRead)
async def get_board(
    board_id: str,
    session: AsyncSession = Depends(get_db_session),
    current_user=Depends(get_current_user),
) -> BoardRead:
    board = await board_service.get_board(session, board_id, current_user.id)
    if not board:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Board not found")
    return BoardRead.model_validate(board)

@router.patch("/{board_id}", response_model=BoardRead)
async def update_board(
    board_id: str,
    board_in: BoardUpdate,
    session: AsyncSession = Depends(get_db_session),
    current_user=Depends(get_current_user),
) -> BoardRead:
    board = await board_service.update_board(session, board_id, board_in, current_user.id)
    if not board:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Board not found")
    return BoardRead.model_validate(board)

@router.delete("/{board_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_board(
    board_id: str,
    session: AsyncSession = Depends(get_db_session),
    current_user=Depends(get_current_user),
):
    await board_service.delete_board(session, board_id, current_user.id)
    return None
