"""
URL configuration for the blog app.
"""
from django.urls import path
from . import views

urlpatterns = [
    # Blog post URLs
    path('', views.HomeView.as_view(), name='blog-home'),
    path('post/<int:pk>/', views.PostDetailView.as_view(), name='post-detail'),
    path('post/new/', views.PostCreateView.as_view(), name='post-create'),
    path('post/<int:pk>/update/', views.PostUpdateView.as_view(), name='post-update'),
    path('post/<int:pk>/delete/', views.PostDeleteView.as_view(), name='post-delete'),
    path('user/<int:user_id>/posts/', views.UserPostsView.as_view(), name='user-posts'),
    
    # Authentication URLs
    path('login/', views.CustomLoginView.as_view(), name='login'),
    path('register/', views.register_view, name='register'),
    path('logout/', views.logout_view, name='logout'),
    
    # Admin URLs (custom Bootstrap-styled admin)
    path('admin/dashboard/', views.AdminDashboardView.as_view(), name='admin-dashboard'),
    path('admin/users/', views.AdminUsersView.as_view(), name='admin-users'),
    path('admin/users/<int:user_id>/delete/', views.AdminUserDeleteView.as_view(), name='admin-user-delete'),
    path('admin/posts/', views.AdminPostsView.as_view(), name='admin-posts'),
    path('admin/posts/<int:pk>/delete/', views.AdminPostDeleteView.as_view(), name='admin-post-delete'),
]
