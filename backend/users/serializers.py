from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Profile

class ProfileSerializer(serializers.ModelSerializer):
    """Serializador para el perfil extendido."""
    class Meta:
        model = Profile
        fields = [
            'dni', 'phone_number', 'gender', 'biography', 'avatar_url',
            'car_model', 'car_plate', 'insurance_verified',
            'pref_smoking', 'pref_pets', 'pref_luggage', 'pref_women_only'
        ]

class UserSerializer(serializers.ModelSerializer):
    """Serializador de Usuario enriquecido con datos del Perfil."""
    name = serializers.CharField(source='first_name', read_only=True)
    profile = ProfileSerializer() # Writable
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'name', 'profile']

    def update(self, instance, validated_data):
        """Permite actualizar datos del usuario y de su perfil anidado."""
        profile_data = validated_data.pop('profile', {})
        
        # Actualizar campos de User (si los hubiera en el futuro)
        # instance.first_name = validated_data.get('first_name', instance.first_name)
        # instance.save()

        # Actualizar campos de Profile
        # La señal post_save garantiza que instance.profile existe, pero usamos get_or_create por seguridad
        profile = instance.profile
        
        for attr, value in profile_data.items():
            setattr(profile, attr, value)
        profile.save()

        return instance
