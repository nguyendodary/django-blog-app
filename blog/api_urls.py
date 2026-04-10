"""
API URL configuration for the blog app.
"""
from django.urls import path
from django.http import JsonResponse
from rest_framework_simplejwt.views import TokenRefreshView
from . import api_views


def api_root(request):
    """API root endpoint - returns available endpoints."""
    return JsonResponse({
        'message': 'Modern Blog API',
        'version': '1.0',
        'endpoints': {
            'auth': {
                'login': '/api/auth/login/',
                'register': '/api/auth/register/',
                'refresh': '/api/auth/refresh/',
                'me': '/api/auth/me/',
            },
            'posts': {
                'list': '/api/posts/',
                'detail': '/api/posts/<id>/',
            },
            'users': {
                'posts': '/api/users/<user_id>/posts/',
            },
            'admin': {
                'stats': '/api/admin/stats/',
                'users': '/api/admin/users/',
                'posts': '/api/admin/posts/',
                'delete_user': '/api/admin/users/<id>/delete/',
                'delete_post': '/api/admin/posts/<id>/delete/',
            }
        }
    })


urlpatterns = [
    # API root
    path('', api_root, name='api-root'),
    
    # Authentication endpoints
    path('auth/login/', api_views.CustomTokenObtainPairView.as_view(), name='api-login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='api-token-refresh'),
    path('auth/register/', api_views.register_user, name='api-register'),
    path('auth/me/', api_views.get_current_user, name='api-current-user'),
    
    # Post endpoints
    path('posts/', api_views.PostListCreateView.as_view(), name='api-posts-list'),
    path('posts/<int:pk>/', api_views.PostDetailView.as_view(), name='api-post-detail'),
    
    # User post endpoints
    path('users/<int:user_id>/posts/', api_views.UserPostsListView.as_view(), name='api-user-posts'),
    
    # Admin endpoints
    path('admin/stats/', api_views.get_dashboard_stats, name='api-admin-stats'),
    path('admin/users/', api_views.UserListView.as_view(), name='api-admin-users'),
    path('admin/users/<int:pk>/delete/', api_views.AdminUserDeleteView.as_view(), name='api-admin-user-delete'),
    path('admin/posts/<int:pk>/delete/', api_views.AdminPostDeleteView.as_view(), name='api-admin-post-delete'),
]
