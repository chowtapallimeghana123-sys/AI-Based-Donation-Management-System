from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import SessionLocal
from app.models.donor import Donor
from app.models.ngo import NGO
from app.schemas.auth import LoginRequest, TokenResponse
from app.core.security import create_access_token

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/donor/login", response_model=TokenResponse)
def donor_login(login: LoginRequest, db: Session = Depends(get_db)):

    donor = db.query(Donor).filter(Donor.email == login.email).first()

    if donor is None or donor.password != login.password:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({"sub": donor.email})

    return {
        "access_token": token,
        "token_type": "bearer"
    }


@router.post("/ngo/login", response_model=TokenResponse)
def ngo_login(login: LoginRequest, db: Session = Depends(get_db)):

    ngo = db.query(NGO).filter(NGO.email == login.email).first()

    if ngo is None or ngo.password != login.password:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({"sub": ngo.email})

    return {
        "access_token": token,
        "token_type": "bearer"
    }