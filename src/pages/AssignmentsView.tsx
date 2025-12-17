import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventService } from '../services/eventService';
import { FullAssignment } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import Alert from '../components/Alert';

const AssignmentsView: React.FC = () => {
  const [assignments, setAssignments] = useState<FullAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [eventId, setEventId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadAssignments();
  }, []);

  const loadAssignments = async () => {
    try {
      setLoading(true);
      
      // Get current event
      const event = await eventService.getCurrentEvent();
      setEventId(event.id);

      if (event.status !== 'assigned') {
        setError('Assignments have not been completed yet.');
        return;
      }

      // Load assignments
      const assignmentsData = await eventService.getAllAssignments(event.id);
      setAssignments(assignmentsData);
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Failed to load assignments'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (eventId) {
      eventService.exportAssignments(eventId);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Alert type="error" message={error} />
        <button
          onClick={() => navigate('/admin')}
          className="mt-4 btn-secondary"
        >
          ← Back to Admin Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <button
            onClick={() => navigate('/admin')}
            className="mb-4 text-primary-600 hover:text-primary-700 flex items-center"
          >
            ← Back to Admin Dashboard
          </button>
          <h1 className="text-3xl font-bold text-gray-900">
            Secret Santa Assignments
          </h1>
          <p className="text-gray-600 mt-2">
            Complete mapping of all participants
          </p>
        </div>
        <button onClick={handleExport} className="btn-primary">
          📥 Export CSV
        </button>
      </div>

      <div className="card">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Santa (Giver)
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  →
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Number
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Receiver
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Receiver's Wishlist
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {assignments.map((assignment, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="font-medium text-gray-900">
                        {assignment.santa.name}
                      </div>
                      <div className="text-sm text-gray-600">
                        {assignment.santa.email}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center text-2xl">
                    🎁
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-2xl font-bold text-primary-600">
                      #{assignment.receiverNumber}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <div className="font-medium text-gray-900">
                        {assignment.receiver.name}
                      </div>
                      <div className="text-sm text-gray-600">
                        {assignment.receiver.email}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 max-w-md">
                    {assignment.receiver.wishlist?.wishText ? (
                      <div>
                        <p className="text-sm text-gray-700 line-clamp-3">
                          {assignment.receiver.wishlist.wishText}
                        </p>
                        {assignment.receiver.wishlist.link && (
                          <a
                            href={assignment.receiver.wishlist.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary-600 hover:underline mt-1 inline-block"
                          >
                            View link →
                          </a>
                        )}
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">
                        No wishlist added
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {assignments.length === 0 && (
          <div className="text-center py-12 text-gray-600">
            No assignments found
          </div>
        )}
      </div>

      <div className="mt-6 card bg-yellow-50 border border-yellow-200">
        <h3 className="font-semibold text-yellow-900 mb-2">
          ⚠️ Confidential Information
        </h3>
        <p className="text-sm text-yellow-800">
          This page contains the complete Secret Santa mapping. Keep this
          information confidential to maintain the surprise for all participants.
        </p>
      </div>
    </div>
  );
};

export default AssignmentsView;
