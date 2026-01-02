from pydantic import BaseModel
from typing import Optional, List

# --- USUARIOS ---


class UserBase(BaseModel):
    email: str
    name: str


class UserCreate(UserBase):
    password: str


class UserResponse(UserBase):
    id: int
    role: str
    is_active: bool

    class Config:
        from_attributes = True


class UserLogin(BaseModel):
    email: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

# --- VIAJES (NUEVO) ---


class RideBase(BaseModel):
    origin: str
    destination: str
    departure_time: str
    price: int
    available_seats: int
    origin_lat: Optional[float] = None
    origin_lng: Optional[float] = None
    destination_lat: Optional[float] = None
    destination_lng: Optional[float] = None


class RideCreate(RideBase):
    driver: int


class RideResponse(RideBase):
    id: int
    driver_id: int
    maps_url: Optional[str] = None  # URL generada para Google Maps

    class Config:
        from_attributes = True
        
    @classmethod
    def from_orm_with_maps(cls, obj):
        """Crea una respuesta incluyendo el enlace de Maps"""
        from utils import generate_google_maps_url
        data = cls.from_orm(obj)
        data.maps_url = generate_google_maps_url(
            obj.origin, 
            obj.destination,
            obj.origin_lat,
            obj.origin_lng,
            obj.destination_lat,
            obj.destination_lng
        )
        return data

# --- SOLICITUDES (NUEVO) ---


class RequestBase(BaseModel):
    origin: str
    destination: str
    date: str
    time_window_start: Optional[str] = None
    time_window_end: Optional[str] = None
    is_flexible: bool = True
    proposed_price: Optional[int] = None
    origin_lat: Optional[float] = None
    origin_lng: Optional[float] = None
    destination_lat: Optional[float] = None
    destination_lng: Optional[float] = None


class RequestCreate(RequestBase):
    passenger: int


class RequestResponse(RequestBase):
    id: int
    passenger_id: int
    maps_url: Optional[str] = None  # URL generada para Google Maps

    class Config:
        from_attributes = True
        
    @classmethod
    def from_orm_with_maps(cls, obj):
        """Crea una respuesta incluyendo el enlace de Maps"""
        from utils import generate_google_maps_url
        data = cls.from_orm(obj)
        data.maps_url = generate_google_maps_url(
            obj.origin, 
            obj.destination,
            obj.origin_lat,
            obj.origin_lng,
            obj.destination_lat,
            obj.destination_lng
        )
        return data
