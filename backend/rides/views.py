"""
Vistas (ViewSets) para la API.
Controlan la lógica de negocio para Viajes, Reservas y Solicitudes.
"""
# pylint: disable=no-member

from rest_framework import viewsets
from django.contrib.auth.models import User
from .models import Ride, Booking, RideRequest
from .serializers import RideSerializer, BookingSerializer, RideRequestSerializer
from rest_framework.permissions import IsAuthenticatedOrReadOnly


class RideViewSet(viewsets.ModelViewSet):
    """API para ver y editar ofertas de viajes (Rides)."""
    queryset = Ride.objects.all().order_by('-departure_time')
    serializer_class = RideSerializer

    permission_classes = [IsAuthenticatedOrReadOnly]

    def perform_create(self, serializer):
        serializer.save(driver=self.request.user)


class BookingViewSet(viewsets.ModelViewSet):
    """API para gestionar reservas."""
    queryset = Booking.objects.all()
    serializer_class = BookingSerializer

    permission_classes = [IsAuthenticatedOrReadOnly]

    def perform_create(self, serializer):
        serializer.save(passenger=self.request.user)


class RideRequestViewSet(viewsets.ModelViewSet):
    """API para gestionar las Solicitudes de pasajeros (Demandas)."""
    queryset = RideRequest.objects.all()
    serializer_class = RideRequestSerializer

    permission_classes = [IsAuthenticatedOrReadOnly]

    def perform_create(self, serializer):
        serializer.save(passenger=self.request.user)
