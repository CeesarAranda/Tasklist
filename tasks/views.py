# Importamos las vistas y permisos de Django REST Framework
from rest_framework import viewsets, permissions, generics
# Importamos APIView para crear vistas personalizadas basadas en clases
from rest_framework.views import APIView
# Importamos Response para devolver respuestas JSON
from rest_framework.response import Response
# Importamos render para renderizar plantillas HTML
from django.shortcuts import render
# Importamos nuestro modelo Tarea
from .models import Tarea
# Importamos nuestros serializadores
from .serializers import SerializadorTarea, SerializadorUsuario
# Importamos el modelo de Usuario de Django
from django.contrib.auth.models import User

# Vista para la página de inicio (login)
def inicio(request):
    # Renderiza la plantilla login.html
    return render(request, 'login.html')

# Vista para la página de registro
def pagina_registro(request):
    # Renderiza la plantilla register.html
    return render(request, 'register.html')

# Vista para el dashboard (panel de control)
def tablero(request):
    # Renderiza la plantilla dashboard.html
    return render(request, 'dashboard.html')

# ViewSet para manejar todas las operaciones CRUD de Tareas
# Un ViewSet combina la lógica para listar, crear, actualizar y eliminar en una sola clase
class ConjuntoVistasTarea(viewsets.ModelViewSet):
    # Especificamos qué serializador usar para convertir datos
    serializer_class = SerializadorTarea
    # Solo usuarios autenticados pueden acceder a estas vistas
    permission_classes = [permissions.IsAuthenticated]

    # Método que define qué tareas puede ver el usuario
    def get_queryset(self):
        # Filtramos para que cada usuario solo vea sus propias tareas
        # Ordenamos primero por fecha de vencimiento, luego por fecha de creación (más recientes primero)
        return Tarea.objects.filter(usuario=self.request.user).order_by('fecha_vencimiento', '-fecha_creacion')

    # Método que se ejecuta al crear una nueva tarea
    def perform_create(self, serializer):
        # Guardamos la tarea asignándole automáticamente el usuario actual
        serializer.save(usuario=self.request.user)

# Vista para obtener estadísticas de las tareas del usuario
class VistaEstadisticasTarea(APIView):
    # Solo usuarios autenticados pueden acceder
    permission_classes = [permissions.IsAuthenticated]

    # Método GET para obtener las estadísticas
    def get(self, request):
        # Obtenemos el usuario actual de la petición
        usuario = request.user
        # Contamos el total de tareas del usuario
        total = Tarea.objects.filter(usuario=usuario).count()
        # Contamos cuántas tareas están completadas
        completadas = Tarea.objects.filter(usuario=usuario, esta_completada=True).count()
        # Calculamos las tareas pendientes restando
        pendientes = total - completadas
        # Devolvemos un JSON con las estadísticas
        return Response({
            'total': total,
            'completadas': completadas,
            'pendientes': pendientes
        })

# Vista para registrar nuevos usuarios
class VistaRegistro(generics.CreateAPIView):
    # Trabajamos con todos los usuarios
    queryset = User.objects.all()
    # Cualquiera puede registrarse (no requiere autenticación)
    permission_classes = (permissions.AllowAny,)
    # Usamos el serializador de usuario
    serializer_class = SerializadorUsuario
