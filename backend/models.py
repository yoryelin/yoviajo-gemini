from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, Float
from sqlalchemy.orm import relationship
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    name = Column(String)
    hashed_password = Column(String)
    role = Column(String, default="user")
    is_active = Column(Boolean, default=True)

    rides_offered = relationship("Ride", back_populates="driver")
    rides_requested = relationship("RideRequest", back_populates="passenger")


class Ride(Base):
    __tablename__ = "rides"

    id = Column(Integer, primary_key=True, index=True)
    origin = Column(String)
    destination = Column(String)
    departure_time = Column(String)
    price = Column(Integer)
    available_seats = Column(Integer)
    
    # Geolocalización - coordenadas opcionales
    origin_lat = Column(Float, nullable=True)
    origin_lng = Column(Float, nullable=True)
    destination_lat = Column(Float, nullable=True)
    destination_lng = Column(Float, nullable=True)

    driver_id = Column(Integer, ForeignKey("users.id"))
    driver = relationship("User", back_populates="rides_offered")


class RideRequest(Base):
    __tablename__ = "requests"

    id = Column(Integer, primary_key=True, index=True)
    origin = Column(String)
    destination = Column(String)
    date = Column(String)
    time_window_start = Column(String)
    time_window_end = Column(String)
    is_flexible = Column(Boolean, default=True)
    proposed_price = Column(Integer, nullable=True)
    
    # Geolocalización - coordenadas opcionales
    origin_lat = Column(Float, nullable=True)
    origin_lng = Column(Float, nullable=True)
    destination_lat = Column(Float, nullable=True)
    destination_lng = Column(Float, nullable=True)

    passenger_id = Column(Integer, ForeignKey("users.id"))
    passenger = relationship("User", back_populates="rides_requested")
