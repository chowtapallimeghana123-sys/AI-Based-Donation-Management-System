from pydantic import BaseModel


# ===========================
# Admin Login
# ===========================

class AdminLogin(BaseModel):

    username: str

    password: str


# ===========================
# Admin Response
# ===========================

class AdminResponse(BaseModel):

    id: int

    username: str

    class Config:

        from_attributes = True