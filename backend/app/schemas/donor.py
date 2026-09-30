from pydantic import BaseModel, EmailStr
from typing import Optional


# ==========================================
# DONOR REGISTRATION
# ==========================================

class DonorCreate(BaseModel):
    full_name: str
    email: EmailStr
    phone: str
    address: str
    password: str

    # Optional location
    latitude: Optional[float] = None
    longitude: Optional[float] = None

    # Default language
    preferred_language: str = "en"


# ==========================================
# DONOR LOGIN
# ==========================================

class DonorLogin(BaseModel):
    email: EmailStr
    password: str


# ==========================================
# UPDATE DONOR LOCATION
# ==========================================

class DonorLocationUpdate(BaseModel):
    address: str
    latitude: float
    longitude: float


# ==========================================
# UPDATE PREFERRED LANGUAGE
# ==========================================

class DonorLanguageUpdate(BaseModel):
    preferred_language: str


# ==========================================
# DONOR RESPONSE
# ==========================================

class DonorResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    phone: str

    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None

    preferred_language: str

    class Config:
        from_attributes = True


# ==========================================
# DONOR DETAILS
# ==========================================

class DonorDetails(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    phone: str

    address: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None

    preferred_language: str

    class Config:
        from_attributes = True