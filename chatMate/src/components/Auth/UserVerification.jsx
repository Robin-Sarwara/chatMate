import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const UserVerification = () => {
  const [otp, setOtp] = useState('');

  const navigate = useNavigate();
  const location = useLocation();
  // Assume email is passed via location state from login page
  const email = location.state?.email || '';

  const { userVerification, resendOtp, loading, authState } = useAuth();

  const handleResend = async () => {
    await resendOtp(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await userVerification(email, otp);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-100 to-purple-200 px-4">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
        <h2 className="text-2xl font-bold text-center text-blue-700 mb-2">{authState === 'login' ? 'Verify Login' : 'Verify Signup'}</h2>
        <p className="text-center text-gray-500 mb-6">Enter the 6-digit code sent to <span className="font-semibold">{email}</span></p>
        <form onSubmit={handleSubmit} className="space-y-6">
          <input
            type="text"
            maxLength={6}
            pattern="[0-9]{6}"
            inputMode="numeric"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-lg focus:outline-none focus:ring-2 focus:ring-blue-400 tracking-widest text-center"
            placeholder="Enter OTP"
            value={otp}
            onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
            autoFocus
            required
          />
          <button
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition duration-200 disabled:opacity-60"
            disabled={loading}
          >
            {loading ? 'Verifying...' : 'Verify & Login'}
          </button>
        </form>
        <div className="mt-6 text-center text-gray-400 text-xs">
          Didn&apos;t get the code? <span onClick={handleResend} className="text-blue-600 cursor-pointer hover:underline">Resend</span>
        </div>
      </div>
    </div>
  );
};

export default UserVerification;
