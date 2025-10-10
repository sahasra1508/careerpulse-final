import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <div className="mx-auto h-24 w-24 bg-primary-600 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-3xl">404</span>
          </div>
        </div>
        
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Page Not Found</h1>
        <p className="text-lg text-gray-600 mb-8">
          Sorry, we couldn't find the page you're looking for.
        </p>
        
        <div className="space-y-4">
          <Link
            to="/dashboard"
            className="btn-primary inline-block"
          >
            Go to Dashboard
          </Link>
          <div className="text-sm text-gray-500">
            or go back to{' '}
            <Link to="/" className="text-primary-600 hover:text-primary-500">
              home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
