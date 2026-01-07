from django.urls import path
from .views import register, login_view, ManageUserView

urlpatterns = [
    path('register', register),
    path('login', login_view),
    path('me/', ManageUserView.as_view()),
]
