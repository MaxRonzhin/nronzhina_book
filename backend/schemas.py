from typing import List, Optional

from pydantic import BaseModel, Field


class Achievement(BaseModel):
    title: str = ""
    text: str = ""


class AuthorBase(BaseModel):
    name: str = Field(..., max_length=255)
    subtitle: Optional[str] = None
    description: Optional[str] = None
    photo: Optional[str] = None
    booksCount: int = 0
    readersCount: int = 0
    rating: float = 0.0
    bio: Optional[str] = None
    achievements: List[Achievement] = []
    email: Optional[str] = None
    phone: Optional[str] = None


class AuthorOut(AuthorBase):
    class Config:
        orm_mode = True


class BookBase(BaseModel):
    title: str
    genre: Optional[str] = None
    description: Optional[str] = None
    cover: Optional[str] = None
    rating: float = 0.0


class BookCreate(BookBase):
    pass


class BookUpdate(BookBase):
    pass


class BookOut(BookBase):
    id: int

    class Config:
        orm_mode = True


class ReviewBase(BaseModel):
    name: str
    location: Optional[str] = None
    avatar: Optional[str] = None
    rating: int
    text: str
    book: Optional[str] = None


class ReviewCreate(ReviewBase):
    pass


class ReviewUpdate(ReviewBase):
    pass


class ReviewOut(ReviewBase):
    id: int

    class Config:
        orm_mode = True
