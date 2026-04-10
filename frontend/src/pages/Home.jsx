import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { postsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  Plus, 
  ArrowRight, 
  UserPlus, 
  LogIn, 
  Home as HomeIcon,
  Info,
  HelpCircle,
  BarChart3
} from 'lucide-react';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();
  
  // Get search query from URL
  const searchParams = new URLSearchParams(location.search);
  const searchQuery = searchParams.get('q') || '';

  useEffect(() => {
    fetchPosts();
  }, [location.search]);

  const fetchPosts = async (page = 1) => {
    try {
      setLoading(true);
      const response = await postsAPI.getAll(page, searchQuery);
      setPosts(response.data.results || response.data);
      setPagination({
        count: response.data.count,
        next: response.data.next,
        previous: response.data.previous,
        currentPage: page,
      });
      setError(null);
    } catch (err) {
      setError('Failed to load posts');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);
    
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)} days ago`;
    
    return date.toLocaleDateString();
  };

  if (loading && posts.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-600"></div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 text-white py-16 mb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Welcome to Modern Blog
            </h1>
            <p className="text-lg md:text-xl text-purple-100 max-w-2xl mx-auto mb-8">
              Share your stories, ideas, and insights with a beautiful, modern platform built for writers.
            </p>
            {!isAuthenticated && (
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link 
                  to="/register" 
                  className="inline-flex items-center justify-center gap-2 bg-white text-violet-600 px-8 py-3 rounded-full font-semibold hover:bg-gray-100 transition-all hover:shadow-lg"
                >
                  Get Started Free
                  <ArrowRight size={20} />
                </Link>
                <Link 
                  to="/login" 
                  className="inline-flex items-center justify-center gap-2 border-2 border-white text-white px-8 py-3 rounded-full font-semibold hover:bg-white hover:text-violet-600 transition-all"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        {/* Search Results Banner */}
        {searchQuery && (
          <div className="mb-8 p-4 bg-violet-50 rounded-xl border border-violet-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Info className="text-violet-600" size={24} />
              <div>
                <p className="font-medium text-gray-800">Search results for</p>
                <p className="text-violet-600 font-semibold">"{searchQuery}"</p>
              </div>
            </div>
            <Link to="/" className="text-sm text-gray-500 hover:text-violet-600 flex items-center gap-1">
              Clear search
            </Link>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Posts Column */}
          <div className="lg:w-2/3">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                <span className="w-1 h-8 bg-gradient-to-b from-violet-500 to-purple-600 rounded-full"></span>
                Latest Posts
              </h2>
              {isAuthenticated && (
                <Link 
                  to="/post/new" 
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white px-5 py-2.5 rounded-full font-medium hover:shadow-lg hover:shadow-violet-500/30 transition-all hover:-translate-y-0.5"
                >
                  <Plus size={18} />
                  New Post
                </Link>
              )}
            </div>

            {error ? (
              <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
                <p className="text-red-600">{error}</p>
                <button 
                  onClick={() => fetchPosts()} 
                  className="mt-4 text-violet-600 font-medium hover:underline"
                >
                  Try Again
                </button>
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <HomeIcon className="text-gray-400" size={40} />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">No posts yet</h3>
                <p className="text-gray-500 mb-6 max-w-md mx-auto">
                  {searchQuery 
                    ? "No posts found matching your search. Try different keywords."
                    : "Be the first to share your thoughts! Create a post and start the conversation."
                  }
                </p>
                {isAuthenticated && !searchQuery && (
                  <Link 
                    to="/post/new" 
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white px-6 py-3 rounded-full font-medium hover:shadow-lg"
                  >
                    <Plus size={18} />
                    Create Your First Post
                  </Link>
                )}
              </div>
            ) : (
              <>
                {/* Posts Grid */}
                <div className="space-y-6">
                  {posts.map((post) => (
                    <article 
                      key={post.id} 
                      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg hover:shadow-gray-200/50 transition-all hover:-translate-y-1 group"
                    >
                      <div className="p-6">
                        {/* Author & Date */}
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                            {post.author.username.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <Link 
                              to={`/user/${post.author.id}/posts`} 
                              className="font-medium text-gray-800 hover:text-violet-600 transition-colors"
                            >
                              {post.author.username}
                            </Link>
                            <p className="text-sm text-gray-500 flex items-center gap-2">
                              {formatDate(post.created_at)}
                              {post.is_edited && (
                                <span className="text-violet-600 text-xs bg-violet-50 px-2 py-0.5 rounded-full">
                                  edited
                                </span>
                              )}
                            </p>
                          </div>
                        </div>

                        {/* Title */}
                        <h3 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-violet-600 transition-colors">
                          <Link to={`/post/${post.id}`}>
                            {post.title}
                          </Link>
                        </h3>

                        {/* Content Preview */}
                        <p className="text-gray-600 leading-relaxed mb-4 line-clamp-3">
                          {post.excerpt}
                        </p>

                        {/* Read More Button */}
                        <Link 
                          to={`/post/${post.id}`} 
                          className="inline-flex items-center gap-2 text-violet-600 font-medium hover:text-violet-700 transition-colors group/link"
                        >
                          Read More
                          <ArrowRight size={16} className="group-hover/link:translate-x-1 transition-transform" />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>

                {/* Pagination */}
                {pagination && (pagination.next || pagination.previous) && (
                  <div className="mt-10 flex items-center justify-center gap-2">
                    {pagination.previous && (
                      <button 
                        onClick={() => fetchPosts(pagination.currentPage - 1)}
                        className="px-4 py-2 bg-white border border-gray-200 rounded-full text-gray-600 hover:border-violet-500 hover:text-violet-600 transition-all"
                      >
                        Previous
                      </button>
                    )}
                    <span className="px-4 py-2 text-gray-600">
                      Page {pagination.currentPage}
                    </span>
                    {pagination.next && (
                      <button 
                        onClick={() => fetchPosts(pagination.currentPage + 1)}
                        className="px-4 py-2 bg-white border border-gray-200 rounded-full text-gray-600 hover:border-violet-500 hover:text-violet-600 transition-all"
                      >
                        Next
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:w-1/3 space-y-6">
            {/* About Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <HelpCircle className="text-violet-600" size={20} />
                About Modern Blog
              </h3>
              <p className="text-gray-600 leading-relaxed mb-4">
                A beautiful, modern blogging platform built with Django and React. Share your stories with style.
              </p>
              {!isAuthenticated && (
                <div className="space-y-3">
                  <Link 
                    to="/register" 
                    className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-violet-600 to-purple-600 text-white py-3 rounded-xl font-medium hover:shadow-lg transition-all"
                  >
                    <UserPlus size={18} />
                    Get Started
                  </Link>
                  <Link 
                    to="/login" 
                    className="flex items-center justify-center gap-2 w-full border-2 border-gray-200 text-gray-700 py-3 rounded-xl font-medium hover:border-violet-500 hover:text-violet-600 transition-all"
                  >
                    <LogIn size={18} />
                    Sign In
                  </Link>
                </div>
              )}
            </div>

            {/* Quick Links */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <HomeIcon className="text-violet-600" size={20} />
                Quick Links
              </h3>
              <ul className="space-y-3">
                <li>
                  <Link to="/" className="flex items-center gap-3 text-gray-600 hover:text-violet-600 transition-colors py-1">
                    <HomeIcon size={18} />
                    Home
                  </Link>
                </li>
                {isAuthenticated && (
                  <>
                    <li>
                      <Link to="/post/new" className="flex items-center gap-3 text-gray-600 hover:text-violet-600 transition-colors py-1">
                        <Plus size={18} />
                        New Post
                      </Link>
                    </li>
                    <li>
                      <Link to={`/user/${user.id}/posts`} className="flex items-center gap-3 text-gray-600 hover:text-violet-600 transition-colors py-1">
                        <HomeIcon size={18} />
                        My Posts
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </div>

            {/* Stats Card */}
            <div className="bg-gradient-to-br from-violet-600 to-purple-700 rounded-2xl shadow-lg p-6 text-white">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <BarChart3 size={20} />
                Platform Stats
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <p className="text-3xl font-bold">{posts.length}</p>
                  <p className="text-purple-200 text-sm">Posts</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold">{posts.length}</p>
                  <p className="text-purple-200 text-sm">Stories</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
