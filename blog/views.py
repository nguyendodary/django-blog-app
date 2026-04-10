"""
Views for the blog application.
Uses class-based views for post management and function-based views for authentication.
"""
from django.shortcuts import render, redirect
from django.contrib import messages
from django.contrib.auth import logout
from django.contrib.auth.decorators import login_required
from django.contrib.auth.mixins import (
    LoginRequiredMixin,
    UserPassesTestMixin
)
from django.contrib.auth.models import User
from django.contrib.auth.views import LoginView
from django.views.generic import (
    ListView,
    DetailView,
    CreateView,
    UpdateView,
    DeleteView
)
from django.urls import reverse_lazy
from django.db.models import Q

from .models import Post
from .forms import PostForm, UserRegistrationForm


class HomeView(ListView):
    """
    Home page view - displays paginated list of all blog posts.
    Supports search functionality.
    """
    model = Post
    template_name = 'blog/home.html'
    context_object_name = 'posts'
    paginate_by = 5
    ordering = ['-created_at']
    
    def get_queryset(self):
        queryset = super().get_queryset()
        search_query = self.request.GET.get('q')
        if search_query:
            queryset = queryset.filter(
                Q(title__icontains=search_query) | 
                Q(content__icontains=search_query)
            )
        return queryset
    
    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['search_query'] = self.request.GET.get('q', '')
        return context


class PostDetailView(DetailView):
    """Detail view for a single blog post."""
    model = Post
    template_name = 'blog/post_detail.html'
    context_object_name = 'post'


class PostCreateView(LoginRequiredMixin, CreateView):
    """
    Create view for new blog posts.
    Requires user to be logged in.
    """
    model = Post
    form_class = PostForm
    template_name = 'blog/post_form.html'
    
    def form_valid(self, form):
        form.instance.author = self.request.user
        messages.success(
            self.request, 
            'Your post has been created successfully!'
        )
        return super().form_valid(form)
    
    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Create Post'
        context['button_text'] = 'Create Post'
        return context


class PostUpdateView(LoginRequiredMixin, UserPassesTestMixin, UpdateView):
    """
    Update view for existing blog posts.
    Only accessible by the post author.
    """
    model = Post
    form_class = PostForm
    template_name = 'blog/post_form.html'
    
    def test_func(self):
        post = self.get_object()
        return self.request.user == post.author
    
    def form_valid(self, form):
        messages.success(
            self.request, 
            'Your post has been updated successfully!'
        )
        return super().form_valid(form)
    
    def handle_no_permission(self):
        messages.error(
            self.request,
            'You can only edit your own posts.'
        )
        return redirect('post-detail', pk=self.kwargs['pk'])
    
    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Update Post'
        context['button_text'] = 'Update Post'
        return context


class PostDeleteView(LoginRequiredMixin, UserPassesTestMixin, DeleteView):
    """
    Delete view for blog posts.
    Only accessible by the post author.
    """
    model = Post
    template_name = 'blog/confirm_delete.html'
    success_url = reverse_lazy('blog-home')
    context_object_name = 'post'
    
    def test_func(self):
        post = self.get_object()
        return self.request.user == post.author
    
    def delete(self, request, *args, **kwargs):
        messages.success(
            self.request,
            'Your post has been deleted successfully!'
        )
        return super().delete(request, *args, **kwargs)
    
    def handle_no_permission(self):
        messages.error(
            self.request,
            'You can only delete your own posts.'
        )
        return redirect('post-detail', pk=self.kwargs['pk'])


class UserPostsView(ListView):
    """
    View to display all posts by a specific user.
    """
    model = Post
    template_name = 'blog/user_posts.html'
    context_object_name = 'posts'
    paginate_by = 5
    
    def get_queryset(self):
        user_id = self.kwargs.get('user_id')
        return Post.objects.filter(author_id=user_id).order_by('-created_at')
    
    def get_context_data(self, **kwargs):
        from django.contrib.auth.models import User
        context = super().get_context_data(**kwargs)
        user_id = self.kwargs.get('user_id')
        context['post_author'] = User.objects.get(id=user_id)
        return context


# ==================== Authentication Views ====================

class CustomLoginView(LoginView):
    """Custom login view with Bootstrap styling."""
    template_name = 'blog/login.html'
    redirect_authenticated_user = True
    
    def get_success_url(self):
        """Redirect admin/staff users to custom admin dashboard, others to home."""
        user = self.request.user
        if user.is_superuser or user.is_staff:
            return reverse_lazy('admin-dashboard')
        return super().get_success_url()
    
    def form_valid(self, form):
        user = form.get_user()
        if user.is_superuser or user.is_staff:
            messages.success(
                self.request,
                f'Welcome back, Administrator {user.username}!'
            )
        else:
            messages.success(
                self.request,
                f'Welcome back, {user.username}!'
            )
        return super().form_valid(form)


