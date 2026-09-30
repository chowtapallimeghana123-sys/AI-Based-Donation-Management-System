from pydantic import BaseModel, EmailStr
from typing import Optional


# ==========================================
# NGO REGISTRATION
# ==========================================

class NGOCreate(BaseModel):
    ngo_name: str
    email: EmailStr
    phone: str
    address: str
    password: str

    latitude: Optional[float] = None
    longitude: Optional[float] = None

    preferred_language: str = "en"


# ==========================================
# NGO LOGIN
# ==========================================

class NGOLogin(BaseModel):
    email: EmailStr
    password: str


# ==========================================
# NGO RESPONSE
# ==========================================

class NGOResponse(BaseModel):
    id: int
    ngo_name: str
    email: EmailStr
    phone: str
    address: str

    latitude: Optional[float] = None
    longitude: Optional[float] = None

    preferred_language: str

    class Config:
        from_attributes = True


# ==========================================
# NGO DETAILS
# ==========================================

class NGODetails(BaseModel):
    id: int
    ngo_name: str
    email: EmailStr
    phone: str
    address: str

    latitude: Optional[float] = None
    longitude: Optional[float] = None

    preferred_language: str

    class Config:
        from_attributes = True


# ==========================================
# UPDATE NGO LOCATION
# ==========================================

class NGOLocationUpdate(BaseModel):
    address: str
    latitude: float
    longitude: float


# ==========================================
# UPDATE PREFERRED LANGUAGE
# ==========================================

class NGOLanguageUpdate(BaseModel):
    preferred_language: str