import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { postsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { 
  ArrowLeft, 
  User, 
  FileText,
  Calendar,
  Edit3,
  ArrowRight
} from 'lucide-react';

const UserPosts = () => {
  const [posts, setPosts] = useState([]);
  const [author, setAuthor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const { userId } = useParams();
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    fetchUserPosts();
  }, [userId]);

  const fetchUserPosts = async () => {
    try {
      setLoading(true);
      const response = await postsAPI.getByUser(userId);
      // Handle paginated response (results) or direct array
      const postsData = response.data.results || response.data;
      setPosts(Array.isArray(postsData) ? postsData : []);
      if (Array.isArray(postsData) && postsData.length > 0) {
        setAuthor(postsData[0].author);
      }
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

  const isOwnProfile = isAuthenticated && user?.id === parseInt(userId);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-violet-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      {/* Back Button */}
      <Link 
        to="/" 
        className="inline-flex items-center gap-2 text-gray-500 hover:text-violet-600 transition-colors mb-6 group"
      >
        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        Back to Home
      </Link>

      {/* Profile Header */}
      <div className="bg-white rounded-3xl shadow-xl shadow-gray-100 border border-gray-100 overflow-hidden mb-8">
        <div className="bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700 px-8 py-10">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-white shadow-lg">
              <User size={40} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">
                {isOwnProfile ? 'My Posts' : `${author?.username || 'User'}'s Posts`}
              </h1>
              <p className="text-purple-200 mt-1 flex items-center gap-2">
                <FileText size={16} />
                {posts.length} {posts.length === 1 ? 'post' : 'posts'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {error ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
          <p className="text-red-600">{error}</p>
          <button 
            onClick={() => fetchUserPosts()} 
            className="mt-4 text-violet-600 font-medium hover:underline"
          >
            Try Again
          </button>
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="text-gray-400" size={40} />
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No posts yet</h3>
          <p className="text-gray-500 mb-6">
            {isOwnProfile 
              ? "You haven't created any posts yet. Start writing your first story!"
              : "This user hasn't published any posts yet."
            }
          </p>
          {isOwnProfile && (
            <Link 
              to="/post/new" 
              className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-600 to-purple-600 text-white px-6 py-3 rounded-full font-medium hover:shadow-lg"
            >
              <Edit3 size={18} />
              Create Your First Post
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-6">
          {posts.map((post) => (
            <article 
              key={post.id} 
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg hover:shadow-gray-200/50 transition-all hover:-translate-y-1 group"
            >
              <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                    {post.author.username.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <span className="font-medium text-gray-800">{post.author.username}</span>
                    <p className="text-sm text-gray-500 flex items-center gap-2">
                      <Calendar size={14} />
                      {formatDate(post.created_at)}
                      {post.is_edited && (
                        <span className="text-violet-600 text-xs bg-violet-50 px-2 py-0.5 rounded-full">
                          edited
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <h3 className="text-xl font-bold text-gray-800 mb-3 group-hover:text-violet-600 transition-colors">
                  <Link to={`/post/${post.id}`}>
                    {post.title}
                  </Link>
                </h3>

                <p className="text-gray-600 leading-relaxed mb-4 line-clamp-3">
                  {post.excerpt}
                </p>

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
      )}
    </div>
  );
};

export default UserPosts;
