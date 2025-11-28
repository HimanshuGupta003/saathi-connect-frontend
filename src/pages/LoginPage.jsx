import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { loginAdmin } from '../services/authService';
import loginImage from '../assets/login_div.png';
import '../styles/animated-bg.css';

// A new component for the decorative side panel
const DecorativePanel = () => {
  return (
    // This div will display your image as a background
    <div className="hidden lg:block lg:w-1/2 xl:w-5/12">
      <img src={loginImage} alt="Decorative panel" className="w-full h-full object-cover" />
    </div>
  );
};

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuthStore();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { accessToken, user } = await loginAdmin(email, password);
      login(user, accessToken);

      switch (user.role) {
        case 'super-admin':
            navigate('/super-admin/dashboard');
            break;
        case 'admin':
          navigate('/admin/dashboard');
          break;
        case 'subhead':
          navigate('/subhead/dashboard');
          break;
        case 'worker':
          navigate('/worker/dashboard');
          break;
        default:
          navigate('/login');
      }
    } catch (err) {
      setError(err.data?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Fullscreen animated background (more vivid) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-pan animate-gradient-pan"></div>

        <div className="orb orb-1"></div>
        <div className="orb orb-2"></div>
        <div className="orb orb-3"></div>

        <div className="absolute inset-0 grid-lines animate-grid-pan"></div>
        <div className="absolute inset-0 grain"></div>
      </div>

      {/* Card area */}
      <div className="relative z-10 min-h-screen flex items-center justify-center py-8 px-4">
        <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden border flex flex-col md:flex-row">
          {/* Left decorative image */}
          <div className="hidden md:block md:w-1/2">
            <img
              src={loginImage}
              alt="Decorative"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Right form panel */}
          <div className="w-full md:w-1/2 p-8 sm:p-12 relative flex flex-col justify-center">
            {/* Language selector */}
            <div className="absolute top-6 right-6">
              <button
                type="button"
                className="inline-flex items-center gap-2 text-sm font-medium text-gray-700 border rounded-full px-3 py-1 hover:bg-gray-100"
              >
                <span className="text-lg">🇺🇸</span>
                <span>EN</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>

            {/* Brand */}
            <div className="flex justify-center mb-6">
              <h1 className="text-2xl font-semibold">
                <span className="text-red-600">Saathi</span>
                <span className="text-gray-900">Connect</span>
              </h1>
            </div>

            {/* Title + subtitle */}
            <div className="text-center">
              <h2 className="text-5xl font-extrabold text-gray-900">CivicDesk</h2>
              <p className="mt-2 text-gray-500">Sign In to access the administrative dashboard</p>
            </div>

            {/* Form */}
            <form className="mt-10 space-y-6" onSubmit={handleLogin}>
              <div className="space-y-5">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    className="mt-1 w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-red-500 focus:border-red-500"
                    placeholder="admin123@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
                  <input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    className="mt-1 w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-red-500 focus:border-red-500"
                    placeholder="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <div className="text-right">
                <a href="#" className="text-sm font-medium text-red-600 hover:text-red-500">
                  Forget Password ?
                </a>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 text-lg font-semibold rounded-full text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-red-300"
              >
                {loading ? 'Logging in...' : 'LogIn'}
              </button>

              {error && <p className="mt-3 text-center text-sm text-red-600">{error}</p>}
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default LoginPage;

