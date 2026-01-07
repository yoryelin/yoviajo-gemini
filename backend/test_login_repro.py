import os
import django
from django.conf import settings

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "core.settings")
django.setup()

from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from users.models import Profile

def test_auth_flow():
    print("--- STARTING AUTH TEST ---")
    dni = "99998888"
    role = "P"
    password = "Check123"
    username = f"{dni}-{role}"

    # Cleanup previous run
    if User.objects.filter(username=username).exists():
        print(f"Cleaning up existing user {username}")
        User.objects.filter(username=username).delete()

    print(f"Creating User: {username}")
    user = User.objects.create_user(username=username, password=password)
    
    # Simulate Profile Check
    # Note: create_user doesn't automatically create profile unless signals are set up.
    # We should check if signals are creating profile.
    if hasattr(user, 'profile'):
        print(f"Profile created automatically: {user.profile}")
        user.profile.dni = dni
        user.profile.role = role
        user.profile.save()
    else:
        print("WARNING: Profile NOT created automatically.")
        Profile.objects.create(user=user, dni=dni, role=role)

    print(f"Attempting authenticate with: {username} / {password}")
    auth_user = authenticate(username=username, password=password)

    if auth_user:
        print("✅ SUCCESS: Authentication worked.")
    else:
        print("❌ FAILURE: Authentication returned None.")

    print("--- TEST END ---")

if __name__ == "__main__":
    test_auth_flow()
