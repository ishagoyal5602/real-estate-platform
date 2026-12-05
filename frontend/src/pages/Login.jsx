import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Lock, Mail, User, Phone, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import logoImg from '../assets/indosys123.jpg';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Login = ({ isRegister = false }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register } = useAuth();
  const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Clear stale validation errors and password when switching between Sign In and Sign Up
  useEffect(() => {
    setError('');
    setShowPassword(false);
    setFormData((prev) => ({ ...prev, password: '' }));
  }, [isRegister]);

  const validateClientSide = () => {
    if (isRegister && formData.name.trim().length < 2) {
      return 'Full name must be at least 2 characters.';
    }
    if (!EMAIL_REGEX.test(formData.email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (formData.password.trim().length < 6) {
      return 'Password must be at least 6 characters long.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const clientError = validateClientSide();
    if (clientError) {
      setError(clientError);
      return;
    }

    setError('');
    setLoading(true);

    try {
      let signedUser;
      if (isRegister) {
        signedUser = await register(
          formData.name,
          formData.email,
          formData.password,
          formData.phone
        );
      } else {
        signedUser = await login(formData.email, formData.password);
      }

      const redirectTarget = location.state?.from;
      if (redirectTarget) {
        navigate(redirectTarget, { replace: true });
      } else if (signedUser?.role === 'ADMIN') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = (email, password) => {
    setFormData((prev) => ({ ...prev, email, password }));
    setError('');
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center bg-[#f4f7fa] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6 bg-white p-8 sm:p-10 rounded-3xl shadow-xl border border-slate-200">
        <div className="text-center">
          <img
            src={logoImg}
            alt="RealtyIndosys"
            className="h-12 w-auto mx-auto mb-3 object-contain"
          />
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-1">
            {isRegister ? 'Create Your Account' : 'Welcome Back'}
          </h2>
          <p className="text-sm text-slate-500">
            {isRegister
              ? 'Join RealtyIndosys to save properties, book visits, and post listings'
              : 'Sign in to manage your saved homes, visits, and listings'}
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          {isRegister && (
            <>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
                <input
                  type="text"
                  required
                  minLength={2}
                  placeholder="Full Name"
                  autoComplete="name"
                  className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl text-sm focus:border-[#005ca8] focus:ring-2 focus:ring-[#005ca8]/15 outline-none"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="relative">
                <Phone className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
                <input
                  type="tel"
                  placeholder="Phone Number (Optional)"
                  autoComplete="tel"
                  className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl text-sm focus:border-[#005ca8] focus:ring-2 focus:ring-[#005ca8]/15 outline-none"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </>
          )}

          <div className="relative">
            <Mail className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
            <input
              type="email"
              required
              placeholder="Email Address"
              autoComplete="email"
              className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl text-sm focus:border-[#005ca8] focus:ring-2 focus:ring-[#005ca8]/15 outline-none"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-3.5 top-3.5 text-slate-400" size={18} />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              placeholder="Password (min. 6 characters)"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              className="w-full pl-10 pr-11 py-3 border border-slate-200 rounded-xl text-sm focus:border-[#005ca8] focus:ring-2 focus:ring-[#005ca8]/15 outline-none"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 p-0.5"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold text-center"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 rounded-xl shadow-md text-sm font-bold text-white bg-[#005ca8] hover:bg-[#004a87] transition-colors disabled:opacity-60"
          >
            {loading ? 'Please wait...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        {!isRegister && (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-xs">
            <p className="font-bold text-slate-700 mb-2 flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-[#005ca8]" /> Seeded Test Accounts
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => fillDemoCredentials('buyer@realtyindosys.com', 'User@123')}
                className="flex-1 py-1.5 px-2.5 rounded-lg bg-white border border-slate-200 hover:border-[#005ca8] font-semibold text-slate-700"
              >
                Fill Buyer Account
              </button>
              <button
                type="button"
                onClick={() => fillDemoCredentials('admin@realtyindosys.com', 'Admin@123')}
                className="flex-1 py-1.5 px-2.5 rounded-lg bg-white border border-slate-200 hover:border-[#005ca8] font-semibold text-slate-700"
              >
                Fill Admin Account
              </button>
            </div>
          </div>
        )}

        <div className="text-center text-sm pt-2">
          <span className="text-slate-500">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}
          </span>
          <Link
            to={isRegister ? '/login' : '/register'}
            className="ml-2 font-bold text-[#005ca8] hover:underline"
          >
            {isRegister ? 'Sign In' : 'Sign Up'}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
