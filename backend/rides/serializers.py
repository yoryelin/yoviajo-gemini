"""
Serializadores para convertir los Modelos de Django a JSON y viceversa.
"""
# pylint: disable=no-member

from rest_framework import serializers
from .models import Ride, Booking, RideRequest


class RideSerializer(serializers.ModelSerializer):
    """Serializador para el modelo Ride (Oferta)."""
    driver_name = serializers.ReadOnlyField(source='driver.username')

    class Meta:
        model = Ride
        fields = ['id', 'driver_name', 'origin', 'destination',
                  'departure_time', 'available_seats', 'price', 'created_at']


class BookingSerializer(serializers.ModelSerializer):
    """Serializador para el modelo Booking (Reserva)."""
    class Meta:
        model = Booking
        fields = '__all__'
        read_only_fields = ['passenger', 'status']


class RideRequestSerializer(serializers.ModelSerializer):
    """Serializador para el modelo RideRequest (Demanda)."""
    passenger_name = serializers.ReadOnlyField(source='passenger.username')

    class Meta:
        model = RideRequest
        fields = '__all__'
        read_only_fields = ['passenger', 'status', 'is_fee_paid']
