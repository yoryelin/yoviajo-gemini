from django.db import models
from django.contrib.auth.models import User
from django.utils.translation import gettext_lazy as _
from django.core.validators import MinValueValidator

# --- OFERTA (Conductor) ---


class Ride(models.Model):
    class Meta:
        verbose_name = _("Viaje (Oferta)")
        verbose_name_plural = _("Viajes (Ofertas)")
        ordering = ['-departure_time']

    driver = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='rides_offered',
        verbose_name=_("Conductor")
    )

    origin = models.CharField(_("Origen"), max_length=100)
    destination = models.CharField(_("Destino"), max_length=100)
    departure_time = models.DateTimeField(_("Horario de Salida"))

    available_seats = models.PositiveIntegerField(
        _("Asientos Disponibles"),
        default=1,
        validators=[MinValueValidator(1)]
    )

    price = models.DecimalField(
        _("Precio por Asiento (ARS)"),
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)]
    )

    is_active = models.BooleanField(_("Activo"), default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.origin} -> {self.destination} ({self.driver.username})"

# --- DEMANDA (Pasajero) ---


class RideRequest(models.Model):
    """
    Representa la intención de viaje de un pasajero.
    Base para el sistema de 'Match' y 'Notificaciones'.
    """

    class RequestStatus(models.TextChoices):
        ACTIVE = 'active', _('Buscando')
        MATCHED = 'matched', _('Conseguido')
        EXPIRED = 'expired', _('Vencido')
        CANCELLED = 'cancelled', _('Cancelado')

    class Meta:
        verbose_name = _("Solicitud (Demanda)")
        verbose_name_plural = _("Solicitudes (Demandas)")
        ordering = ['-date', '-time_window_start']

    passenger = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='travel_requests',
        verbose_name=_("Pasajero")
    )

    # Ruta deseada
    origin = models.CharField(_("Origen Deseado"), max_length=100)
    destination = models.CharField(_("Destino Deseado"), max_length=100)

    # Ventana de Tiempo (Flexibilidad)
    date = models.DateField(_("Fecha de Viaje"))
    time_window_start = models.TimeField(
        _("Hora Inicio Rango"), help_text=_("Desde qué hora puedes salir"))
    time_window_end = models.TimeField(
        _("Hora Fin Rango"), help_text=_("Hasta qué hora puedes salir"))

    is_flexible = models.BooleanField(
        _("Flexibilidad Extra"),
        default=True,
        help_text=_(
            "Indica si el pasajero acepta propuestas fuera de su rango horario estricto.")
    )

    # Economía y Negocio
    proposed_price = models.DecimalField(
        _("Presupuesto Estimado"),
        max_digits=10,
        decimal_places=2,
        null=True, blank=True,
        help_text=_("Cuánto está dispuesto a pagar (opcional)")
    )

    # Monetización: Tasa de Servicio
    is_fee_paid = models.BooleanField(
        _("Tasa de Servicio Pagada"),
        default=False,
        help_text=_("Si es True, el pasajero pagó para desbloquear contacto.")
    )

    # Estado del Ciclo de Vida
    status = models.CharField(
        _("Estado"),
        max_length=20,
        choices=RequestStatus.choices,
        default=RequestStatus.ACTIVE
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"[DEMANDA] {self.origin} -> {self.destination} ({self.date})"

# --- INTERACCIÓN (Reserva) ---


class Booking(models.Model):
    class Meta:
        verbose_name = _("Reserva")
        verbose_name_plural = _("Reservas")

    ride = models.ForeignKey(Ride, on_delete=models.CASCADE,
                             related_name='bookings', verbose_name=_("Viaje Ofertado"))
    passenger = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name='rides_booked', verbose_name=_("Pasajero"))

    seats_booked = models.PositiveIntegerField(_("Asientos"), default=1)
    status = models.CharField(_("Estado"), max_length=20, default='pending')

    created_at = models.DateTimeField(auto_now_add=True)
