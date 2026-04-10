"""
Serializers for the blog API.
"""
from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Post


class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model."""
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'date_joined', 'is_staff', 'is_superuser']
        read_only_fields = ['id', 'date_joined', 'is_staff', 'is_superuser']


class UserRegistrationSerializer(serializers.ModelSerializer):
    """Serializer for user registration."""
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password_confirm']
    
    def validate(self, data):
        if data['password'] != data['password_confirm']:
            raise serializers.ValidationError("Passwords don't match.")
        return data
    
    def create(self, validated_data):
        validated_data.pop('password_confirm')
        user = User.objects.create_user(**validated_data)
        return user


class PostSerializer(serializers.ModelSerializer):
    """Serializer for Post model."""
    author = UserSerializer(read_only=True)
    author_id = serializers.IntegerField(write_only=True)
    created_at = serializers.DateTimeField(format='%Y-%m-%d %H:%M', read_only=True)
    updated_at = serializers.DateTimeField(format='%Y-%m-%d %H:%M', read_only=True)
    is_edited = serializers.SerializerMethodField()
    
    class Meta:
        model = Post
        fields = ['id', 'title', 'content', 'author', 'author_id', 'created_at', 'updated_at', 'is_edited']
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_is_edited(self, obj):
        return obj.updated_at != obj.created_at
    
    def create(self, validated_data):
        author_id = validated_data.pop('author_id')
        validated_data['author_id'] = author_id
        return super().create(validated_data)


class PostListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for post lists."""
    author = UserSerializer(read_only=True)
    excerpt = serializers.SerializerMethodField()
    is_edited = serializers.SerializerMethodField()
    
    class Meta:
        model = Post
        fields = ['id', 'title', 'excerpt', 'author', 'created_at', 'is_edited']
    
    def get_excerpt(self, obj):
        words = obj.content.split()[:50]
        return ' '.join(words) + ('...' if len(obj.content.split()) > 50 else '')
    
    def get_is_edited(self, obj):
        return obj.updated_at != obj.created_at
