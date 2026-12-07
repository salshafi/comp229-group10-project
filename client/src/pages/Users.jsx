
import { useEffect, useState } from 'react';
import { Users, Trash2, RefreshCw } from 'lucide-react';
import { apiRequest } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function UsersPage() {
  const { user } = useAuth();

  const currentUserId = user?.id || user?._id;

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  async function loadUsers() {
    setLoading(true);
    setError('');

    try {
      const data = await apiRequest('/users');
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user?.role === 'admin') {
      loadUsers();
    } else {
      setLoading(false);
    }
  }, [user?.role]);

  async function handleDelete(targetUser) {
    if (String(targetUser.id) === String(currentUserId)) {
      setError('You cannot delete your own administrator account here.');
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${targetUser.name}?`
    );

    if (!confirmed) return;

    setError('');
    setDeletingId(targetUser.id);

    try {
      await apiRequest(`/users/${targetUser.id}`, {
        method: 'DELETE'
      });

      setUsers(previous =>
        previous.filter(item => item.id !== targetUser.id)
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  }

  if (user?.role !== 'admin') {
    return (
      <div className="management-card">
        <h2>Access denied</h2>
        <p className="muted">
          Only administrators can manage users.
        </p>
      </div>
    );
  }

  return (
    <div className="management-page">
      <div className="page-title-row">
        <div>
          <span className="eyebrow">ADMINISTRATION</span>
          <h1>User Management</h1>
          <p className="muted">
            View and manage registered FindIt accounts.
          </p>
        </div>

        <button className="btn secondary" onClick={loadUsers} disabled={loading}>
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      <div className="user-summary">
        <div className="user-summary-icon">
          <Users size={22} />
        </div>
        <div>
          <strong>{users.length}</strong>
          <span>Registered users</span>
        </div>
      </div>

      {error && <div className="alert error">{error}</div>}

      <section className="management-card">
        <div className="section-heading">
          <div>
            <h2>All Users</h2>
            <p className="muted">Registered FindIt accounts</p>
          </div>
        </div>

        {loading ? (
          <div className="loading-screen">Loading users...</div>
        ) : users.length === 0 ? (
          <div className="empty-state">
            <Users size={35} />
            <h3>No users found</h3>
            <p>There are currently no registered users.</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="management-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {users.map(item => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.name}</strong>
                      {String(item.id) === String(currentUserId) && (
                        <small className="you-label">You</small>
                      )}
                    </td>

                    <td>{item.email}</td>

                    <td>
                      <span className={`role-label ${item.role}`}>
                        {item.role}
                      </span>
                    </td>

                    <td>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString()
                        : '—'}
                    </td>

                    <td>
                      {String(item.id) === String(currentUserId) ? (
                        <span className="muted">Current account</span>
                      ) : (
                        <button
                          className="btn danger"
                          onClick={() => handleDelete(item)}
                          disabled={deletingId === item.id}
                        >
                          <Trash2 size={14} />
                          {deletingId === item.id ? 'Deleting...' : 'Delete'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
