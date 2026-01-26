from datetime import datetime

from sqlalchemy import CheckConstraint, Column, Integer, String, Text, DateTime, DECIMAL

from .db import Base


class Author(Base):
    __tablename__ = "author"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    subtitle = Column(String(255))
    description = Column(Text)
    photo = Column(String(500))
    books_count = Column(Integer, default=0)
    readers_count = Column(Integer, default=0)
    rating = Column(DECIMAL(3, 1), default=0)
    bio = Column(Text)
    achievement1_title = Column(String(255))
    achievement1_text = Column(String(255))
    achievement2_title = Column(String(255))
    achievement2_text = Column(String(255))
    achievement3_title = Column(String(255))
    achievement3_text = Column(String(255))
    email = Column(String(255))
    phone = Column(String(50))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)


class Book(Base):
    __tablename__ = "books"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    genre = Column(String(100))
    description = Column(Text)
    cover = Column(String(500))
    rating = Column(DECIMAL(3, 1), default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)


class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    location = Column(String(255))
    avatar = Column(String(500))
    rating = Column(Integer, nullable=False)
    text = Column(Text, nullable=False)
    book = Column(String(255))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)

    __table_args__ = (
        CheckConstraint("rating >= 1 AND rating <= 5", name="rating_range_check"),
    )
