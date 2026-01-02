"""
Rutas de Solicitudes (Demandas de pasajeros).
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User
from app.models.ride import RideRequest
from app.schemas.request import RequestCreate, RequestResponse
from app.api.deps import get_current_user
from app import utils

router = APIRouter(prefix="/api/requests", tags=["requests"])


@router.get("/", response_model=List[RequestResponse])
def get_requests(db: Session = Depends(get_db)):
    """
    Obtener todas las solicitudes de viajes.
    """
    requests = db.query(RideRequest).all()
    result = []
    for req in requests:
        req_dict = RequestResponse.from_orm(req).dict()
        req_dict['maps_url'] = utils.generate_google_maps_url(
            req.origin,
            req.destination,
            req.origin_lat,
            req.origin_lng,
            req.destination_lat,
            req.destination_lng
        )
        result.append(req_dict)
    return result


@router.post("/", response_model=RequestResponse)
def create_request(
    request: RequestCreate, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Crear una nueva solicitud. Requiere autenticación.
    """
    request_data = request.dict()
    new_req = RideRequest(**request_data, passenger_id=current_user.id)
    db.add(new_req)
    db.commit()
    db.refresh(new_req)
    
    # Agregar enlace de Maps a la respuesta
    result = RequestResponse.from_orm(new_req).dict()
    result['maps_url'] = utils.generate_google_maps_url(
        new_req.origin,
        new_req.destination,
        new_req.origin_lat,
        new_req.origin_lng,
        new_req.destination_lat,
        new_req.destination_lng
    )
    return result

