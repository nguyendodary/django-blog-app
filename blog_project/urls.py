"""
URL configuration for blog_project project.
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('api/', include('blog.api_urls')),  # API endpoints
    path('', include('blog.urls')),  # Traditional Django views (fallback)
    path('admin/', admin.site.urls),  # Django admin
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
