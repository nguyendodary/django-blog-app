import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminAPI, postsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ConfirmModal from '../components/ConfirmModal';
import { 
  FileText,
  Trash2,
  Eye,
  ArrowLeft,
  AlertCircle,
  Search,
  ChevronLeft,
  ChevronRight,
  User
} from 'lucide-react';

const AdminPosts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingPost, setDeletingPost] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [postToDelete, setPostToDelete] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [pagination, setPagination] = useState({
    count: 0,
    next: null,
    previous: null,
    currentPage: 1,
  });
  
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchPosts();
  }, [isAuthenticated, navigate]);

  const fetchPosts = async (page = 1, search = '') => {
    try {
      setLoading(true);
      const response = await postsAPI.getAll(page, search);
      const data = response.data;
      
      setPosts(data.results || data);
      setPagination({
        count: data.count || 0,
        next: data.next,
        previous: data.previous,
        currentPage: page,
      });
      setError(null);
    } catch (err) {
      if (err.response?.status === 403) {
        setError('Access denied. Admin privileges required.');
      } else {
        setError('Failed to load posts');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchPosts(1, searchQuery);
  };

  const handleDeletePost = async () => {
    if (!postToDelete) return;
    
    try {
      setDeletingPost(postToDelete);
      await adminAPI.deletePost(postToDelete);
      fetchPosts(pagination.currentPage, searchQuery);
    } catch (err) {
      setActionError('Failed to delete post. Please try again.');
      console.error(err);
    } finally {
      setDeletingPost(null);
      setPostToDelete(null);
    }
  };

  const confirmDeletePost = (postId) => {
    setPostToDelete(postId);
    setShowDeleteModal(true);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading && posts.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8">
          <AlertCircle className="mx-auto text-red-500 mb-4" size={48} />
          <h2 className="text-2xl font-bold text-red-700 mb-2">Access Denied</h2>
          <p className="text-red-600 mb-6">{error}</p>
          <Link 
            to="/admin/dashboard" 
            className="inline-flex items-center gap-2 text-violet-600 font-medium hover:underline"
          >
            <ArrowLeft size={20} />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Back Button */}
      <Link 
        to="/admin/dashboard" 
        className="inline-flex items-center gap-2 text-gray-500 hover:text-violet-600 transition-colors mb-6 group"
      >
        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        Back to Dashboard
      </Link>

      {/* Header */}
      <div className="bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 rounded-3xl shadow-xl p-8 mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-white">
              <FileText size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">All Posts</h1>
              <p className="text-purple-200">Manage all blog posts</p>
            </div>
          </div>
          <div className="text-white text-right">
            <p className="text-3xl font-bold">{pagination.count}</p>
            <p className="text-purple-200">total posts</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="mb-6">
        <div className="relative max-w-md">
          <input
            type="text"
            placeholder="Search posts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
          />
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-violet-600 text-white px-4 py-1.5 rounded-lg text-sm font-medium hover:bg-violet-700 transition-colors"
          >
            Search
          </button>
        </div>
      </form>

      {/* Posts Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left py-4 px-6 font-semibold text-gray-700">Post</th>
                <th className="text-left py-4 px-6 font-semibold text-gray-700">Author</th>
                <th className="text-left py-4 px-6 font-semibold text-gray-700">Created</th>
                <th className="text-center py-4 px-6 font-semibold text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-6">
                    <div>
                      <h3 className="font-medium text-gray-800 line-clamp-1">{post.title}</h3>
                      <p className="text-sm text-gray-500 line-clamp-1 mt-1">{post.excerpt}</p>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-sm font-semibold">
                        {post.author.username.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm text-gray-700">{post.author.username}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm text-gray-500">{formatDate(post.created_at)}</span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center justify-center gap-2">
                      <Link 
                        to={`/post/${post.id}`}
                        className="p-2 text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                        title="View Post"
                      >
                        <Eye size={18} />
                      </Link>
                      <Link 
                        to={`/post/${post.id}/edit`}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit Post"
                      >
                        <FileText size={18} />
                      </Link>
                      <button
                        onClick={() => confirmDeletePost(post.id)}
                        disabled={deletingPost === post.id}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                        title="Delete Post"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {posts.length === 0 && (
          <div className="p-8 text-center text-gray-500">
            No posts found
          </div>
        )}

        {/* Pagination */}
        {(pagination.next || pagination.previous) && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100">
            <button
              onClick={() => fetchPosts(pagination.currentPage - 1, searchQuery)}
              disabled={!pagination.previous}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-violet-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={18} />
              Previous
            </button>
            <span className="text-gray-600">
              Page {pagination.currentPage}
            </span>
            <button
              onClick={() => fetchPosts(pagination.currentPage + 1, searchQuery)}
              disabled={!pagination.next}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-violet-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setPostToDelete(null);
        }}
        onConfirm={handleDeletePost}
        title="Delete Post"
        message="Are you sure you want to delete this post? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />

      {/* Error Modal */}
      <ConfirmModal
        isOpen={!!actionError}
        onClose={() => setActionError(null)}
        onConfirm={() => setActionError(null)}
        title="Error"
        message={actionError || ''}
        confirmText="OK"
        cancelText=""
        type="warning"
      />
    </div>
  );
};

export default AdminPosts;
