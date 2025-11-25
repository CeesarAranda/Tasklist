# Importamos las funciones para definir rutas URL
from django.urls import path, include
# Importamos el enrutador de Django REST Framework para crear rutas automáticas
from rest_framework.routers import DefaultRouter
# Importamos nuestras vistas
from .views import ConjuntoVistasTarea, VistaRegistro, VistaEstadisticasTarea

# Creamos un enrutador que generará automáticamente las URLs para nuestro ViewSet
enrutador = DefaultRouter()
# Registramos el ViewSet de tareas
# Esto crea automáticamente las rutas: GET /tareas/, POST /tareas/, GET /tareas/{id}/, etc.
enrutador.register(r'tareas', ConjuntoVistasTarea, basename='tarea')

# Definimos las rutas URL manualmente
urlpatterns = [
    # Ruta para registrar nuevos usuarios: POST /api/registro/
    path('registro/', VistaRegistro.as_view(), name='registro'),
    # Ruta para obtener estadísticas: GET /api/estadisticas/
    path('estadisticas/', VistaEstadisticasTarea.as_view(), name='estadisticas-tarea'),
    # Incluimos todas las rutas generadas automáticamente por el enrutador
    path('', include(enrutador.urls)),
]
