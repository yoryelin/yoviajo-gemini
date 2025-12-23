from rest_framework import serializers
from .models import Ride, Booking, RideRequest


class RideSerializer(serializers.ModelSerializer):
    driver_name = serializers.ReadOnlyField(source='driver.username')

    class Meta:
        model = Ride
        fields = ['id', 'driver_name', 'origin', 'destination',
                  'departure_time', 'available_seats', 'price', 'created_at']


class BookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = '__all__'
        read_only_fields = ['passenger', 'status']


class RideRequestSerializer(serializers.ModelSerializer):
    passenger_name = serializers.ReadOnlyField(source='passenger.username')

    class Meta:
        model = RideRequest
        fields = '__all__'
        # Campos que el usuario NO puede editar manualmente
        read_only_fields = ['passenger', 'status', 'is_fee_paid']
