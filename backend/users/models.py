from django.db import models
from django.contrib.auth.models import User
from django.utils.translation import gettext_lazy as _

class Profile(models.Model):
    class Role(models.TextChoices):
        PASSENGER = 'P', _('Pasajero')
        DRIVER = 'C', _('Conductor')

    class Gender(models.TextChoices):
        MALE = 'M', _('Masculino')
        FEMALE = 'F', _('Femenino')
        OTHER = 'O', _('Otro')

    class LuggagePref(models.TextChoices):
        NO_LUGGAGE = 'NONE', _('Sin Equipaje')
        BACKPACK = 'SMALL', _('Mochila / Bolso')
        SUITCASE = 'LARGE', _('Valija Grande')

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    
    # Identidad Core (Login)
    role = models.CharField(_("Rol"), max_length=1, choices=Role.choices, default=Role.PASSENGER)
    dni = models.CharField(_("DNI"), max_length=20, unique=False) # Unique False porque un DNI puede tener 2 roles

    # Identidad Extra
    phone_number = models.CharField(_("WhatsApp / Celular"), max_length=20, blank=True)
    gender = models.CharField(_("Género"), max_length=1, choices=Gender.choices, default=Gender.OTHER)
    biography = models.TextField(_("Biografía"), blank=True, max_length=500)
    avatar_url = models.URLField(_("Foto de Perfil"), blank=True, null=True)

    # Conductor
    car_model = models.CharField(_("Modelo del Auto"), max_length=100, blank=True)
    car_plate = models.CharField(_("Patente"), max_length=20, blank=True)
    insurance_verified = models.BooleanField(_("Seguro Vigente"), default=False)

    # Preferencias
    pref_smoking = models.BooleanField(_("Fumador Permitido"), default=False)
    pref_pets = models.BooleanField(_("Mascotas Permitidas"), default=False)
    pref_luggage = models.CharField(_("Tamaño Equipaje"), max_length=10, choices=LuggagePref.choices, default=LuggagePref.BACKPACK)
    pref_women_only = models.BooleanField(_("Solo Mujeres"), default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username} ({self.get_role_display()})"
