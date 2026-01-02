"""
Aplicación principal FastAPI - YoViajo!
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import engine, Base
from app.models import User, Ride, RideRequest
from app.api.routes import auth, rides, requests, geocode, bookings

# Crear tablas en la base de datos
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    debug=settings.DEBUG
)

# Configuración CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS if not settings.DEBUG else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Incluir routers
app.include_router(auth.router)
app.include_router(rides.router)
app.include_router(requests.router)
app.include_router(bookings.router)
app.include_router(geocode.router)


@app.get("/")
def read_root():
    """
    Endpoint raíz.
    """
    return {
        "message": "YoViajo API funcionando 🚀",
        "version": settings.VERSION,
        "docs": "/docs"
    }

