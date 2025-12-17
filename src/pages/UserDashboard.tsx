import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { eventService } from '../services/eventService';
import { userService } from '../services/userService';
import { Event, Wishlist } from '../types';
import { formatDate, getTimeRemaining, isDeadlinePassed } from '../utils/dateUtils';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';
import { Link } from 'react-router-dom';

const UserDashboard: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [event, setEvent] = useState<Event | null>(null);
  const [wishlist, setWishlist] = useState<Wishlist>({
    wishText: '',
    link: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [joining, setJoining] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [hasJoined, setHasJoined] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Try to get current event
      try {
        const eventData = await eventService.getCurrentEvent();
        setEvent(eventData);
      } catch (err) {
        // No event found
        setEvent(null);
      }

      // Get user profile
      await refreshUser();
      
      if (user?.wishlist) {
        setWishlist(user.wishlist);
      }

      if (user?.eventId) {
        setHasJoined(true);
      }
    } catch (err: any) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinEvent = async () => {
    try {
      setJoining(true);
      setError('');
      await eventService.joinEvent();
      setSuccess('Successfully joined the event!');
      setHasJoined(true);
      await refreshUser();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to join event');
    } finally {
      setJoining(false);
    }
  };

  const handleUpdateWishlist = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError('');
      await userService.updateProfile({ wishlist });
      setSuccess('Wishlist updated successfully!');
      await refreshUser();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update wishlist');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="card text-center">
          <div className="text-6xl mb-4">🎅</div>
          <h2 className="text-2xl font-bold mb-2">No Active Event</h2>
          <p className="text-gray-600">
            There is currently no active Secret Santa event. Please check back later!
          </p>
        </div>
      </div>
    );
  }

  const deadlinePassed = isDeadlinePassed(event.registrationDeadline);
  const isAssigned = event.status === 'assigned';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome, {user?.name}! 👋
        </h1>
        <p className="text-gray-600 mt-2">Manage your Secret Santa participation</p>
      </div>

      {success && (
        <Alert
          type="success"
          message={success}
          onClose={() => setSuccess('')}
        />
      )}
      {error && (
        <Alert type="error" message={error} onClose={() => setError('')} />
      )}

      {/* Event Info */}
      <div className="card mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">{event.name}</h2>
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${
              isAssigned
                ? 'bg-green-100 text-green-800'
                : deadlinePassed
                ? 'bg-yellow-100 text-yellow-800'
                : 'bg-blue-100 text-blue-800'
            }`}
          >
            {isAssigned
              ? 'Assignments Complete'
              : deadlinePassed
              ? 'Registration Closed'
              : 'Registration Open'}
          </span>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div>
            <p className="text-sm text-gray-600">Budget Limit</p>
            <p className="text-2xl font-bold text-primary-600">
              ${event.budgetLimit}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-600">Registration Deadline</p>
            <p className="text-lg font-semibold">{formatDate(event.registrationDeadline)}</p>
            {!deadlinePassed && (
              <p className="text-sm text-primary-600">
                {getTimeRemaining(event.registrationDeadline)}
              </p>
            )}
          </div>

          <div>
            <p className="text-sm text-gray-600">Participants</p>
            <p className="text-2xl font-bold">{event.participantCount || 0}</p>
          </div>
        </div>

        {!hasJoined && !deadlinePassed && (
          <div className="mt-6 pt-6 border-t">
            <button
              onClick={handleJoinEvent}
              disabled={joining}
              className="btn-primary"
            >
              {joining ? 'Joining...' : 'Join This Event'}
            </button>
          </div>
        )}
      </div>

      {hasJoined && (
        <>
          {/* Wishlist Form */}
          <div className="card mb-6">
            <h2 className="text-xl font-bold mb-4">Your Wishlist</h2>
            
            {isAssigned ? (
              <Alert
                type="info"
                message="Wishlist editing is locked after assignments are completed."
              />
            ) : deadlinePassed ? (
              <Alert
                type="warning"
                message="Registration deadline has passed. You can no longer edit your wishlist."
              />
            ) : (
              <form onSubmit={handleUpdateWishlist} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    What would you like to receive?
                  </label>
                  <textarea
                    className="input"
                    rows={4}
                    placeholder="Describe your gift preferences, interests, hobbies, etc."
                    value={wishlist.wishText}
                    onChange={(e) =>
                      setWishlist({ ...wishlist, wishText: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Link (optional)
                  </label>
                  <input
                    type="url"
                    className="input"
                    placeholder="https://example.com/wishlist"
                    value={wishlist.link}
                    onChange={(e) =>
                      setWishlist({ ...wishlist, link: e.target.value })
                    }
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Add a link to your Amazon wishlist or any other resource
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="btn-primary"
                >
                  {saving ? 'Saving...' : 'Save Wishlist'}
                </button>
              </form>
            )}

            {wishlist.wishText && (
              <div className="mt-6 pt-6 border-t">
                <h3 className="font-semibold mb-2">Current Wishlist:</h3>
                <p className="text-gray-700 whitespace-pre-wrap">
                  {wishlist.wishText}
                </p>
                {wishlist.link && (
                  <a
                    href={wishlist.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 hover:underline mt-2 inline-block"
                  >
                    View Wishlist Link →
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Assignment Link */}
          {isAssigned && (
            <div className="card bg-gradient-to-r from-primary-50 to-red-50">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold mb-2">
                    🎁 Your Secret Santa Assignment
                  </h2>
                  <p className="text-gray-700">
                    Your match is ready! Click to see who you're buying for.
                  </p>
                </div>
                <Link to="/assignment" className="btn-primary">
                  View Assignment
                </Link>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default UserDashboard;
