from pydantic import BaseModel
from datetime import date


class DemandCreate(BaseModel):

    ngo_id: int

    item_name: str

    quantity: int

    priority: str

    expiry_date: date


class DemandResponse(BaseModel):

    id: int

    ngo_id: int

    item_name: str

    quantity: int

    priority: str

    expiry_date: date

    class Config:

        from_attributes = True