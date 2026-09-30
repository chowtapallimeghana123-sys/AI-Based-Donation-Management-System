from pydantic import BaseModel


class DeliveryAgentCreate(BaseModel):

    full_name: str
    email: str
    phone: str
    vehicle_number: str
    password: str


class DeliveryAgentLogin(BaseModel):

    email: str
    password: str


class DeliveryAgentResponse(BaseModel):

    id: int
    full_name: str
    email: str
    phone: str
    vehicle_number: str

    class Config:
        from_attributes = True


class LocationUpdate(BaseModel):

    latitude: float
    longitude: float