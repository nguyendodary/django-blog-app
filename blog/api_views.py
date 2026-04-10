"""
API Views for the blog application.
Uses Django REST Framework for JSON API responses.
"""
from rest_framework import generics, permissions, status, filters
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from django.contrib.auth.models import User
from django.db.models import Q
from .models import Post
from .serializers import (
    PostSerializer, 
    PostListSerializer, 
    UserSerializer,
    UserRegistrationSerializer
)


class IsOwnerOrReadOnly(permissions.BasePermission):
    """
    Custom permission to only allow owners of an object to edit it.
    """
    def has_object_permission(self, request, view, obj):
        # Read permissions are allowed to any request
        if request.method in permissions.SAFE_METHODS:
            return True
        # Write permissions are only allowed to the owner
        return obj.author == request.user


# ==================== Authentication Views ====================

class CustomTokenObtainPairView(TokenObtainPairView):
    """Custom login view that returns user data along with tokens."""
    
    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        
        if response.status_code == 200:
            # Get user data
            username = request.data.get('username')
            user = User.objects.get(username=username)
            user_data = UserSerializer(user).data
            response.data['user'] = user_data
        
        return response


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register_user(request):
    """User registration endpoint."""
    serializer = UserRegistrationSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        user_data = UserSerializer(user).data
        return Response({
            'message': 'User created successfully',
            'user': user_data
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_current_user(request):
    """Get current authenticated user data."""
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


# ==================== Post Views ====================

class PostListCreateView(generics.ListCreateAPIView):
    """
    List all posts or create a new post.
    Supports search via query parameter 'q'.
    """
    filter_backends = [filters.SearchFilter]
    search_fields = ['title', 'content']
    
    def get_queryset(self):
        queryset = Post.objects.select_related('author').all()
        search_query = self.request.query_params.get('q', None)
        if search_query:
            queryset = queryset.filter(
                Q(title__icontains=search_query) | 
                Q(content__icontains=search_query)
            )
        return queryset.order_by('-created_at')
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return PostSerializer
        return PostListSerializer
    
    def perform_create(self, serializer):
        serializer.save(author_id=self.request.user.id)


class PostDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    Retrieve, update or delete a post.
    Only the author can update or delete.
    """
    queryset = Post.objects.select_related('author').all()
    serializer_class = PostSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]


class UserPostsListView(generics.ListAPIView):
    """List all posts by a specific user."""
    serializer_class = PostListSerializer
    
    def get_queryset(self):
        user_id = self.kwargs.get('user_id')
        return Post.objects.filter(author_id=user_id).order_by('-created_at')


# ==================== Admin Views ====================

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_dashboard_stats(request):
    """Get admin dashboard statistics."""
    if not (request.user.is_superuser or request.user.is_staff):
        return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
    
    from django.utils import timezone
    today = timezone.now().date()
    
    stats = {
        'total_posts': Post.objects.count(),
        'total_users': User.objects.count(),
        'today_posts': Post.objects.filter(created_at__date=today).count(),
        'recent_posts': PostListSerializer(
            Post.objects.select_related('author').order_by('-created_at')[:10],
            many=True
        ).data,
        'recent_users': UserSerializer(
            User.objects.order_by('-date_joined')[:10],
            many=True
        ).data,
    }
    return Response(stats)


class UserListView(generics.ListAPIView):
    """List all users (admin only)."""
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAdminUser]


class AdminUserDeleteView(generics.DestroyAPIView):
    """Admin can delete any user."""
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAdminUser]


class AdminPostDeleteView(generics.DestroyAPIView):
    """Admin can delete any post."""
    queryset = Post.objects.all()
    serializer_class = PostSerializer
    permission_classes = [permissions.IsAdminUser]
