"""
Vistas (ViewSets) para la API.
Controlan la lógica de negocio para Viajes, Reservas y Solicitudes.
"""
# pylint: disable=no-member

from rest_framework import viewsets
from django.contrib.auth.models import User
from .models import Ride, Booking, RideRequest
from .serializers import RideSerializer, BookingSerializer, RideRequestSerializer


class RideViewSet(viewsets.ModelViewSet):
    """API para ver y editar ofertas de viajes (Rides)."""
    queryset = Ride.objects.all().order_by('-departure_time')
    serializer_class = RideSerializer

    # --- AGREGADO: Esto faltaba ---
    def perform_create(self, serializer):
        # Asignamos al primer usuario (Admin) como conductor automáticamente
        guest_user = User.objects.first()
        serializer.save(driver=guest_user)


class BookingViewSet(viewsets.ModelViewSet):
    """API para gestionar reservas."""
    queryset = Booking.objects.all()
    serializer_class = BookingSerializer

    def perform_create(self, serializer):
        guest_user = User.objects.first()
        serializer.save(passenger=guest_user)


class RideRequestViewSet(viewsets.ModelViewSet):
    """API para gestionar las Solicitudes de pasajeros (Demandas)."""
    queryset = RideRequest.objects.all()
    serializer_class = RideRequestSerializer

    def perform_create(self, serializer):
        guest_user = User.objects.first()
        serializer.save(passenger=guest_user)
