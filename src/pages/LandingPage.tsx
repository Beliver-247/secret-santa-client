import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const LandingPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <div className="text-6xl mb-6">🎅🎁</div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            Secret Santa Gift Exchange
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Organize your perfect Secret Santa event with automated matching,
            wishlist management, and complete anonymity.
          </p>

          {user ? (
            <Link to="/dashboard" className="btn-primary text-lg px-8 py-3">
              Go to Dashboard
            </Link>
          ) : (
            <div className="space-x-4">
              <Link to="/register" className="btn-primary text-lg px-8 py-3">
                Get Started
              </Link>
              <Link to="/login" className="btn-outline text-lg px-8 py-3">
                Login
              </Link>
            </div>
          )}
        </div>

        <div className="mt-20 grid md:grid-cols-3 gap-8">
          <div className="card text-center">
            <div className="text-4xl mb-4">🎯</div>
            <h3 className="text-xl font-semibold mb-2">Smart Matching</h3>
            <p className="text-gray-600">
              Automated assignment ensures no one gets themselves and everyone
              gets exactly one person to gift.
            </p>
          </div>

          <div className="card text-center">
            <div className="text-4xl mb-4">📝</div>
            <h3 className="text-xl font-semibold mb-2">Wishlist Management</h3>
            <p className="text-gray-600">
              Create your wishlist before the deadline. Your Secret Santa will
              see it anonymously.
            </p>
          </div>

          <div className="card text-center">
            <div className="text-4xl mb-4">🔒</div>
            <h3 className="text-xl font-semibold mb-2">Complete Privacy</h3>
            <p className="text-gray-600">
              Your identity stays secret. Only admins can see the full matching
              for event management.
            </p>
          </div>
        </div>

        <div className="mt-16 card max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold mb-4 text-center">How It Works</h2>
          <div className="space-y-4">
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold">
                1
              </div>
              <div>
                <h4 className="font-semibold">Sign Up & Join Event</h4>
                <p className="text-gray-600">
                  Create an account and join the active Secret Santa event.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold">
                2
              </div>
              <div>
                <h4 className="font-semibold">Create Your Wishlist</h4>
                <p className="text-gray-600">
                  Add items you'd like to receive before the registration
                  deadline.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold">
                3
              </div>
              <div>
                <h4 className="font-semibold">Get Your Match</h4>
                <p className="text-gray-600">
                  After the deadline, receive your assigned number and your
                  recipient's wishlist.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0 w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center font-bold">
                4
              </div>
              <div>
                <h4 className="font-semibold">Buy & Exchange Gifts</h4>
                <p className="text-gray-600">
                  Purchase a gift within the budget and enjoy the exchange!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
