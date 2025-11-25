# Importamos los modelos de Django para crear tablas en la base de datos
from django.db import models
# Importamos el modelo de Usuario predeterminado de Django
from django.contrib.auth.models import User

# Definimos el modelo Tarea que representa una tarea en nuestra aplicación
class Tarea(models.Model):
    # Campo de texto para el título de la tarea (máximo 200 caracteres)
    titulo = models.CharField(max_length=200)
    
    # Campo de texto largo para la descripción (opcional, puede estar vacío)
    descripcion = models.TextField(blank=True)
    
    # Campo de fecha y hora para cuando vence la tarea (opcional)
    fecha_vencimiento = models.DateTimeField(null=True, blank=True)
    
    # Campo booleano para marcar si la tarea está completada (por defecto False)
    esta_completada = models.BooleanField(default=False)
    
    # Campo de fecha y hora que se llena automáticamente cuando se crea la tarea
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    
    # Relación con el modelo Usuario - cada tarea pertenece a un usuario
    # Si se elimina el usuario, se eliminan todas sus tareas (CASCADE)
    # related_name permite acceder a las tareas desde el usuario: usuario.tareas.all()
    usuario = models.ForeignKey(User, on_delete=models.CASCADE, related_name='tareas')

    # Método especial que define cómo se muestra el objeto cuando lo imprimimos
    def __str__(self):
        return self.titulo
