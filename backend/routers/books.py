from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..db import get_db

router = APIRouter(prefix="/books", tags=["books"])


@router.get("/", response_model=List[schemas.BookOut])
def list_books(db: Session = Depends(get_db)):
    books = db.query(models.Book).order_by(models.Book.created_at.desc()).all()
    return [
        schemas.BookOut(
            id=b.id,
            title=b.title,
            genre=b.genre,
            description=b.description,
            cover=b.cover,
            rating=float(b.rating or 0),
        )
        for b in books
    ]


@router.get("/{book_id}", response_model=schemas.BookOut)
def get_book(book_id: int, db: Session = Depends(get_db)):
    book = db.query(models.Book).filter(models.Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Книга не найдена")
    return schemas.BookOut(
        id=book.id,
        title=book.title,
        genre=book.genre,
        description=book.description,
        cover=book.cover,
        rating=float(book.rating or 0),
    )


@router.post("/", response_model=schemas.BookOut)
def create_book(book_in: schemas.BookCreate, db: Session = Depends(get_db)):
    if not book_in.title:
        raise HTTPException(status_code=400, detail="Название книги обязательно")

    book = models.Book(
        title=book_in.title,
        genre=book_in.genre,
        description=book_in.description,
        cover=book_in.cover,
        rating=book_in.rating,
    )
    db.add(book)
    db.commit()
    db.refresh(book)
    return get_book(book.id, db)


@router.put("/{book_id}", response_model=schemas.BookOut)
def update_book(book_id: int, book_in: schemas.BookUpdate, db: Session = Depends(get_db)):
    book = db.query(models.Book).filter(models.Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Книга не найдена")

    if not book_in.title:
        raise HTTPException(status_code=400, detail="Название книги обязательно")

    book.title = book_in.title
    book.genre = book_in.genre
    book.description = book_in.description
    book.cover = book_in.cover
    book.rating = book_in.rating

    db.commit()
    db.refresh(book)
    return get_book(book.id, db)


@router.delete("/{book_id}")
def delete_book(book_id: int, db: Session = Depends(get_db)):
    book = db.query(models.Book).filter(models.Book.id == book_id).first()
    if not book:
        raise HTTPException(status_code=404, detail="Книга не найдена")

    db.delete(book)
    db.commit()
    return {"message": "Книга удалена", "book": {"id": book_id}}
