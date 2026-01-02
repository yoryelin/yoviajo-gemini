"""
Modelo de Usuario.
"""
from sqlalchemy import Column, Integer, String, Boolean
from sqlalchemy.orm import relationship
from app.database import Base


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
    bookings = relationship("Booking", back_populates="passenger")

