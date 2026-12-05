import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Bed,
  Bath,
  Move,
  CheckCircle,
  Calendar,
  Clock,
  ArrowLeft,
  Heart,
  Phone,
  ShieldCheck,
  Building2,
  X,
  ExternalLink,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { formatCompactINR, formatIndianCurrency, formatPricePerSqft } from '../utils/formatters';

const PropertyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    properties,
    fetchPropertyById,
    addBooking,
    toggleFavorite,
    favorites,
    submitInquiry,
  } = useData();
  const { user, isAuthenticated } = useAuth();

  const cachedProp = properties.find((p) => (p.id || p._id) === id);
  const [property, setProperty] = useState(cachedProp || null);
  const [loadingProp, setLoadingProp] = useState(!cachedProp);

  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [bookingPhone, setBookingPhone] = useState(user?.phone || '');
  const [bookingNotes, setBookingNotes] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryForm, setInquiryForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    message: 'Hi, I am interested in this property. Please share floor plans and availability.',
  });
  const [inquiryStatus, setInquiryStatus] = useState({ sending: false, sent: false, error: '' });

  useEffect(() => {
    if (cachedProp) {
      setProperty(cachedProp);
      setLoadingProp(false);
      return;
    }

    let cancelled = false;
    const loadSingle = async () => {
      try {
        setLoadingProp(true);
        const data = await fetchPropertyById(id);
        if (!cancelled) setProperty(data);
      } catch {
        if (!cancelled) setProperty(null);
      } finally {
        if (!cancelled) setLoadingProp(false);
      }
    };

    loadSingle();
    return () => {
      cancelled = true;
    };
  }, [id, cachedProp, fetchPropertyById]);

  if (loadingProp) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="h-[420px] bg-slate-200 rounded-3xl animate-pulse mb-8" />
        <div className="h-40 bg-slate-200 rounded-2xl animate-pulse" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Property Not Found</h2>
        <p className="text-slate-500 mb-6">
          This listing may have been removed or is no longer active.
        </p>
        <button
          onClick={() => navigate('/properties')}
          className="px-6 py-2.5 rounded-xl bg-[#005ca8] text-white font-bold"
        >
          Browse Properties
        </button>
      </div>
    );
  }

  const propId = property.id || property._id;
  const isFav = favorites.includes(propId);
  const images =
    property.images?.length > 0
      ? property.images
      : ['https://images.unsplash.com/photo-1600596542815-2a4d9f875528?auto=format&fit=crop&w=1000&q=80'];
  const pricePerSqft = formatPricePerSqft(property.price, property.area);

  const handleBookVisit = async (e) => {
    e.preventDefault();
    setBookingError('');
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      setIsBooking(true);
      await addBooking(propId, bookingDate, bookingTime, bookingPhone, bookingNotes);
      setShowConfirmation(true);
      setTimeout(() => {
        setShowConfirmation(false);
        setBookingDate('');
        setBookingTime('');
        setBookingNotes('');
      }, 3500);
    } catch (err) {
      setBookingError(err.message || 'Could not schedule booking.');
    } finally {
      setIsBooking(false);
    }
  };

  const handleFavoriteClick = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    await toggleFavorite(propId);
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setInquiryStatus({ sending: true, sent: false, error: '' });
    try {
      await submitInquiry({
        propertyId: propId,
        ...inquiryForm,
      });
      setInquiryStatus({ sending: false, sent: true, error: '' });
    } catch (err) {
      setInquiryStatus({ sending: false, sent: false, error: err.message });
    }
  };

  const mapQuery = encodeURIComponent(`${property.address}, ${property.location}`);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#005ca8] transition-colors"
        >
          <ArrowLeft size={18} /> Back to Listings
        </button>

        <button
          onClick={handleFavoriteClick}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm font-bold text-slate-700 hover:border-rose-300"
        >
          <Heart size={17} className={isFav ? 'fill-rose-500 text-rose-500' : 'text-slate-500'} />
          {isFav ? 'Saved' : 'Save Property'}
        </button>
      </div>

      {/* Photo Gallery Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 h-[340px] md:h-[460px] rounded-2xl overflow-hidden mb-8 bg-slate-100">
        <div
          className="md:col-span-2 md:row-span-2 h-full cursor-pointer overflow-hidden"
          onClick={() => {
            setActiveImageIdx(0);
            setLightboxOpen(true);
          }}
        >
          <img
            src={images[0]}
            alt={property.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
          />
        </div>
        <div
          className="hidden md:block h-full cursor-pointer overflow-hidden"
          onClick={() => {
            setActiveImageIdx(1 % images.length);
            setLightboxOpen(true);
          }}
        >
          <img
            src={images[1 % images.length]}
            alt="Property View 2"
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
          />
        </div>
        <div
          className="hidden md:block h-full cursor-pointer overflow-hidden"
          onClick={() => {
            setActiveImageIdx(2 % images.length);
            setLightboxOpen(true);
          }}
        >
          <img
            src={images[2 % images.length]}
            alt="Property View 3"
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
          />
        </div>
        <div
          className="hidden md:block md:col-span-2 h-full relative cursor-pointer overflow-hidden"
          onClick={() => {
            setActiveImageIdx(0);
            setLightboxOpen(true);
          }}
        >
          <img
            src={images[0]}
            alt="More Photos"
            className="w-full h-full object-cover brightness-50"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-white font-bold text-sm border-2 border-white px-5 py-2 rounded-full bg-black/30 backdrop-blur-sm hover:bg-white hover:text-slate-900 transition-colors">
              View All Photos ({images.length})
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Main Property Details */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span
                    className={`px-3 py-1 rounded-md text-xs font-bold uppercase ${
                      property.status === 'For Sale'
                        ? 'bg-[#005ca8] text-white'
                        : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {property.status}
                  </span>
                  <span className="px-3 py-1 rounded-md text-xs font-bold bg-slate-100 text-slate-700">
                    {property.type}
                  </span>
                  {property.isVerified && (
                    <span className="px-3 py-1 rounded-md text-xs font-bold bg-emerald-50 text-emerald-700 flex items-center gap-1">
                      <ShieldCheck size={14} /> Verified Listing
                    </span>
                  )}
                </div>

                <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-2">
                  {property.title}
                </h1>
                <div className="flex items-center text-slate-500 text-sm">
                  <MapPin size={16} className="mr-1.5 text-[#005ca8] shrink-0" />
                  <span>
                    {property.address}, {property.locality ? `${property.locality}, ` : ''}
                    {property.location}
                  </span>
                </div>
              </div>

              <div className="md:text-right shrink-0">
                <p className="text-3xl font-extrabold text-[#005ca8]">
                  {formatCompactINR(property.price)}
                  {property.status === 'For Rent' && (
                    <span className="text-sm text-slate-400 font-normal">/mo</span>
                  )}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {formatIndianCurrency(property.price)}
                  {pricePerSqft && property.status === 'For Sale' ? ` • ${pricePerSqft}` : ''}
                </p>
              </div>
            </div>

            {/* Key Specs Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-slate-100 pt-6 mt-6">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-50 rounded-xl text-[#005ca8]">
                  <Bed size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Configuration</p>
                  <p className="font-bold text-slate-900">
                    {property.bedrooms > 0 ? `${property.bedrooms} BHK` : 'Commercial'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-50 rounded-xl text-[#005ca8]">
                  <Bath size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Bathrooms</p>
                  <p className="font-bold text-slate-900">{property.bathrooms}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-50 rounded-xl text-[#005ca8]">
                  <Move size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Super Area</p>
                  <p className="font-bold text-slate-900">{property.area} sq.ft.</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-50 rounded-xl text-[#005ca8]">
                  <Building2 size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Furnishing</p>
                  <p className="font-bold text-slate-900">
                    {property.furnishing || 'Semi-Furnished'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Overview */}
          <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-xl font-extrabold text-slate-900 mb-3">Property Overview</h2>
            <p className="text-slate-600 leading-relaxed text-sm md:text-base">
              {property.description}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6 pt-6 border-t border-slate-100 text-sm">
              <div>
                <span className="text-slate-400 block text-xs">Possession Status</span>
                <span className="font-bold text-slate-800">
                  {property.possessionStatus || 'Ready to Move'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">Posted By</span>
                <span className="font-bold text-slate-800">
                  {property.postedByType || 'Advisor'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block text-xs">City</span>
                <span className="font-bold text-slate-800">{property.location}</span>
              </div>
            </div>
          </div>

          {/* Amenities */}
          <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-xl font-extrabold text-slate-900 mb-4">Society &amp; Amenities</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(property.amenities || []).map((am) => (
                <div
                  key={am}
                  className="flex items-center gap-2.5 text-slate-700 bg-slate-50 border border-slate-100 p-3 rounded-xl text-sm font-medium"
                >
                  <CheckCircle size={16} className="text-emerald-600 shrink-0" />
                  <span>{am}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Location Map Card */}
          <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-xl font-extrabold text-slate-900 mb-4">Location &amp; Connectivity</h2>
            <div className="bg-slate-200 rounded-2xl h-64 w-full flex items-center justify-center relative overflow-hidden group">
              <img
                src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1200&q=80"
                alt="Locality Map"
                className="absolute inset-0 w-full h-full object-cover opacity-70 grayscale group-hover:grayscale-0 transition-all duration-500"
              />
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white px-6 py-3 rounded-full shadow-lg font-bold text-[#005ca8] z-10 hover:scale-105 transition-transform flex items-center gap-2 text-sm"
              >
                View on Google Maps <ExternalLink size={15} />
              </a>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Advisor & Booking */}
        <div className="space-y-6">
          {/* Advisor Card */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-4 mb-5">
              <img
                src={
                  property.agent?.image ||
                  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80'
                }
                alt={property.agent?.name}
                className="w-16 h-16 rounded-full object-cover border-2 border-blue-100"
              />
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
                  {property.postedByType || 'Verified'} Advisor
                </span>
                <h3 className="font-extrabold text-lg text-slate-900">
                  {property.agent?.name || 'RealtyIndosys Advisor'}
                </h3>
                <p className="text-slate-500 text-xs flex items-center gap-1 mt-0.5">
                  <Phone size={12} /> {property.agent?.phone || '+91 999 0535 239'}
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setInquiryStatus({ sending: false, sent: false, error: '' });
                setInquiryOpen(true);
              }}
              className="w-full border-2 border-[#005ca8] text-[#005ca8] py-3 rounded-xl font-bold text-sm hover:bg-blue-50 transition-colors"
            >
              Contact {property.postedByType || 'Agent'}
            </button>
          </div>

          {/* Schedule Site Visit Form */}
          <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200 relative overflow-hidden sticky top-24">
            {showConfirmation && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 bg-white/95 backdrop-blur z-20 flex flex-col items-center justify-center text-center p-6"
              >
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-4 text-emerald-600">
                  <CheckCircle size={32} />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 mb-2">Site Visit Requested!</h3>
                <p className="text-slate-500 text-sm">
                  Your visit has been saved. Track confirmation status in your Dashboard.
                </p>
              </motion.div>
            )}

            <h3 className="font-extrabold text-xl text-slate-900 mb-1">Schedule a Site Visit</h3>
            <p className="text-xs text-slate-500 mb-5">
              Pick a convenient date and time for a guided tour.
            </p>

            <form onSubmit={handleBookVisit} className="space-y-4">
              {bookingError && (
                <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold">
                  {bookingError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Visit Date *</label>
                <div className="relative">
                  <Calendar size={16} className="absolute left-3.5 top-3 text-slate-400" />
                  <input
                    type="date"
                    required
                    min={new Date().toISOString().split('T')[0]}
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:border-[#005ca8] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Time Slot *</label>
                <div className="relative">
                  <Clock size={16} className="absolute left-3.5 top-3 text-slate-400" />
                  <select
                    required
                    value={bookingTime}
                    onChange={(e) => setBookingTime(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:border-[#005ca8] outline-none"
                  >
                    <option value="">Select time slot</option>
                    <option value="09:30 AM">09:30 AM</option>
                    <option value="11:00 AM">11:00 AM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="04:00 PM">04:00 PM</option>
                    <option value="05:30 PM">05:30 PM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Contact Phone
                </label>
                <input
                  type="tel"
                  placeholder="+91 98XXXXXXXX"
                  value={bookingPhone}
                  onChange={(e) => setBookingPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:border-[#005ca8] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Notes (Optional)
                </label>
                <textarea
                  rows="2"
                  placeholder="Any specific questions?"
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:border-[#005ca8] outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isBooking}
                className="w-full bg-[#005ca8] text-white py-3 rounded-xl font-bold text-sm shadow-md hover:bg-[#004a87] transition-all disabled:opacity-70"
              >
                {isBooking ? 'Scheduling...' : 'Request Site Visit'}
              </button>

              {!isAuthenticated && (
                <p className="text-xs text-center text-amber-700 bg-amber-50 py-2 rounded-lg font-medium">
                  Sign in required to book a visit.
                </p>
              )}
            </form>
          </div>
        </div>
      </div>

      {/* Photo Lightbox Modal */}
      {lightboxOpen && (
        <div className="fixed inset-0 bg-black/90 z-50 flex flex-col items-center justify-center p-4">
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-5 right-5 text-white p-2 rounded-full bg-white/10 hover:bg-white/20"
          >
            <X size={24} />
          </button>
          <img
            src={images[activeImageIdx]}
            alt="Property Gallery"
            className="max-h-[75vh] max-w-full rounded-xl object-contain"
          />
          <div className="flex gap-3 mt-4 overflow-x-auto">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImageIdx(idx)}
                className={`w-20 h-14 rounded-lg overflow-hidden border-2 ${
                  idx === activeImageIdx ? 'border-sky-400' : 'border-transparent opacity-60'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Contact Agent / Inquiry Modal */}
      {inquiryOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-slate-200">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-extrabold text-slate-900">Contact Advisor</h3>
              <button
                onClick={() => setInquiryOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {inquiryStatus.sent ? (
              <div className="text-center py-6">
                <CheckCircle size={40} className="text-emerald-600 mx-auto mb-3" />
                <h4 className="font-bold text-lg text-slate-900">Inquiry Submitted!</h4>
                <p className="text-sm text-slate-500 mt-1 mb-5">
                  {property.agent?.name || 'Our advisor'} will reach out to you shortly.
                </p>
                <button
                  onClick={() => setInquiryOpen(false)}
                  className="px-6 py-2.5 bg-[#005ca8] text-white rounded-xl font-bold text-sm"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-3">
                {inquiryStatus.error && (
                  <p className="text-xs text-rose-600 font-semibold">{inquiryStatus.error}</p>
                )}
                <input
                  type="text"
                  required
                  placeholder="Your Full Name"
                  value={inquiryForm.name}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  value={inquiryForm.email}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone Number"
                  value={inquiryForm.phone}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
                <textarea
                  rows="3"
                  required
                  value={inquiryForm.message}
                  onChange={(e) => setInquiryForm({ ...inquiryForm, message: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm"
                />
                <button
                  type="submit"
                  disabled={inquiryStatus.sending}
                  className="w-full py-3 bg-[#005ca8] text-white rounded-xl font-bold text-sm hover:bg-[#004a87] disabled:opacity-60"
                >
                  {inquiryStatus.sending ? 'Sending...' : 'Send Inquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PropertyDetails;
