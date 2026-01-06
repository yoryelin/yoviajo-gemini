"""
Serializadores para convertir los Modelos de Django a JSON y viceversa.
"""
# pylint: disable=no-member

from rest_framework import serializers
from .models import Ride, Booking, RideRequest
import urllib.parse

class RideSerializer(serializers.ModelSerializer):
    """Serializador para el modelo Ride (Oferta)."""
    driver_name = serializers.ReadOnlyField(source='driver.username')
    maps_url = serializers.SerializerMethodField()

    class Meta:
        model = Ride
        fields = ['id', 'driver_name', 'origin', 'destination',
                  'departure_time', 'available_seats', 'price', 'created_at', 'maps_url']

    def get_maps_url(self, obj):
        """Genera el link de Google Maps basado en origen y destino."""
        base_url = "https://www.google.com/maps/dir/?api=1"
        try:
            origin = urllib.parse.quote(obj.origin)
            destination = urllib.parse.quote(obj.destination)
            return f"{base_url}&origin={origin}&destination={destination}&travelmode=driving"
        except:
            return None

class BookingSerializer(serializers.ModelSerializer):
    """Serializador para el modelo Booking (Reserva) con validaciones."""
    maps_url = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = '__all__'
        read_only_fields = ['passenger', 'status']

    def get_maps_url(self, obj):
        if not obj.ride:
            return None
        base_url = "https://www.google.com/maps/dir/?api=1"
        try:
            origin = urllib.parse.quote(obj.ride.origin)
            destination = urllib.parse.quote(obj.ride.destination)
            return f"{base_url}&origin={origin}&destination={destination}&travelmode=driving"
        except:
            return None

    def validate(self, data):
        """Validaciones de negocio para la reserva."""
        ride = data.get('ride')
        seats_booked = data.get('seats_booked', 1)
        user = self.context['request'].user

        # 1. Validar asientos disponibles
        if ride.available_seats < seats_booked:
            raise serializers.ValidationError(
                f"No hay suficientes asientos disponibles. Quedan {ride.available_seats}."
            )

        # 2. El conductor no puede reservar su propio viaje
        if ride.driver == user:
            raise serializers.ValidationError("No puedes reservar tu propio viaje. Eres el conductor.")

        # 3. No permitir reservas duplicadas del mismo usuario en el mismo viaje
        if Booking.objects.filter(ride=ride, passenger=user).exists():
             raise serializers.ValidationError("Ya tienes una reserva confirmada para este viaje.")

        return data

    def create(self, validated_data):
        """Al crear la reserva, descontamos el cupo."""
        ride = validated_data['ride']
        ride.available_seats -= validated_data['seats_booked']
        ride.save()
        return super().create(validated_data)


class RideRequestSerializer(serializers.ModelSerializer):
    """Serializador para el modelo RideRequest (Demanda)."""
    passenger_name = serializers.ReadOnlyField(source='passenger.username')

    class Meta:
        model = RideRequest
        fields = '__all__'
        read_only_fields = ['passenger', 'status', 'is_fee_paid']
