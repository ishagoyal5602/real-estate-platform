import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  LogOut,
  Heart,
  MapPin,
  PlusCircle,
  ShieldCheck,
  Building2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import logoImg from '../assets/indosys123.jpg';

const Navbar = () => {
  const { user, logout, isAuthenticated, isAdmin } = useAuth();
  const { favorites, cities } = useData();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState('All');

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleCitySelect = (city) => {
    setSelectedCity(city);
    if (city === 'All') {
      navigate('/properties');
    } else {
      navigate(`/properties?city=${encodeURIComponent(city)}`);
    }
    setIsMenuOpen(false);
  };

  const handlePostPropertyClick = () => {
    setIsMenuOpen(false);
    if (!isAuthenticated) {
      navigate('/login');
    } else {
      navigate('/dashboard?tab=listings&new=1');
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
      {/* Top Utility Strip (99acres inspired) */}
      <div className="bg-[#005ca8] text-white text-xs py-1.5 px-4 hidden sm:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <span className="font-medium text-blue-100">
              India&apos;s Trusted Real Estate Marketplace by Indosys
            </span>
            <span className="text-blue-200">|</span>
            <span className="text-blue-100">Verified Listings &bull; Zero Hidden Fees</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="mailto:admin@realtyindosys.com" className="hover:text-blue-200 transition-colors">
              admin@realtyindosys.com
            </a>
            <span className="text-blue-300">|</span>
            <span>+91 987 654 3210</span>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center gap-4">
          {/* Left: Brand & City Selector */}
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2.5 group shrink-0">
              <img
                src={logoImg}
                alt="RealtyIndosys Logo"
                className="h-9 w-auto rounded-md object-contain"
              />
              <div className="leading-tight">
                <span className="text-lg font-extrabold tracking-tight text-[#0c1e35]">
                  Realty<span className="text-[#005ca8]">Indosys</span>
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Property Portal
                </span>
              </div>
            </Link>

            <div className="hidden lg:flex items-center gap-1.5 pl-3 border-l border-slate-200">
              <MapPin size={15} className="text-[#005ca8]" />
              <select
                aria-label="Filter by City"
                value={selectedCity}
                onChange={(e) => handleCitySelect(e.target.value)}
                className="text-sm font-semibold text-slate-700 bg-transparent border-none outline-none cursor-pointer pr-1 hover:text-[#005ca8]"
              >
                <option value="All">All Cities</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Center Nav Links */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link
              to="/"
              className={`text-sm font-semibold transition-colors ${
                isActive('/') ? 'text-[#005ca8]' : 'text-slate-600 hover:text-[#005ca8]'
              }`}
            >
              Home
            </Link>
            <Link
              to="/properties?status=buy"
              className={`text-sm font-semibold transition-colors ${
                location.pathname === '/properties' && location.search.includes('buy')
                  ? 'text-[#005ca8]'
                  : 'text-slate-600 hover:text-[#005ca8]'
              }`}
            >
              Buy
            </Link>
            <Link
              to="/properties?status=rent"
              className={`text-sm font-semibold transition-colors ${
                location.pathname === '/properties' && location.search.includes('rent')
                  ? 'text-[#005ca8]'
                  : 'text-slate-600 hover:text-[#005ca8]'
              }`}
            >
              Rent
            </Link>
            <Link
              to="/properties"
              className={`text-sm font-semibold transition-colors ${
                isActive('/properties') && !location.search
                  ? 'text-[#005ca8]'
                  : 'text-slate-600 hover:text-[#005ca8]'
              }`}
            >
              All Properties
            </Link>
            <Link
              to="/bricks"
              className={`text-sm font-semibold flex items-center gap-1 transition-colors ${
                isActive('/bricks') ? 'text-[#005ca8]' : 'text-slate-600 hover:text-[#005ca8]'
              }`}
            >
              <Building2 size={15} /> Projects
            </Link>
          </nav>

          {/* Right: Post Property + Auth */}
          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={handlePostPropertyClick}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#005ca8] text-[#005ca8] text-xs font-bold hover:bg-blue-50 transition-colors"
            >
              <PlusCircle size={15} />
              Post Property
              <span className="ml-0.5 px-1.5 py-0.5 text-[10px] bg-emerald-500 text-white rounded font-extrabold">
                FREE
              </span>
            </button>

            {isAuthenticated ? (
              <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
                <Link
                  to="/dashboard?tab=saved"
                  title="Saved Properties"
                  className="relative p-2 text-slate-600 hover:text-rose-500 transition-colors"
                >
                  <Heart size={18} />
                  {favorites.length > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                      {favorites.length}
                    </span>
                  )}
                </Link>

                {isAdmin && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold hover:bg-amber-100 transition-colors"
                  >
                    <ShieldCheck size={14} /> Admin
                  </Link>
                )}

                <Link
                  to="/dashboard"
                  className="flex items-center gap-2 text-slate-700 hover:text-[#005ca8] transition-colors"
                >
                  <img
                    src={
                      user?.avatar ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(
                        user?.name || 'User'
                      )}&background=005ca8&color=fff`
                    }
                    alt={user?.name}
                    className="w-8 h-8 rounded-full border border-slate-200 object-cover"
                  />
                  <span className="text-sm font-semibold max-w-[100px] truncate">{user?.name}</span>
                </Link>

                <button
                  onClick={handleLogout}
                  title="Sign Out"
                  className="p-2 text-slate-400 hover:text-rose-600 transition-colors"
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <Link
                  to="/login"
                  className="px-3 py-2 text-sm font-semibold text-slate-700 hover:text-[#005ca8] transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-bold text-white bg-[#005ca8] rounded-lg hover:bg-[#004a87] transition-all shadow-sm"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center gap-2">
            {isAuthenticated && (
              <Link to="/dashboard?tab=saved" className="relative p-2 text-slate-600">
                <Heart size={20} />
                {favorites.length > 0 && (
                  <span className="absolute top-0.5 right-0.5 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {favorites.length}
                  </span>
                )}
              </Link>
            )}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-lg text-slate-700 hover:bg-slate-100"
              aria-label="Toggle Menu"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 shadow-lg">
          <div className="px-4 pt-3 pb-4 space-y-1">
            <Link
              to="/"
              onClick={() => setIsMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#005ca8]"
            >
              Home
            </Link>
            <Link
              to="/properties?status=buy"
              onClick={() => setIsMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#005ca8]"
            >
              Buy Properties
            </Link>
            <Link
              to="/properties?status=rent"
              onClick={() => setIsMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#005ca8]"
            >
              Rent Properties
            </Link>
            <Link
              to="/properties"
              onClick={() => setIsMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#005ca8]"
            >
              All Properties
            </Link>
            <Link
              to="/bricks"
              onClick={() => setIsMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-[#005ca8]"
            >
              New Projects
            </Link>
            <button
              onClick={handlePostPropertyClick}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-bold text-[#005ca8] hover:bg-blue-50"
            >
              + Post Property (FREE)
            </button>

            <div className="pt-2 mt-2 border-t border-slate-100">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    My Dashboard ({user?.name})
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setIsMenuOpen(false)}
                      className="block px-3 py-2 rounded-lg text-sm font-bold text-amber-700 hover:bg-amber-50"
                    >
                      Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="flex gap-2 pt-1">
                  <Link
                    to="/login"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex-1 text-center py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex-1 text-center py-2 rounded-lg bg-[#005ca8] text-sm font-bold text-white"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
