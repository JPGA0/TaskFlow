from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field
from typing import Optional

class ListBase(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    position: int
    archived: bool = False
    color: Optional[str] = Field(default=None, max_length=32)

class ListCreate(ListBase):
    board_id: str

class ListRead(ListBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    board_id: str
    created_at: datetime

class ListUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1, max_length=120)
    position: Optional[int] = None
    archived: Optional[bool] = None
    color: Optional[str] = Field(default=None, max_length=32)


class ListReorder(BaseModel):
    position: int = Field(ge=0)
