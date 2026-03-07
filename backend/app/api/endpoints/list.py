from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user, get_db_session
from app.schemas.list import ListCreate, ListRead, ListUpdate, ListReorder
from app.models.list import List
from app.services import list as list_service

router = APIRouter()

@router.post("/", response_model=ListRead, status_code=status.HTTP_201_CREATED)
async def create_list(
    list_in: ListCreate,
    session: AsyncSession = Depends(get_db_session),
    current_user=Depends(get_current_user),
) -> ListRead:
    lst = await list_service.create_list(session, list_in, current_user.id)
    return ListRead.model_validate(lst)

@router.get("/board/{board_id}", response_model=list[ListRead])
async def list_lists(
    board_id: str,
    session: AsyncSession = Depends(get_db_session),
    current_user=Depends(get_current_user),
) -> list[ListRead]:
    lists = await list_service.get_board_lists(session, board_id, current_user.id)
    return [ListRead.model_validate(l) for l in lists]

@router.get("/{list_id}", response_model=ListRead)
async def get_list(
    list_id: str,
    session: AsyncSession = Depends(get_db_session),
    current_user=Depends(get_current_user),
) -> ListRead:
    lst = await list_service.get_list(session, list_id, current_user.id)
    if not lst:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="List not found")
    return ListRead.model_validate(lst)

@router.patch("/{list_id}", response_model=ListRead)
async def update_list(
    list_id: str,
    list_in: ListUpdate,
    session: AsyncSession = Depends(get_db_session),
    current_user=Depends(get_current_user),
) -> ListRead:
    lst = await list_service.update_list(session, list_id, list_in, current_user.id)
    if not lst:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="List not found")
    return ListRead.model_validate(lst)


@router.patch("/{list_id}/reorder", response_model=ListRead)
async def reorder_list(
    list_id: str,
    list_in: ListReorder,
    session: AsyncSession = Depends(get_db_session),
    current_user=Depends(get_current_user),
) -> ListRead:
    lst = await list_service.reorder_list(session, list_id, list_in.position, current_user.id)
    if not lst:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="List not found")
    return ListRead.model_validate(lst)

@router.delete("/{list_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_list(
    list_id: str,
    session: AsyncSession = Depends(get_db_session),
    current_user=Depends(get_current_user),
):
    await list_service.delete_list(session, list_id, current_user.id)
    return None
