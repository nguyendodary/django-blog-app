"""
Views for the blog application.
Traditional Django views are replaced by React frontend + REST API.
This file now only contains a redirect view to the React app.
"""
from django.shortcuts import redirect


def home_redirect(request):
    """Redirect to React frontend."""
    return redirect('http://localhost:5173', permanent=False)
