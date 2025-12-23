from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('rides.urls')),  # Conectamos nuestra app de viajes
]
