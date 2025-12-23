from django.contrib import admin
from .models import Ride, Booking


@admin.register(Ride)
class RideAdmin(admin.ModelAdmin):
    list_display = ('origin', 'destination',
                    'departure_time', 'price', 'driver')
    list_filter = ('departure_time', 'is_active')
    search_fields = ('origin', 'destination')


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ('ride', 'passenger', 'status', 'created_at')

# Register your models here.
