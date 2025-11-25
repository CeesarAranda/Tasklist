"""
URL configuration for task_manager project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

# Importamos las vistas desde la app tasks
from tasks.views import inicio, pagina_registro, tablero

# Definimos las rutas principales del proyecto
urlpatterns = [
    # Panel de administración de Django
    path('admin/', admin.site.urls),
    # Página de inicio (login)
    path('', inicio, name='inicio'),
    # Página de registro
    path('registro/', pagina_registro, name='pagina_registro'),
    # Dashboard principal
    path('tablero/', tablero, name='tablero'),
    # Incluimos todas las rutas de la API
    path('api/', include('tasks.urls')),
    # Endpoint para obtener token JWT (login)
    path('api/token/', TokenObtainPairView.as_view(), name='obtener_token'),
    # Endpoint para refrescar token JWT
    path('api/token/refresh/', TokenRefreshView.as_view(), name='refrescar_token'),
]
