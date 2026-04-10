import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ConfirmModal from '../components/ConfirmModal';
import { 
  Users,
  Trash2,
  Eye,
  ArrowLeft,
  AlertCircle,
  Search,
  User,
  Mail,
  Calendar,
  Shield
} from 'lucide-react';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingUser, setDeletingUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [actionError, setActionError] = useState(null);
  
  const { isAuthenticated, user: currentUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchUsers();
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    // Filter users based on search
    if (searchQuery.trim()) {
      const filtered = users.filter(u => 
        u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredUsers(filtered);
    } else {
      setFilteredUsers(users);
    }
  }, [searchQuery, users]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getUsers();
      const usersData = response.data.results || response.data;
      setUsers(Array.isArray(usersData) ? usersData : []);
      setFilteredUsers(Array.isArray(usersData) ? usersData : []);
      setError(null);
    } catch (err) {
      if (err.response?.status === 403) {
        setError('Access denied. Admin privileges required.');
      } else {
        setError('Failed to load users');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    
    try {
      setDeletingUser(userToDelete);
      await adminAPI.deleteUser(userToDelete);
      fetchUsers();
    } catch (err) {
      setActionError('Failed to delete user. Please try again.');
      console.error(err);
    } finally {
      setDeletingUser(null);
      setUserToDelete(null);
    }
  };

  const confirmDeleteUser = (userId) => {
    if (userId === currentUser?.id) {
      setActionError('You cannot delete your own account!');
      return;
    }
    setUserToDelete(userId);
    setShowDeleteModal(true);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading && users.length === 0) {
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
              <Users size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">All Users</h1>
              <p className="text-purple-200">Manage user accounts</p>
            </div>
          </div>
          <div className="text-white text-right">
            <p className="text-3xl font-bold">{users.length}</p>
            <p className="text-purple-200">total users</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <input
            type="text"
            placeholder="Search users by username or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
          />
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        </div>
      </div>

      {/* Users Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUsers.map((user) => (
          <div 
            key={user.id} 
            className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white font-semibold text-lg">
                  {user.username.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800">{user.username}</h3>
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <Mail size={12} />
                    <span className="truncate max-w-[150px]">{user.email}</span>
                  </div>
                </div>
              </div>
              {(user.is_superuser || user.is_staff) && (
                <div className="flex items-center gap-1 px-2 py-1 bg-violet-50 text-violet-600 rounded-lg text-xs font-medium">
                  <Shield size={12} />
                  {user.is_superuser ? 'Admin' : 'Staff'}
                </div>
              )}
            </div>

            <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
              <div className="flex items-center gap-1">
                <Calendar size={14} />
                Joined {formatDate(user.date_joined)}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <Link 
                to={`/user/${user.id}/posts`}
                className="flex items-center gap-2 text-violet-600 hover:text-violet-700 font-medium text-sm"
              >
                <Eye size={16} />
                View Posts
              </Link>
              
              {user.id !== currentUser?.id && (
                <button
                  onClick={() => confirmDeleteUser(user.id)}
                  disabled={deletingUser === user.id}
                  className="flex items-center gap-2 text-red-600 hover:text-red-700 font-medium text-sm disabled:opacity-50"
                >
                  <Trash2 size={16} />
                  Delete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredUsers.length === 0 && (
        <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100">
          <Users className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No users found</h3>
          <p className="text-gray-500">
            {searchQuery ? 'Try a different search term' : 'No users in the system yet'}
          </p>
        </div>
      )}
      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setUserToDelete(null);
        }}
        onConfirm={handleDeleteUser}
        title="Delete User"
        message="Are you sure you want to delete this user? All their posts will also be deleted. This action cannot be undone."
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

export default AdminUsers;
