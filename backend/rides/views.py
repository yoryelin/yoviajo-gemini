from rest_framework import viewsets
from django.contrib.auth.models import User
from .models import Ride, Booking, RideRequest
from .serializers import RideSerializer, BookingSerializer, RideRequestSerializer


class RideViewSet(viewsets.ModelViewSet):
    queryset = Ride.objects.all().order_by('-departure_time')
    serializer_class = RideSerializer


class BookingViewSet(viewsets.ModelViewSet):
    queryset = Booking.objects.all()
    serializer_class = BookingSerializer

    def perform_create(self, serializer):
        # Asignamos al primer usuario (Admin) para evitar error de login
        guest_user = User.objects.first()
        serializer.save(passenger=guest_user)


class RideRequestViewSet(viewsets.ModelViewSet):
    queryset = RideRequest.objects.all()
    serializer_class = RideRequestSerializer

    def perform_create(self, serializer):
        # Misma lógica: Asignamos la solicitud al usuario Admin temporalmente
        guest_user = User.objects.first()
        serializer.save(passenger=guest_user)
