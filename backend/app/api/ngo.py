from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.database import SessionLocal
from app.models.ngo import NGO
from app.schemas.ngo import (
    NGOCreate,
    NGOResponse,
    NGOLogin,
)

router = APIRouter(
    prefix="/ngo",
    tags=["NGO"]
)


# ==========================================
# DATABASE
# ==========================================

def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()


# ==========================================
# NGO REGISTRATION
# ==========================================

@router.post(
    "/register",
    response_model=NGOResponse
)
def register_ngo(
    ngo: NGOCreate,
    db: Session = Depends(get_db)
):

    existing = (
        db.query(NGO)
        .filter(
            NGO.email == ngo.email
        )
        .first()
    )

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_ngo = NGO(
        ngo_name=ngo.ngo_name,
        email=ngo.email,
        phone=ngo.phone,
        address=ngo.address,
        password=ngo.password,
        preferred_language=ngo.preferred_language
    )

    db.add(new_ngo)

    db.commit()

    db.refresh(new_ngo)

    return new_ngo


# ==========================================
# NGO LOGIN
# ==========================================

@router.post("/login")
def login_ngo(
    login: NGOLogin,
    db: Session = Depends(get_db)
):

    ngo = (
        db.query(NGO)
        .filter(
            NGO.email == login.email
        )
        .first()
    )

    if not ngo:
        raise HTTPException(
            status_code=404,
            detail="NGO not found"
        )

    if ngo.password != login.password:
        raise HTTPException(
            status_code=401,
            detail="Invalid password"
        )

    return {
        "message": "Login Successful",
        "ngo_id": ngo.id,
        "id": ngo.id,
        "ngo_name": ngo.ngo_name,
        "email": ngo.email,
        "phone": ngo.phone,
        "address": ngo.address,
        "preferred_language":
            ngo.preferred_language
    }


# ==========================================
# UPDATE NGO PROFILE
# ==========================================

@router.put("/update/{ngo_id}")
def update_ngo_profile(
    ngo_id: int,
    ngo_name: str | None = None,
    phone: str | None = None,
    address: str | None = None,
    preferred_language: str | None = None,
    db: Session = Depends(get_db)
):

    ngo = (
        db.query(NGO)
        .filter(
            NGO.id == ngo_id
        )
        .first()
    )

    if not ngo:
        raise HTTPException(
            status_code=404,
            detail="NGO not found"
        )

    # ------------------------------------------
    # UPDATE ONLY PROVIDED VALUES
    # ------------------------------------------

    if ngo_name is not None:
        ngo_name = ngo_name.strip()

        if ngo_name:
            ngo.ngo_name = ngo_name

    if phone is not None:
        ngo.phone = phone.strip()

    if address is not None:
        ngo.address = address.strip()

    if preferred_language is not None:
        ngo.preferred_language = (
            preferred_language.strip()
        )

    db.commit()

    db.refresh(ngo)

    return {
        "message":
            "NGO profile updated successfully",

        "id":
            ngo.id,

        "ngo_id":
            ngo.id,

        "ngo_name":
            ngo.ngo_name,

        "email":
            ngo.email,

        "phone":
            ngo.phone,

        "address":
            ngo.address,

        "preferred_language":
            ngo.preferred_language
    }


# ==========================================
# UPDATE PREFERRED LANGUAGE
# ==========================================

@router.put("/language/{ngo_id}")
def update_language(
    ngo_id: int,
    preferred_language: str,
    db: Session = Depends(get_db)
):

    ngo = (
        db.query(NGO)
        .filter(
            NGO.id == ngo_id
        )
        .first()
    )

    if not ngo:
        raise HTTPException(
            status_code=404,
            detail="NGO not found"
        )

    ngo.preferred_language = (
        preferred_language
    )

    db.commit()

    db.refresh(ngo)

    return {
        "message":
            "Preferred language updated successfully",

        "preferred_language":
            ngo.preferred_language
    }


# ==========================================
# GET NGO DETAILS
# ==========================================

@router.get("/{ngo_id}")
def get_ngo(
    ngo_id: int,
    db: Session = Depends(get_db)
):

    ngo = (
        db.query(NGO)
        .filter(
            NGO.id == ngo_id
        )
        .first()
    )

    if not ngo:
        raise HTTPException(
            status_code=404,
            detail="NGO not found"
        )

    return {
        "id": ngo.id,

        "ngo_id":
            ngo.id,

        "ngo_name":
            ngo.ngo_name,

        "email":
            ngo.email,

        "phone":
            ngo.phone,

        "address":
            ngo.address,

        "preferred_language":
            ngo.preferred_language
    }