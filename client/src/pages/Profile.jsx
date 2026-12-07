
import { useEffect, useState } from 'react';
import { UserRound, Mail, Save } from 'lucide-react';
import { apiRequest } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function Profile() {
  const { user, updateUser } = useAuth();

  const userId = user?.id || user?._id;

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      if (!userId) {
        setError('Unable to identify the logged-in user.');
        setLoading(false);
        return;
      }

      try {
        const data = await apiRequest(`/users/${userId}`);

        if (active) {
          setName(data.user.name);
          setEmail(data.user.email);
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, [userId]);

  async function handleSubmit(event) {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!name.trim() || !email.trim()) {
      setError('Name and email are required.');
      return;
    }

    setSaving(true);

    try {
      const data = await apiRequest(`/users/${userId}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim()
        })
      });

      updateUser(data.user);
      setName(data.user.name);
      setEmail(data.user.email);
      setSuccess('Your profile has been updated successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="loading-screen">Loading profile...</div>;
  }

  return (
    <div className="management-page">
      <div className="page-title-row">
        <div>
          <span className="eyebrow">ACCOUNT SETTINGS</span>
          <h1>My Profile</h1>
          <p className="muted">
            View and manage your FindIt account information.
          </p>
        </div>
      </div>

      <section className="management-card profile-card">
        <div className="profile-heading">
          <div className="profile-large-avatar">
            {name?.[0]?.toUpperCase() || 'U'}
          </div>

          <div>
            <h2>{user?.name}</h2>
            <p className="muted">
              {user?.role === 'admin' ? 'Administrator' : 'Student account'}
            </p>
          </div>
        </div>

        {error && <div className="alert error">{error}</div>}
        {success && <div className="alert success">{success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="profile-form">
            <label>
              Full name
              <span className="input-icon">
                <UserRound size={17} />
                <input
                  type="text"
                  value={name}
                  onChange={event => setName(event.target.value)}
                  maxLength={80}
                  required
                />
              </span>
            </label>

            <label>
              Email address
              <span className="input-icon">
                <Mail size={17} />
                <input
                  type="email"
                  value={email}
                  onChange={event => setEmail(event.target.value)}
                  required
                />
              </span>
            </label>

            <label>
              Account role
              <input
                type="text"
                value={user?.role === 'admin' ? 'Administrator' : 'Student'}
                disabled
              />
            </label>
          </div>

          <div className="profile-actions">
            <button className="btn primary" type="submit" disabled={saving}>
              <Save size={16} />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
