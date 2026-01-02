"""
Rutas de Viajes (Ofertas de conductores).
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User
from app.models.ride import Ride
from app.schemas.ride import RideCreate, RideResponse
from app.api.deps import get_current_user
from app import utils

router = APIRouter(prefix="/api/rides", tags=["rides"])


@router.get("/", response_model=List[RideResponse])
def get_rides(db: Session = Depends(get_db)):
    """
    Obtener todas las ofertas de viajes activas.
    """
    rides = db.query(Ride).all()
    result = []
    for ride in rides:
        ride_dict = RideResponse.from_orm(ride).dict()
        ride_dict['maps_url'] = utils.generate_google_maps_url(
            ride.origin,
            ride.destination,
            ride.origin_lat,
            ride.origin_lng,
            ride.destination_lat,
            ride.destination_lng
        )
        result.append(ride_dict)
    return result


@router.post("/", response_model=RideResponse)
def create_ride(
    ride: RideCreate, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Crear una nueva oferta de viaje. Requiere autenticación.
    """
    ride_data = ride.dict()
    new_ride = Ride(**ride_data, driver_id=current_user.id)
    db.add(new_ride)
    db.commit()
    db.refresh(new_ride)
    
    # Agregar enlace de Maps a la respuesta
    result = RideResponse.from_orm(new_ride).dict()
    result['maps_url'] = utils.generate_google_maps_url(
        new_ride.origin,
        new_ride.destination,
        new_ride.origin_lat,
        new_ride.origin_lng,
        new_ride.destination_lat,
        new_ride.destination_lng
    )
    return result


@router.get("/me", response_model=List[RideResponse])
def get_my_rides(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Obtener mis viajes publicados. Requiere autenticación.
    """
    rides = db.query(Ride).filter(Ride.driver_id == current_user.id).all()
    result = []
    for ride in rides:
        ride_dict = RideResponse.from_orm(ride).dict()
        ride_dict['maps_url'] = utils.generate_google_maps_url(
            ride.origin,
            ride.destination,
            ride.origin_lat,
            ride.origin_lng,
            ride.destination_lat,
            ride.destination_lng
        )
        result.append(ride_dict)
    return result

