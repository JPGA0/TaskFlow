from __future__ import annotations

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from app.models.list import List

async def create_list(session: AsyncSession, list_in, owner_id: str):
    lst = List(
        title=list_in.title,
        position=list_in.position,
        board_id=str(list_in.board_id),
        archived=list_in.archived,
        color=getattr(list_in, "color", None),
    )
    session.add(lst)
    await session.commit()
    await session.refresh(lst)
    return lst

async def get_board_lists(session: AsyncSession, board_id: str, owner_id: str):
    result = await session.execute(
        select(List).where(List.board_id == board_id).order_by(List.position)
    )
    return result.scalars().all()

async def get_list(session: AsyncSession, list_id: str, owner_id: str):
    result = await session.execute(select(List).where(List.id == list_id))
    return result.scalar_one_or_none()

async def update_list(session: AsyncSession, list_id: str, list_in, owner_id: str):
    lst = await get_list(session, list_id, owner_id)
    if not lst:
        return None
    for field in getattr(list_in, "model_fields_set", set()):
        setattr(lst, field, getattr(list_in, field))
    await session.commit()
    await session.refresh(lst)
    return lst

async def delete_list(session: AsyncSession, list_id: str, owner_id: str):
    lst = await get_list(session, list_id, owner_id)
    if lst:
        await session.delete(lst)
        await session.commit()


async def reorder_list(session: AsyncSession, list_id: str, new_position: int, owner_id: str):
    lst = await get_list(session, list_id, owner_id)
    if not lst:
        return None

    lists = await get_board_lists(session, lst.board_id, owner_id)
    lists = [l for l in lists if l.id != list_id]

    if new_position < 0:
        new_position = 0
    if new_position > len(lists):
        new_position = len(lists)

    lists.insert(new_position, lst)

    for idx, item in enumerate(lists):
        if item.position != idx:
            item.position = idx

    await session.commit()
    await session.refresh(lst)
    return lst
