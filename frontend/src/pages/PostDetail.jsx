import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { postsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ConfirmModal from '../components/ConfirmModal';
import { 
  ArrowLeft, 
  Calendar, 
  Edit2, 
  Trash2,
  User
} from 'lucide-react';

const PostDetail = () => {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    fetchPost();
  }, [id]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      const response = await postsAPI.getById(id);
      setPost(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load post');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await postsAPI.delete(id);
      navigate('/');
    } catch (err) {
      setDeleteError('Failed to delete post. Please try again.');
      console.error(err);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-600"></div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Post not found</h2>
        <p className="text-gray-500 mb-6">The post you're looking for doesn't exist or has been removed.</p>
        <Link to="/" className="text-violet-600 font-medium hover:underline">
          Go back home
        </Link>
      </div>
    );
  }

  const isAuthor = isAuthenticated && user?.id === post.author.id;
  const isEdited = new Date(post.updated_at) > new Date(post.created_at);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Back Button */}
      <Link 
        to="/" 
        className="inline-flex items-center gap-2 text-gray-500 hover:text-violet-600 transition-colors mb-6 group"
      >
        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        Back to Posts
      </Link>

      {/* Post Card */}
      <article className="bg-white rounded-3xl shadow-xl shadow-gray-100 border border-gray-100 overflow-hidden">
        {/* Post Header with Gradient */}
        <div className="bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 px-8 py-10">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">{post.title}</h1>
          
          <div className="flex items-center gap-4 text-purple-100">
            <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white font-semibold text-lg">
              {post.author.username.charAt(0).toUpperCase()}
            </div>
            <div>
              <Link 
                to={`/user/${post.author.id}/posts`} 
                className="font-semibold text-white hover:text-purple-200 transition-colors"
              >
                {post.author.username}
              </Link>
              <p className="text-sm flex items-center gap-2">
                <Calendar size={14} />
                {formatDate(post.created_at)}
                {isEdited && (
                  <span className="text-purple-200 flex items-center gap-1">
                    <Edit2 size={12} />
                    Updated {formatDate(post.updated_at)}
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Post Content */}
        <div className="p-8 md:p-10">
          <div 
            className="prose prose-lg max-w-none text-gray-700 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: post.content.replace(/\n/g, '<br/>') }}
          />
          
          {/* Post Actions */}
          {isAuthor && (
            <div className="border-t border-gray-100 mt-10 pt-8 flex flex-wrap gap-3">
              <Link 
                to={`/post/${post.id}/edit`} 
                className="inline-flex items-center gap-2 bg-violet-50 text-violet-700 px-5 py-2.5 rounded-xl font-medium hover:bg-violet-100 transition-colors"
              >
                <Edit2 size={18} />
                Edit Post
              </Link>
              <button 
                onClick={() => setShowDeleteModal(true)}
                className="inline-flex items-center gap-2 bg-red-50 text-red-600 px-5 py-2.5 rounded-xl font-medium hover:bg-red-100 transition-colors"
              >
                <Trash2 size={18} />
                Delete Post
              </button>
            </div>
          )}
        </div>
      </article>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Delete Post"
        message="Are you sure you want to delete this post? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />

      {/* Error Modal */}
      <ConfirmModal
        isOpen={!!deleteError}
        onClose={() => setDeleteError(null)}
        onConfirm={() => setDeleteError(null)}
        title="Error"
        message={deleteError || ''}
        confirmText="OK"
        cancelText=""
        type="warning"
      />
    </div>
  );
};

export default PostDetail;
