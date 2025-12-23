from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import RideViewSet, BookingViewSet, RideRequestViewSet

router = DefaultRouter()
router.register(r'rides', RideViewSet)
router.register(r'bookings', BookingViewSet)
# <-- Nueva ruta de Solicitudes
router.register(r'requests', RideRequestViewSet)

urlpatterns = [
    path('', include(router.urls)),
]