def register_view(request):
    """User registration view."""
    if request.user.is_authenticated:
        return redirect('blog-home')
    
    if request.method == 'POST':
        form = UserRegistrationForm(request.POST)
        if form.is_valid():
            user = form.save()
            messages.success(
                request,
                f'Account created successfully! Welcome, {user.username}!'
            )
            return redirect('login')
    else:
        form = UserRegistrationForm()
    
    return render(request, 'blog/register.html', {'form': form})


@login_required
def logout_view(request):
    """Logout view with success message."""
    logout(request)
    messages.success(request, 'You have been logged out successfully.')
    return redirect('blog-home')


# ==================== Admin Views ====================

class AdminRequiredMixin(UserPassesTestMixin):
    """Mixin to check if user is superuser or staff."""
    
    def test_func(self):
        return self.request.user.is_superuser or self.request.user.is_staff
    
    def handle_no_permission(self):
        messages.error(self.request, 'You do not have permission to access this page.')
        return redirect('blog-home')


class AdminDashboardView(LoginRequiredMixin, AdminRequiredMixin, ListView):
    """Custom admin dashboard with Bootstrap styling."""
    model = Post
    template_name = 'blog/admin_dashboard.html'
    context_object_name = 'recent_posts'
    paginate_by = 10
    
    def get_queryset(self):
        return Post.objects.select_related('author').order_by('-created_at')[:10]
    
    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        from django.utils import timezone
        
        today = timezone.now().date()
        
        context['total_posts'] = Post.objects.count()
        context['total_users'] = User.objects.count()
        context['today_posts'] = Post.objects.filter(created_at__date=today).count()
        context['recent_users'] = User.objects.order_by('-date_joined')[:10]
        return context


class AdminUsersView(LoginRequiredMixin, AdminRequiredMixin, ListView):
    """View to manage all users."""
    model = User
    template_name = 'blog/admin_users.html'
    context_object_name = 'users'
    paginate_by = 20
    ordering = ['-date_joined']
    
    def get_queryset(self):
        return User.objects.prefetch_related('posts').all()
    
    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Manage Users'
        return context


class AdminPostsView(LoginRequiredMixin, AdminRequiredMixin, ListView):
    """View to manage all posts."""
    model = Post
    template_name = 'blog/admin_posts.html'
    context_object_name = 'posts'
    paginate_by = 20
    ordering = ['-created_at']
    
    def get_queryset(self):
        queryset = Post.objects.select_related('author')
        search_query = self.request.GET.get('q')
        if search_query:
            queryset = queryset.filter(
                Q(title__icontains=search_query) | 
                Q(content__icontains=search_query) |
                Q(author__username__icontains=search_query)
            )
        return queryset
    
    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Manage All Posts'
        context['search_query'] = self.request.GET.get('q', '')
        return context


class AdminPostDeleteView(LoginRequiredMixin, AdminRequiredMixin, DeleteView):
    """Admin can delete any post."""
    model = Post
    template_name = 'blog/confirm_delete.html'
    success_url = reverse_lazy('admin-posts')
    context_object_name = 'post'
    
    def delete(self, request, *args, **kwargs):
        messages.success(
            self.request,
            'Post has been deleted successfully!'
        )
        return super().delete(request, *args, **kwargs)


class AdminUserDeleteView(LoginRequiredMixin, AdminRequiredMixin, DeleteView):
    """Admin can delete users (except other superusers)."""
    model = User
    template_name = 'blog/confirm_delete_user.html'
    success_url = reverse_lazy('admin-users')
    context_object_name = 'user_to_delete'
    pk_url_kwarg = 'user_id'
    
    def test_func(self):
        # Check if admin and not trying to delete another superuser
        if not super().test_func():
            return False
        user_to_delete = self.get_object()
        # Don't allow deleting yourself or other superusers
        if user_to_delete == self.request.user:
            return False
        if user_to_delete.is_superuser:
            return False
        return True
    
    def handle_no_permission(self):
        messages.error(
            self.request,
            'You cannot delete this user.'
        )
        return redirect('admin-users')
    
    def delete(self, request, *args, **kwargs):
        user = self.get_object()
        messages.success(
            self.request,
            f'User "{user.username}" has been deleted successfully!'
        )
        return super().delete(request, *args, **kwargs)
