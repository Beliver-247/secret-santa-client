import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventService } from '../services/eventService';
import { Assignment } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import Alert from '../components/Alert';

const MyAssignmentPage: React.FC = () => {
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [eventId, setEventId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadAssignment();
  }, []);

  const loadAssignment = async () => {
    try {
      setLoading(true);
      
      // First get the current event
      const event = await eventService.getCurrentEvent();
      setEventId(event.id);

      if (event.status !== 'assigned') {
        setError('Assignments have not been completed yet. Please check back later!');
        return;
      }

      // Get user's assignment
      const assignmentData = await eventService.getMyAssignment(event.id);
      setAssignment(assignmentData);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          'Failed to load assignment. Make sure you joined the event.'
      );
    } finally {
      setLoading(false);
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Alert type="warning" message={error} />
        <button
          onClick={() => navigate('/dashboard')}
          className="mt-4 btn-secondary"
        >
          ← Back to Dashboard
        </button>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="card text-center">
          <div className="text-6xl mb-4">⏳</div>
          <h2 className="text-2xl font-bold mb-2">Assignment Pending</h2>
          <p className="text-gray-600">
            You'll get your Secret Santa match after the registration deadline.
          </p>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-6 btn-secondary"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <button
        onClick={() => navigate('/dashboard')}
        className="mb-6 text-primary-600 hover:text-primary-700 flex items-center"
      >
        ← Back to Dashboard
      </button>

      <div className="card">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🎁</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Your Secret Santa Assignment
          </h1>
          <p className="text-gray-600">
            Here's who you're buying a gift for!
          </p>
        </div>

        <div className="bg-gradient-to-r from-primary-50 to-red-50 rounded-xl p-8 mb-6">
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-2">You are buying for:</p>
            <div className="text-6xl font-bold text-primary-600 mb-2">
              #{assignment.receiverNumber}
            </div>
            <p className="text-sm text-gray-600">
              (Their identity is kept secret!)
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-bold mb-4">Their Wishlist</h2>
            
            {assignment.receiverWishlist.wishText ? (
              <div className="bg-gray-50 rounded-lg p-6">
                <p className="text-gray-800 whitespace-pre-wrap mb-4">
                  {assignment.receiverWishlist.wishText}
                </p>
                
                {assignment.receiverWishlist.link && (
                  <div className="pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-600 mb-2">
                      Wishlist Link:
                    </p>
                    <a
                      href={assignment.receiverWishlist.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary-600 hover:text-primary-700 hover:underline break-all"
                    >
                      {assignment.receiverWishlist.link}
                    </a>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-gray-50 rounded-lg p-6 text-center">
                <p className="text-gray-600">
                  This person hasn't added a wishlist yet. Use your best judgment! 🎁
                </p>
              </div>
            )}
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="font-semibold text-blue-900 mb-2">
              Important Reminders:
            </h3>
            <ul className="space-y-2 text-sm text-blue-800">
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Keep your identity secret - don't reveal who you are!</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Stay within the budget limit set by the organizer</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Use the wishlist as a guide, but feel free to be creative</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Make sure your gift arrives on time for the exchange</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyAssignmentPage;
