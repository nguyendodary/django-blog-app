"""
URL configuration for the blog app.
All UI is handled by React frontend. Django serves as API backend.
"""
from django.urls import path
from . import views

urlpatterns = [
    # Redirect root to React frontend
    path('', views.home_redirect, name='blog-home'),
]
