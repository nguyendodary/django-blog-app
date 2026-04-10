# Django Blog Application

A complete, production-ready blog application built with Django 5.1+ and Bootstrap 5.
Features full CRUD operations, user authentication, admin dashboard, and Docker support.

## Features

- **Full Authentication System**: Register, login, logout with role-based redirects
- **CRUD Operations**: Create, Read, Update, Delete blog posts
- **Author-based Permissions**: Only authenticated users can create posts, only authors can edit/delete their posts
- **Custom Admin Dashboard**: Bootstrap-styled admin panel for managing users and posts
- **Pagination**: Posts are paginated (5 per page)
- **Search Functionality**: Search posts by title or content
- **Responsive Design**: Built with Bootstrap 5 for mobile-first responsive design
- **Success Messages**: User feedback for all actions
- **Docker Support**: Ready for containerized deployment
- **Clean UI**: Modern, professional interface with Bootstrap Icons

## Project Structure

```
django-blog-app/
├── blog/                       # Blog application
│   ├── migrations/
│   ├── templates/blog/
│   │   ├── admin_dashboard.html    # Custom admin dashboard
│   │   ├── admin_posts.html        # Manage all posts
│   │   ├── admin_users.html        # Manage all users
│   │   ├── base.html               # Base template with navbar
│   │   ├── confirm_delete.html
│   │   ├── confirm_delete_user.html
│   │   ├── home.html               # Post list with pagination
│   │   ├── login.html
│   │   ├── post_detail.html
│   │   ├── post_form.html          # Create/Update post
│   │   ├── register.html
│   │   └── user_posts.html         # User's posts page
│   ├── admin.py
│   ├── apps.py
│   ├── forms.py
│   ├── models.py
│   ├── urls.py
│   └── views.py
├── blog_project/               # Django project settings
│   ├── __init__.py
│   ├── asgi.py
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── data/                       # SQLite database directory
├── staticfiles/                # Collected static files
├── .dockerignore               # Docker ignore rules
├── .gitignore                  # Git ignore rules
├── Dockerfile                  # Docker image definition
├── docker-compose.yml          # Docker Compose configuration
├── manage.py
├── requirements.txt
└── README.md
```

## Models

### Post
- `title`: CharField(max_length=200)
- `content`: TextField
- `author`: ForeignKey to User
- `created_at`: DateTimeField(auto_now_add=True)
- `updated_at`: DateTimeField(auto_now=True)

## Views

### Class-Based Views
- `HomeView`: List all posts with pagination and search
- `PostDetailView`: Display single post
- `PostCreateView`: Create new post (login required)
- `PostUpdateView`: Update post (author only)
- `PostDeleteView`: Delete post (author only)
- `UserPostsView`: Display posts by specific user
- `CustomLoginView`: User login with Bootstrap styling

### Function-Based Views
- `register_view`: User registration
- `logout_view`: User logout

## Installation & Setup

### Prerequisites
- Python 3.8 or higher
- pip (Python package installer)

### Step 1: Create Virtual Environment (Recommended)

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

### Step 2: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 3: Apply Database Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### Step 4: Create Superuser (Optional)

```bash
python manage.py createsuperuser
```

### Step 5: Run Development Server

```bash
python manage.py runserver
```

### Step 6: Access the Application

Open your browser and navigate to: http://127.0.0.1:8000/

## Usage

### As a Guest
- View all blog posts
- Search posts by title or content
- View individual post details
- View posts by specific users

### As a Registered User
- Create new blog posts
- Edit your own posts
- Delete your own posts
- View all your posts on your profile page

### Admin Dashboard
Admins are redirected to the custom Bootstrap-styled admin dashboard at `/admin/dashboard/` after login.

The original Django admin is still available at: http://127.0.0.1:8000/admin/

## URL Patterns

| URL | View | Name | Description |
|-----|------|------|-------------|
| `/` | HomeView | `blog-home` | List all posts |
| `/post/<pk>/` | PostDetailView | `post-detail` | View single post |
| `/post/new/` | PostCreateView | `post-create` | Create new post |
| `/post/<pk>/update/` | PostUpdateView | `post-update` | Update post |
| `/post/<pk>/delete/` | PostDeleteView | `post-delete` | Delete post |
| `/user/<user_id>/posts/` | UserPostsView | `user-posts` | User's posts |
| `/login/` | CustomLoginView | `login` | Login page |
| `/register/` | register_view | `register` | Register page |
| `/logout/` | logout_view | `logout` | Logout action |
| `/admin/dashboard/` | AdminDashboardView | `admin-dashboard` | Custom admin dashboard |
| `/admin/users/` | AdminUsersView | `admin-users` | Manage all users |
| `/admin/posts/` | AdminPostsView | `admin-posts` | Manage all posts |

## Technologies Used

- **Backend**: Django 5.1+
- **Frontend**: Bootstrap 5, Bootstrap Icons
- **Database**: SQLite (default)
- **Forms**: Django Forms with crispy-bootstrap5
- **Containerization**: Docker, Docker Compose

## Customization

### Change Database
Edit `blog_project/settings.py`:

```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': 'your_db_name',
        'USER': 'your_username',
        'PASSWORD': 'your_password',
        'HOST': 'localhost',
        'PORT': '5432',
    }
}
```

### Change Pagination
Edit `blog/views.py` and modify `paginate_by` in `HomeView`:

```python
class HomeView(ListView):
    paginate_by = 10  # Change to desired number
```

## Docker Deployment

### Quick Start with Docker Compose

```bash
# Build and start containers
docker-compose up --build

# Run migrations in container
docker-compose exec web python manage.py migrate

# Create superuser in container
docker-compose exec web python manage.py createsuperuser
```

The application will be available at http://localhost:8000/

### Production Settings
Before deploying to production:

1. Change `SECRET_KEY` in environment variables
2. Set `DEBUG = False`
3. Add your domain to `ALLOWED_HOSTS`
4. Configure static files with Whitenoise
5. Use a production database (PostgreSQL/MySQL)

## Security Features

- CSRF protection on all forms
- Login required for create/edit/delete operations
- UserPassesTestMixin for author-only actions
- Django's built-in authentication system

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is open source and available under the MIT License.
