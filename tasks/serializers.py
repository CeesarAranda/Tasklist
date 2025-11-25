# Importamos las herramientas de serialización de Django REST Framework
from rest_framework import serializers
# Importamos el modelo de Usuario de Django
from django.contrib.auth.models import User
# Importamos nuestro modelo Tarea
from .models import Tarea

# Serializador para el modelo Usuario - convierte objetos Python a JSON y viceversa
class SerializadorUsuario(serializers.ModelSerializer):
    class Meta:
        # Especificamos que este serializador trabaja con el modelo User
        model = User
        # Campos que queremos incluir en la serialización
        fields = ('id', 'username', 'password')
        # Configuración extra: la contraseña solo se puede escribir, no leer
        extra_kwargs = {'password': {'write_only': True}}

    # Método personalizado para crear un usuario
    def create(self, validated_data):
        # Usamos create_user en lugar de create para que la contraseña se encripte
        usuario = User.objects.create_user(**validated_data)
        return usuario

# Serializador para el modelo Tarea
# Este serializador mapea entre los nombres de campos en español del modelo
# y los nombres en inglés que espera el frontend
class SerializadorTarea(serializers.ModelSerializer):
    # Definimos campos con nombres en inglés que mapean a los campos en español del modelo
    title = serializers.CharField(source='titulo')
    description = serializers.CharField(source='descripcion', required=False, allow_blank=True)
    due_date = serializers.DateTimeField(source='fecha_vencimiento', required=False, allow_null=True)
    is_completed = serializers.BooleanField(source='esta_completada', required=False)
    created_at = serializers.DateTimeField(source='fecha_creacion', read_only=True)
    user = serializers.PrimaryKeyRelatedField(source='usuario', read_only=True)
    
    class Meta:
        # Especificamos que este serializador trabaja con el modelo Tarea
        model = Tarea
        # Especificamos los campos que queremos exponer en la API (nombres en inglés)
        fields = ('id', 'title', 'description', 'due_date', 'is_completed', 'created_at', 'user')
        # El campo 'user' es de solo lectura porque se asigna automáticamente
        read_only_fields = ('user', 'created_at')
