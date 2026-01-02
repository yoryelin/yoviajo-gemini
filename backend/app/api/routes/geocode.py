"""
Rutas de geocoding (conversión de direcciones a coordenadas).
"""
from fastapi import APIRouter, HTTPException
import requests

router = APIRouter(prefix="/api", tags=["geocoding"])


@router.get("/geocode")
def geocode_address(address: str):
    """
    Convierte una dirección en coordenadas (lat/lng).
    Usa OpenStreetMap Nominatim (gratuito, sin API key).
    """
    try:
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

