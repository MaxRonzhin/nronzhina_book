from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas
from ..db import get_db

router = APIRouter(prefix="/author", tags=["author"])


@router.get("/", response_model=schemas.AuthorOut)
def get_author(db: Session = Depends(get_db)):
    author = db.query(models.Author).first()
    if not author:
        raise HTTPException(status_code=404, detail="Данные автора не найдены")

    achievements = []
    if author.achievement1_title:
        achievements.append(
            schemas.Achievement(
                title=author.achievement1_title,
                text=author.achievement1_text or "",
            )
        )
    if author.achievement2_title:
        achievements.append(
            schemas.Achievement(
                title=author.achievement2_title,
                text=author.achievement2_text or "",
            )
        )
    if author.achievement3_title:
        achievements.append(
            schemas.Achievement(
                title=author.achievement3_title,
                text=author.achievement3_text or "",
            )
        )

    return schemas.AuthorOut(
        name=author.name,
        subtitle=author.subtitle,
        description=author.description,
        photo=author.photo,
        booksCount=author.books_count or 0,
        readersCount=author.readers_count or 0,
        rating=float(author.rating or 0),
        bio=author.bio,
        achievements=achievements,
        email=author.email,
        phone=author.phone,
    )


@router.post("/", response_model=schemas.AuthorOut)
def upsert_author(author_in: schemas.AuthorBase, db: Session = Depends(get_db)):
    author = db.query(models.Author).first()

    ach1 = author_in.achievements[0] if len(author_in.achievements) > 0 else None
    ach2 = author_in.achievements[1] if len(author_in.achievements) > 1 else None
    ach3 = author_in.achievements[2] if len(author_in.achievements) > 2 else None

    if not author:
        author = models.Author()
        db.add(author)

    author.name = author_in.name
    author.subtitle = author_in.subtitle
    author.description = author_in.description
    author.photo = author_in.photo
    author.books_count = author_in.booksCount
    author.readers_count = author_in.readersCount
    author.rating = author_in.rating
    author.bio = author_in.bio
    author.achievement1_title = ach1.title if ach1 else None
    author.achievement1_text = ach1.text if ach1 else None
    author.achievement2_title = ach2.title if ach2 else None
    author.achievement2_text = ach2.text if ach2 else None
    author.achievement3_title = ach3.title if ach3 else None
    author.achievement3_text = ach3.text if ach3 else None
    author.email = author_in.email
    author.phone = author_in.phone

    db.commit()
    db.refresh(author)

    return get_author(db=db)
