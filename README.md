# Modern Blog

A full-stack blog application with Django REST API backend and React.js frontend. Features JWT authentication, full CRUD operations, search, admin dashboard, and a modern responsive UI.

![Django](https://img.shields.io/badge/Django-5.1-green.svg)
![React](https://img.shields.io/badge/React-18-blue.svg)
![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Modern Blog                            │
├─────────────────────────────────────────────────────────────┤
│  Frontend (React)        │  Backend (Django REST API)         │
│  ─────────────────       │  ────────────────────────          │
│  • React 18              │  • Django 5.1+                     │
│  • Vite                  │  • Django REST Framework           │
│  • React Router v6       │  • JWT Authentication              │
│  • Tailwind CSS          │  • SQLite (dev) / PostgreSQL       │
│  • Axios                 │  • CORS enabled                    │
│  • Lucide Icons          │  • Admin endpoints                 │
└─────────────────────────────────────────────────────────────┘
```

## Features

### Core Features
- **JWT Authentication**: Secure login with access/refresh tokens
- **Full CRUD**: Create, read, update, delete blog posts
- **Author Permissions**: Only authors can edit/delete their posts
- **Search**: Full-text search across post titles and content
- **Pagination**: Efficient pagination for post listings
- **Responsive Design**: Mobile-first Tailwind CSS styling

### Frontend Features
- Modern React 18 with hooks
- Client-side routing with React Router
- Glass-morphism navbar with scroll effects
- Animated transitions and hover effects
- Protected routes for authenticated users
- Form validation with error handling

### API Features
- RESTful API with Django REST Framework
- JWT token authentication (SimpleJWT)
- Automatic token refresh
- CORS configuration for frontend
- Admin endpoints for dashboard stats

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Python 3.11, Django 5.1+, Django REST Framework |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v6 |
| **Auth** | JWT (djangorestframework-simplejwt) |
| **Database** | SQLite (dev), PostgreSQL (production ready) |
| **Container** | Docker, Docker Compose |
| **Icons** | Lucide React |

## Project Structure

```
django-blog-app/
├── blog/                      # Django App
│   ├── api_views.py           # REST API views
│   ├── api_urls.py            # API routes
│   ├── serializers.py         # DRF serializers
│   ├── models.py              # Post model
│   └── views.py               # Home redirect only
│
├── blog_project/              # Django Project Settings
│   ├── settings.py
│   └── urls.py
│
├── frontend/                  # React SPA
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   │   ├── Navbar.jsx
│   │   │   └── ConfirmModal.jsx
│   │   ├── pages/             # Page components
│   │   │   ├── Home.jsx
│   │   │   ├── PostDetail.jsx
│   │   │   ├── PostForm.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── UserPosts.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── AdminPosts.jsx
│   │   │   └── AdminUsers.jsx
│   │   ├── context/           # Auth context
│   │   │   └── AuthContext.jsx
│   │   ├── services/          # API services
│   │   │   └── api.js
│   │   ├── App.jsx            # Main app
│   │   └── main.jsx           # Entry point
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── Dockerfile.dev
│
├── Dockerfile                 # Production multi-stage build
├── docker-compose.yml         # Development orchestration
├── requirements.txt           # Python dependencies
└── README.md
```

## Quick Start

### Option 1: Docker (Recommended)

```bash
# Clone and start everything
git clone <repo-url>
cd django-blog-app

# Build and run
docker-compose up --build

# Access the app
# Frontend: http://localhost:5173
# Backend API: http://localhost:8000/api
```

### Option 2: Manual Setup

#### Backend Setup

```bash
# Install Python dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Create superuser (optional)
python manage.py createsuperuser

# Start Django server
python manage.py runserver
```

#### Frontend Setup

```bash
# In a new terminal, navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Access at http://localhost:5173
```

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login/` | User login (returns JWT) |
| POST | `/api/auth/register/` | User registration |
| POST | `/api/auth/refresh/` | Token refresh |
| GET | `/api/auth/me/` | Current user info |

### Posts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/posts/` | List all posts (paginated) |
| POST | `/api/posts/` | Create new post |
| GET | `/api/posts/:id/` | Get post detail |
| PUT | `/api/posts/:id/` | Update post |
| DELETE | `/api/posts/:id/` | Delete post |
| GET | `/api/users/:id/posts/` | Get user's posts |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats/` | Dashboard statistics |
| GET | `/api/admin/users/` | List all users |
| DELETE | `/api/admin/posts/:id/delete/` | Delete any post |

## Environment Variables

Create a `.env` file in the root directory:

```env
# Django
DEBUG=1
SECRET_KEY=your-secret-key-change-in-production
DJANGO_SETTINGS_MODULE=blog_project.settings

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173

# Database (optional - defaults to SQLite)
DATABASE_URL=postgres://user:password@localhost:5432/blogdb
```

## Docker Commands

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Run migrations
docker-compose exec backend python manage.py migrate

# Create superuser
docker-compose exec backend python manage.py createsuperuser

# Rebuild after changes
docker-compose up --build

# Stop all services
docker-compose down

# Clean up volumes
docker-compose down -v
```

## Development Workflow

1. **Backend Development**: Edit Python files → Changes hot-reload automatically
2. **Frontend Development**: Edit React components → Vite HMR updates instantly
3. **API Testing**: Use the browsable API at http://localhost:8000/api/
4. **Database**: SQLite file stored in `./data/`

## Authentication Flow

```
1. User submits login credentials
        ↓
2. Django validates and returns JWT tokens
   (access + refresh)
        ↓
3. React stores tokens in localStorage
        ↓
4. Axios interceptor adds token to requests
        ↓
5. On 401 error, automatically refreshes token
        ↓
6. Logout clears tokens and redirects
```

## Customization

### Change Port

**Backend**: Edit `docker-compose.yml` or run with:
```bash
python manage.py runserver 0.0.0.0:8080
```

**Frontend**: Edit `frontend/vite.config.js`:
```javascript
server: {
  port: 3000,
}
```

### Change Database to PostgreSQL

1. Update `requirements.txt`:
```
psycopg2-binary>=2.9.0
```

2. Update `blog_project/settings.py`:
```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': 'blogdb',
        'USER': 'postgres',
        'PASSWORD': 'password',
        'HOST': 'db',
        'PORT': '5432',
    }
}
```

3. Add PostgreSQL service to `docker-compose.yml`

## Production Deployment

1. Set `DEBUG=0` in environment
2. Change `SECRET_KEY` to a secure random string
3. Configure `ALLOWED_HOSTS` with your domain
4. Use PostgreSQL instead of SQLite
5. Serve static files with WhiteNoise or CDN
6. Set up proper CORS origins
7. Use HTTPS for JWT security

## Troubleshooting

### CORS Errors
Ensure `CORS_ALLOWED_ORIGINS` includes your frontend URL:
```python
CORS_ALLOWED_ORIGINS = [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
]
```

### JWT Token Issues
Clear browser localStorage:
```javascript
localStorage.clear()
```

### Database Locked (SQLite)
Stop the server and delete `data/db.sqlite3`, then run migrations again.

## GitHub Repository Setup

To upload this project to GitHub:

```bash
# Initialize git repository (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Django + React blog with Docker"

# Create repository on GitHub first, then:
git remote add origin https://github.com/YOUR_USERNAME/django-blog-app.git

# Push to GitHub
git push -u origin main
```

### Repository URL Format
```
https://github.com/nguyendodary/django-blog-app.git
```

### .gitignore Includes
- Python cache files (`__pycache__`, `*.pyc`)
- Node modules (`frontend/node_modules/`)
- Database files (`data/`, `*.sqlite3`)
- Environment files (`.env`, `.venv/`)
- IDE files (`.vscode/`, `.idea/`)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is open source and available under the MIT License.
