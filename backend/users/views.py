from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from rest_framework.permissions import AllowAny
from rest_framework import generics, permissions
from .serializers import UserSerializer
from .models import Profile

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    dni = request.data.get('dni')
    role = request.data.get('role') # 'P' or 'C'
    password = request.data.get('password')
    name = request.data.get('name', '')
    email = request.data.get('email', '') # Optional now

    if not dni or not password or not role:
        return Response({'detail': 'DNI, Rol y contraseña requeridos'}, status=status.HTTP_400_BAD_REQUEST)

    internal_username = f"{dni}-{role}"

    if User.objects.filter(username=internal_username).exists():
        return Response({'detail': f'Ya existe un {role} con este DNI'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        # 1. Crear Usuario Django (Username = DNI-ROL)
        user = User.objects.create_user(username=internal_username, email=email, password=password, first_name=name)
        
        # 2. Actualizar el Perfil automático con el DNI y Rol correctos
        profile = user.profile
        profile.dni = dni
        profile.role = role
        profile.save()

        token, _ = Token.objects.get_or_create(user=user)
        
        return Response({
            'access_token': token.key,
            'user': UserSerializer(user).data
        }, status=status.HTTP_201_CREATED)
    except Exception as e:
         return Response({'detail': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    dni = request.data.get('dni')
    password = request.data.get('password')
    role_selected = request.data.get('role') # Opcional si solo tiene 1 cuenta

    if not dni or not password:
        return Response({'detail': 'DNI y Contraseña requeridos'}, status=status.HTTP_400_BAD_REQUEST)

    # 1. Buscar perfiles con ese DNI
    profiles = Profile.objects.filter(dni=dni)
    
    if not profiles.exists():
        return Response({'detail': 'Usuario no encontrado'}, status=status.HTTP_400_BAD_REQUEST)

    # 2. Si hay mas de uno y no especificó rol, devolver conflicto
    if profiles.count() > 1 and not role_selected:
        roles = [{'role': p.role, 'label': p.get_role_display()} for p in profiles]
        return Response({
            'detail': 'Usuario con múltiples roles. Seleccione uno.',
            'roles_available': roles
        }, status=status.HTTP_300_MULTIPLE_CHOICES)

    # 3. Determinar cual usar
    if role_selected:
        target_username = f"{dni}-{role_selected}"
    else:
        # Solo tiene uno, usar ese
        target_username = profiles.first().user.username

    print(f"DEBUG LOGIN: DNI={dni}, TargetUsername={target_username}, Password={password}")

    # 4. Autenticar standard
    user = authenticate(username=target_username, password=password)
    print(f"DEBUG LOGIN RESULT: {user}")
    
    if user is None:
        return Response({'detail': 'Contraseña incorrecta'}, status=status.HTTP_400_BAD_REQUEST)

    token, _ = Token.objects.get_or_create(user=user)
    
    return Response({
        'access_token': token.key,
        'user': UserSerializer(user).data
    })


class ManageUserView(generics.RetrieveUpdateAPIView):
    """Endpoint para leer y editar el propio usuario."""
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        """Retorna el usuario autenticado."""
        return self.request.user
