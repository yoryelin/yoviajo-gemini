"""
Utilidades para geolocalización y generación de enlaces de Maps.
"""
from typing import Optional


def generate_google_maps_url(
    origin: str, 
    destination: str, 
    origin_lat: Optional[float] = None, 
    origin_lng: Optional[float] = None, 
    dest_lat: Optional[float] = None, 
    dest_lng: Optional[float] = None
) -> str:
    """
    Genera un enlace de Google Maps para navegación desde origen a destino.
    
    Si hay coordenadas, las usa. Si no, usa las direcciones en texto.
    """
    if origin_lat and origin_lng and dest_lat and dest_lng:
        # Usar coordenadas si están disponibles (más preciso)
        return f"https://www.google.com/maps/dir/?api=1&origin={origin_lat},{origin_lng}&destination={dest_lat},{dest_lng}&travelmode=driving"
    else:
        # Usar direcciones en texto
        origin_encoded = origin.replace(" ", "+")
        dest_encoded = destination.replace(" ", "+")
        return f"https://www.google.com/maps/dir/?api=1&origin={origin_encoded}&destination={dest_encoded}&travelmode=driving"


def generate_maps_search_url(location: str, lat: Optional[float] = None, lng: Optional[float] = None) -> str:
    """
    Genera un enlace para buscar una ubicación en Google Maps.
    """
    if lat and lng:
        return f"https://www.google.com/maps/search/?api=1&query={lat},{lng}"
    else:
        location_encoded = location.replace(" ", "+")
        return f"https://www.google.com/maps/search/?api=1&query={location_encoded}"

