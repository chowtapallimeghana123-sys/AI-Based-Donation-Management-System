from pydantic import BaseModel


class DonationCreate(BaseModel):
    donor_id: int
    item_name: str
    quantity: int
    condition: str


class DonationResponse(BaseModel):
    id: int
    donor_id: int
    item_name: str
    quantity: int
    condition: str
    status: str

    class Config:
        from_attributes = True