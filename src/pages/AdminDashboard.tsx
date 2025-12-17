import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { eventService } from '../services/eventService';
import { Event } from '../types';
import { formatDate, formatDateTime, getTimeRemaining, isDeadlinePassed } from '../utils/dateUtils';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminDashboard: React.FC = () => {
  const [event, setEvent] = useState<Event | null>(null);
  const [participants, setParticipants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    budgetLimit: '',
    registrationDeadline: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      try {
        const eventData = await eventService.getCurrentEvent();
        setEvent(eventData);
        
        // Load participants
        const participantsData = await eventService.getParticipants(eventData.id);
        setParticipants(participantsData);
      } catch (err) {
        // No event found
        setEvent(null);
        setShowCreateForm(true);
      }
    } catch (err: any) {
      console.error('Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setCreating(true);
      setError('');
      
      await eventService.createEvent({
        name: formData.name,
        budgetLimit: parseFloat(formData.budgetLimit),
        registrationDeadline: formData.registrationDeadline,
      });
      
      setSuccess('Event created successfully!');
      setShowCreateForm(false);
      await loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create event');
    } finally {
      setCreating(false);
    }
  };

  const handleUpdateStatus = async (status: string) => {
    if (!event) return;
    
    try {
      setError('');
      await eventService.updateEvent(event.id, { status });
      setSuccess(`Event status updated to ${status}`);
      await loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update event');
    }
  };

  const handleTriggerAssignment = async () => {
    if (!event) return;
    
    if (!window.confirm(
      `Are you sure you want to trigger Secret Santa assignment for ${participants.length} participants? This action cannot be easily undone.`
    )) {
      return;
    }

    try {
      setAssigning(true);
      setError('');
      await eventService.triggerAssignment(event.id);
      setSuccess('Assignments completed successfully!');
      await loadData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create assignments');
    } finally {
      setAssigning(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">Manage Secret Santa events and assignments</p>
      </div>

      {success && (
        <Alert type="success" message={success} onClose={() => setSuccess('')} />
      )}
      {error && (
        <Alert type="error" message={error} onClose={() => setError('')} />
      )}

      {showCreateForm || !event ? (
        <div className="card">
          <h2 className="text-2xl font-bold mb-6">Create New Event</h2>
          <form onSubmit={handleCreateEvent} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Event Name
              </label>
              <input
                type="text"
                required
                className="input"
                placeholder="Office Secret Santa 2025"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Budget Limit ($)
              </label>
              <input
                type="number"
                required
                min="1"
                step="0.01"
                className="input"
                placeholder="50"
                value={formData.budgetLimit}
                onChange={(e) =>
                  setFormData({ ...formData, budgetLimit: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Registration Deadline
              </label>
              <input
                type="datetime-local"
                required
                className="input"
                value={formData.registrationDeadline}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    registrationDeadline: e.target.value,
                  })
                }
              />
            </div>

            <div className="flex space-x-4">
              <button
                type="submit"
                disabled={creating}
                className="btn-primary"
              >
                {creating ? 'Creating...' : 'Create Event'}
              </button>
              {event && (
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      ) : (
        <>
          {/* Event Overview */}
          <div className="card mb-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">{event.name}</h2>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  event.status === 'assigned'
                    ? 'bg-green-100 text-green-800'
                    : event.status === 'open'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
              </span>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-6">
              <div>
                <p className="text-sm text-gray-600">Budget Limit</p>
                <p className="text-2xl font-bold text-primary-600">
                  ${event.budgetLimit}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-600">Registration Deadline</p>
                <p className="text-lg font-semibold">
                  {formatDateTime(event.registrationDeadline)}
                </p>
                {!isDeadlinePassed(event.registrationDeadline) && (
                  <p className="text-sm text-primary-600">
                    {getTimeRemaining(event.registrationDeadline)}
                  </p>
                )}
              </div>

              <div>
                <p className="text-sm text-gray-600">Total Participants</p>
                <p className="text-2xl font-bold">{participants.length}</p>
              </div>
            </div>

            <div className="pt-6 border-t flex flex-wrap gap-3">
              {event.status === 'open' && (
                <button
                  onClick={() => handleUpdateStatus('closed')}
                  className="btn-secondary"
                >
                  Close Registration
                </button>
              )}

              {(event.status === 'open' || event.status === 'closed') && (
                <button
                  onClick={handleTriggerAssignment}
                  disabled={assigning || participants.length < 2}
                  className="btn-primary"
                >
                  {assigning ? 'Processing...' : 'Trigger Assignment'}
                </button>
              )}

              {event.status === 'assigned' && (
                <Link to="/admin/assignments" className="btn-primary">
                  View All Assignments
                </Link>
              )}

              <button
                onClick={() => setShowCreateForm(true)}
                className="btn-outline"
              >
                Create New Event
              </button>
            </div>

            {participants.length < 2 && event.status !== 'assigned' && (
              <Alert
                type="warning"
                message="Need at least 2 participants to trigger assignment."
              />
            )}
          </div>

          {/* Participants List */}
          <div className="card">
            <h2 className="text-xl font-bold mb-4">
              Participants ({participants.length})
            </h2>

            {participants.length === 0 ? (
              <p className="text-gray-600 text-center py-8">
                No participants yet. Share the event with your team!
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Wishlist
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Joined
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {participants.map((participant) => (
                      <tr key={participant.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="font-medium text-gray-900">
                            {participant.name}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-600">
                            {participant.email}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {participant.wishlist?.wishText ? (
                            <span className="text-green-600">✓ Added</span>
                          ) : (
                            <span className="text-gray-400">Not added</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {formatDate(participant.registeredAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
