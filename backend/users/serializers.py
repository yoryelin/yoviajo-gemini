from rest_framework import serializers
from django.contrib.auth.models import User

class UserSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source='first_name', read_only=True)
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'name']
