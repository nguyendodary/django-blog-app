import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, 
  Home, 
  PlusCircle, 
  User, 
  LogOut, 
  Menu, 
  X, 
  ChevronDown,
  LayoutDashboard,
  FileText,
  Users,
  Search
} from 'lucide-react';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?q=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate('/');
    }
  };

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled ? 'bg-white/90 backdrop-blur-md shadow-lg' : 'bg-white/80 backdrop-blur-sm'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white shadow-lg group-hover:shadow-xl transition-shadow">
              <BookOpen size={20} />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
              ModernBlog
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              to="/" 
              className={`font-medium transition-colors flex items-center gap-2 ${
                isActive('/') ? 'text-violet-600' : 'text-gray-600 hover:text-violet-600'
              }`}
            >
              <Home size={18} />
              Home
            </Link>

            {isAuthenticated && (
              <Link 
                to="/post/new" 
                className={`font-medium transition-colors flex items-center gap-2 ${
                  isActive('/post/new') ? 'text-violet-600' : 'text-gray-600 hover:text-violet-600'
                }`}
              >
                <PlusCircle size={18} />
                New Post
              </Link>
            )}

            {/* Search */}
            <form onSubmit={handleSearch} className="relative">
              <input
                type="search"
                placeholder="Search posts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 bg-gray-100 border-0 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 w-56 transition-all focus:w-72"
              />
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            </form>

            {/* Auth */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center space-x-2 text-gray-700 hover:text-violet-600 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-sm font-medium">
                    {user?.username?.charAt(0).toUpperCase()}
                  </div>
                  <span className="font-medium">{user?.username}</span>
                  <ChevronDown size={16} className={`transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-2 animate-slide-up">
                    <Link
                      to={`/user/${user.id}/posts`}
                      className="flex items-center gap-3 px-4 py-2 text-gray-700 hover:bg-violet-50 hover:text-violet-600 transition-colors"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <FileText size={16} />
                      My Posts
                    </Link>

                    {(user?.is_superuser || user?.is_staff) && (
                      <Link
                        to="/admin/dashboard"
                        className="flex items-center gap-3 px-4 py-2 text-violet-600 hover:bg-violet-50 transition-colors"
                        onClick={() => setDropdownOpen(false)}
                      >
                        <LayoutDashboard size={16} />
                        Admin Dashboard
                      </Link>
                    )}

                    <hr className="my-2 border-gray-100" />

                    <button
                      onClick={() => {
                        logout();
                        setDropdownOpen(false);
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50 transition-colors text-left"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  to="/login"
                  className="text-gray-600 hover:text-violet-600 font-medium transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="bg-gradient-to-r from-violet-600 to-purple-600 text-white px-5 py-2 rounded-full font-medium shadow-lg shadow-violet-500/30 hover:shadow-xl hover:shadow-violet-500/40 transition-all hover:-translate-y-0.5"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-gray-600"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden py-4 border-t border-gray-100 animate-slide-up">
            <form onSubmit={handleSearch} className="mb-4">
              <div className="relative">
                <input
                  type="search"
                  placeholder="Search posts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-gray-100 border-0 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              </div>
            </form>

            <Link
              to="/"
              className={`flex items-center gap-3 py-3 ${isActive('/') ? 'text-violet-600 font-medium' : 'text-gray-700'}`}
              onClick={() => setIsOpen(false)}
            >
              <Home size={20} />
              Home
            </Link>

            {isAuthenticated && (
              <Link
                to="/post/new"
                className={`flex items-center gap-3 py-3 ${isActive('/post/new') ? 'text-violet-600 font-medium' : 'text-gray-700'}`}
                onClick={() => setIsOpen(false)}
              >
                <PlusCircle size={20} />
                New Post
              </Link>
            )}

            {isAuthenticated ? (
              <>
                <Link
                  to={`/user/${user.id}/posts`}
                  className="flex items-center gap-3 py-3 text-gray-700"
                  onClick={() => setIsOpen(false)}
                >
                  <FileText size={20} />
                  My Posts
                </Link>

                {(user?.is_superuser || user?.is_staff) && (
                  <Link
                    to="/admin/dashboard"
                    className="flex items-center gap-3 py-3 text-violet-600"
                    onClick={() => setIsOpen(false)}
                  >
                    <LayoutDashboard size={20} />
                    Admin Dashboard
                  </Link>
                )}

                <button
                  onClick={() => {
                    logout();
                    setIsOpen(false);
                    navigate('/');
                  }}
                  className="w-full flex items-center gap-3 py-3 text-red-600"
                >
                  <LogOut size={20} />
                  Logout
                </button>
              </>
            ) : (
              <div className="pt-3 border-t border-gray-100 mt-3 space-y-2">
                <Link
                  to="/login"
                  className="block py-3 text-gray-700"
                  onClick={() => setIsOpen(false)}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="block w-full text-center bg-gradient-to-r from-violet-600 to-purple-600 text-white px-5 py-3 rounded-full font-medium"
                  onClick={() => setIsOpen(false)}
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
