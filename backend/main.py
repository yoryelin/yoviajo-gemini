from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import models
import schemas
import auth
import database

# Crear tablas
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="YoViajo API")

# --- CAMBIO CRÍTICO: Permitir TODO (*) ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Esto permite localhost, 127.0.0.1 y cualquier otro
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/api/register", response_model=schemas.UserResponse)
def register(user: schemas.UserCreate, db: Session = Depends(database.get_db)):
    db_user = db.query(models.User).filter(
        models.User.email == user.email).first()
    if db_user:
        raise HTTPException(
            status_code=400, detail="El email ya está registrado")

    hashed_pwd = auth.get_password_hash(user.password)
    new_user = models.User(
        email=user.email, name=user.name, hashed_password=hashed_pwd)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user


@app.post("/api/login", response_model=schemas.Token)
def login(user_credentials: schemas.UserLogin, db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(
        models.User.email == user_credentials.email).first()

    if not user or not auth.verify_password(user_credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Credenciales incorrectas")

    access_token = auth.create_access_token(
        data={"sub": user.email, "id": user.id})
    return {"access_token": access_token, "token_type": "bearer", "user": user}


@app.get("/")
def read_root():
    return {"message": "API Backend Funcionando 🚀"}

# --- GEOCODING (Opcional) ---
@app.get("/api/geocode")
def geocode_address(address: str):
    """
    Endpoint para convertir una dirección en coordenadas (lat/lng).
    Usa OpenStreetMap Nominatim (gratuito, sin API key).
    """
    try:
        import requests
        url = "https://nominatim.openstreetmap.org/search"
        params = {
            "q": address,
            "format": "json",
            "limit": 1,
            "addressdetails": 1
        }
        headers = {
            "User-Agent": "YoViajo-App/1.0"
        }
        response = requests.get(url, params=params, headers=headers, timeout=5)
        
        if response.status_code == 200:
            data = response.json()
            if data and len(data) > 0:
                result = data[0]
                return {
                    "address": address,
                    "lat": float(result.get("lat", 0)),
                    "lng": float(result.get("lon", 0)),
                    "display_name": result.get("display_name", address)
                }
            else:
                return {"error": "No se encontró la dirección"}
        else:
            return {"error": "Error al consultar el servicio de geocoding"}
    except Exception as e:
        return {"error": f"Error: {str(e)}"}

# --- RIDES (OFERTAS) ---


@app.get("/api/rides/", response_model=List[schemas.RideResponse])
def get_rides(db: Session = Depends(database.get_db)):
    rides = db.query(models.Ride).all()
    # Agregar enlaces de Maps a cada respuesta
    import utils
    result = []
    for ride in rides:
        ride_dict = schemas.RideResponse.from_orm(ride).dict()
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


@app.post("/api/rides/", response_model=schemas.RideResponse)
def create_ride(ride: schemas.RideCreate, db: Session = Depends(database.get_db)):
    # Usamos el ID que viene del frontend ('driver') y lo asignamos a 'driver_id'
    ride_data = ride.dict(exclude={"driver"})
    new_ride = models.Ride(**ride_data, driver_id=ride.driver)
    db.add(new_ride)
    db.commit()
    db.refresh(new_ride)
    # Agregar enlace de Maps a la respuesta
    import utils
    result = schemas.RideResponse.from_orm(new_ride).dict()
    result['maps_url'] = utils.generate_google_maps_url(
        new_ride.origin,
        new_ride.destination,
        new_ride.origin_lat,
        new_ride.origin_lng,
        new_ride.destination_lat,
        new_ride.destination_lng
    )
    return result

# --- REQUESTS (SOLICITUDES) ---


@app.get("/api/requests/", response_model=List[schemas.RequestResponse])
def get_requests(db: Session = Depends(database.get_db)):
    requests = db.query(models.RideRequest).all()
    # Agregar enlaces de Maps a cada respuesta
    import utils
    result = []
    for req in requests:
        req_dict = schemas.RequestResponse.from_orm(req).dict()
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


@app.post("/api/requests/", response_model=schemas.RequestResponse)
def create_request(request: schemas.RequestCreate, db: Session = Depends(database.get_db)):
    request_data = request.dict(exclude={"passenger"})
    new_req = models.RideRequest(**request_data, passenger_id=request.passenger)
    db.add(new_req)
    db.commit()
    db.refresh(new_req)
    # Agregar enlace de Maps a la respuesta
    import utils
    result = schemas.RequestResponse.from_orm(new_req).dict()
    result['maps_url'] = utils.generate_google_maps_url(
        new_req.origin,
        new_req.destination,
        new_req.origin_lat,
        new_req.origin_lng,
        new_req.destination_lat,
        new_req.destination_lng
    )
    return result
