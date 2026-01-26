from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..db import get_db

router = APIRouter(prefix="/reviews", tags=["reviews"])


@router.get("/", response_model=List[schemas.ReviewOut])
def list_reviews(db: Session = Depends(get_db)):
    reviews = db.query(models.Review).order_by(models.Review.created_at.desc()).all()
    return [
        schemas.ReviewOut(
            id=r.id,
            name=r.name,
            location=r.location,
            avatar=r.avatar,
            rating=r.rating,
            text=r.text,
            book=r.book,
        )
        for r in reviews
    ]


@router.get("/{review_id}", response_model=schemas.ReviewOut)
def get_review(review_id: int, db: Session = Depends(get_db)):
    review = db.query(models.Review).filter(models.Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Отзыв не найден")
    return schemas.ReviewOut(
        id=review.id,
        name=review.name,
        location=review.location,
        avatar=review.avatar,
        rating=review.rating,
        text=review.text,
        book=review.book,
    )


@router.post("/", response_model=schemas.ReviewOut)
def create_review(review_in: schemas.ReviewCreate, db: Session = Depends(get_db)):
    if not review_in.name or not review_in.text or not review_in.rating:
        raise HTTPException(status_code=400, detail="Имя, текст и рейтинг обязательны")

    if review_in.rating < 1 or review_in.rating > 5:
        raise HTTPException(status_code=400, detail="Рейтинг должен быть от 1 до 5")

    review = models.Review(
        name=review_in.name,
        location=review_in.location,
        avatar=review_in.avatar,
        rating=review_in.rating,
        text=review_in.text,
        book=review_in.book,
    )
    db.add(review)
    db.commit()
    db.refresh(review)
    return get_review(review.id, db)


@router.put("/{review_id}", response_model=schemas.ReviewOut)
def update_review(review_id: int, review_in: schemas.ReviewUpdate, db: Session = Depends(get_db)):
    review = db.query(models.Review).filter(models.Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Отзыв не найден")

    if not review_in.name or not review_in.text or not review_in.rating:
        raise HTTPException(status_code=400, detail="Имя, текст и рейтинг обязательны")

    if review_in.rating < 1 or review_in.rating > 5:
        raise HTTPException(status_code=400, detail="Рейтинг должен быть от 1 до 5")

    review.name = review_in.name
    review.location = review_in.location
    review.avatar = review_in.avatar
    review.rating = review_in.rating
    review.text = review_in.text
    review.book = review_in.book

    db.commit()
    db.refresh(review)
    return get_review(review.id, db)


@router.delete("/{review_id}")
def delete_review(review_id: int, db: Session = Depends(get_db)):
    review = db.query(models.Review).filter(models.Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Отзыв не найден")

    db.delete(review)
    db.commit()
    return {"message": "Отзыв удален", "review": {"id": review_id}}
