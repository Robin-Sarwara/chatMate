import React from 'react'
import { useNavigate } from 'react-router-dom';

const AuthPage = () => {
    const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-white mb-4">
            ChatMate
          </h1>
          <p className="text-xl text-blue-100 mb-8">
            Your secure chat application
          </p>
          <div className="space-x-4">
            <button
            onClick={() => navigate('/login')}
             className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
              Sign In
            </button>
            <button onClick={() => navigate('/signup')} className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors">
              Sign Up
            </button>
          </div>
        </div>
      </div>
  )
}

export default AuthPage
