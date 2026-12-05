import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Calendar, Heart, LogOut, Building2, Plus, Edit3, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import PropertyCard from '../components/PropertyCard';
import PropertyFormModal from '../components/PropertyFormModal';
import { formatCompactINR } from '../utils/formatters';

const Dashboard = () => {
  const { user, logout, isAuthenticated, authLoading } = useAuth();
  const {
    bookings,
    properties,
    myListings,
    favorites,
    cancelBooking,
    addProperty,
    updateProperty,
    deleteProperty,
  } = useData();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'bookings');
  const [isModalOpen, setIsModalOpen] = useState(searchParams.get('new') === '1');
  const [editingProperty, setEditingProperty] = useState(null);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && ['bookings', 'saved', 'listings'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
    if (searchParams.get('new') === '1') {
      setEditingProperty(null);
      setIsModalOpen(true);
    }
  }, [searchParams]);

  if (authLoading) {
    return <div className="p-16 text-center text-slate-500">Loading your dashboard...</div>;
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="max-w-lg mx-auto my-20 p-8 bg-white rounded-2xl border border-slate-200 text-center shadow-sm">
        <h2 className="text-xl font-extrabold text-slate-900 mb-2">Sign In Required</h2>
        <p className="text-sm text-slate-500 mb-6">
          Please sign in to view your site visit bookings, saved homes, and property listings.
        </p>
        <Link
          to="/login"
          className="inline-block px-6 py-2.5 rounded-xl bg-[#005ca8] text-white font-bold text-sm"
        >
          Go to Sign In
        </Link>
      </div>
    );
  }

  const myFavorites = properties.filter((p) => favorites.includes(p.id || p._id));

  const getPropertyForBooking = (booking) => {
    if (booking.property && typeof booking.property === 'object') return booking.property;
    return properties.find((p) => (p.id || p._id) === booking.propertyId);
  };

  const handleSaveProperty = async (payload) => {
    if (editingProperty) {
      await updateProperty(editingProperty.id || editingProperty._id, payload);
    } else {
      await addProperty(payload);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Profile Header Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-8">
        <div className="bg-gradient-to-r from-[#0c1e35] to-[#005ca8] h-28" />
        <div className="px-6 sm:px-8 pb-6">
          <div className="relative flex flex-col sm:flex-row sm:justify-between sm:items-end -mt-12 mb-6 gap-4">
            <div className="flex items-end gap-5">
              <img
                src={
                  user.avatar ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(
                    user.name
                  )}&background=005ca8&color=fff`
                }
                alt={user.name}
                className="w-24 h-24 rounded-full border-4 border-white shadow-md bg-white object-cover"
              />
              <div className="pb-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-slate-900">{user.name}</h1>
                  <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-blue-50 text-[#005ca8]">
                    {user.role}
                  </span>
                </div>
                <p className="text-sm text-slate-500">{user.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setEditingProperty(null);
                  setIsModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#005ca8] text-white text-sm font-bold hover:bg-[#004a87] transition-colors"
              >
                <Plus size={16} /> Post Property
              </button>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="flex items-center gap-1.5 text-rose-600 hover:bg-rose-50 px-4 py-2 rounded-xl transition-colors text-sm font-bold border border-rose-200"
              >
                <LogOut size={16} /> Sign Out
              </button>
            </div>
          </div>

          {/* Dashboard Tabs */}
          <div className="flex gap-6 border-b border-slate-200 overflow-x-auto">
            <button
              onClick={() => setActiveTab('bookings')}
              className={`pb-3.5 px-1 font-bold text-sm flex items-center gap-2 transition-colors relative whitespace-nowrap ${
                activeTab === 'bookings' ? 'text-[#005ca8]' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Calendar size={17} /> My Site Visits ({bookings.length})
              {activeTab === 'bookings' && (
                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#005ca8] rounded-t-full" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('saved')}
              className={`pb-3.5 px-1 font-bold text-sm flex items-center gap-2 transition-colors relative whitespace-nowrap ${
                activeTab === 'saved' ? 'text-[#005ca8]' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Heart size={17} /> Saved Properties ({myFavorites.length})
              {activeTab === 'saved' && (
                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#005ca8] rounded-t-full" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('listings')}
              className={`pb-3.5 px-1 font-bold text-sm flex items-center gap-2 transition-colors relative whitespace-nowrap ${
                activeTab === 'listings' ? 'text-[#005ca8]' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Building2 size={17} /> My Listings ({myListings.length})
              {activeTab === 'listings' && (
                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#005ca8] rounded-t-full" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Tab 1: Bookings */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900">Scheduled Site Visits</h2>
          {bookings.length === 0 ? (
            <div className="text-center py-14 bg-white rounded-2xl border border-dashed border-slate-300">
              <p className="text-slate-500 mb-4">You have not scheduled any property visits yet.</p>
              <Link
                to="/properties"
                className="inline-block px-5 py-2.5 bg-[#005ca8] text-white rounded-xl text-sm font-bold"
              >
                Explore Properties
              </Link>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="p-4 font-bold text-slate-600 text-xs uppercase">Property</th>
                      <th className="p-4 font-bold text-slate-600 text-xs uppercase">
                        Date &amp; Time
                      </th>
                      <th className="p-4 font-bold text-slate-600 text-xs uppercase">Status</th>
                      <th className="p-4 font-bold text-slate-600 text-xs uppercase text-right">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((booking) => {
                      const prop = getPropertyForBooking(booking);
                      const propId = prop?.id || prop?._id || booking.propertyId;
                      return (
                        <tr
                          key={booking.id || booking._id}
                          className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                        >
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              {prop?.images?.[0] && (
                                <img
                                  src={prop.images[0]}
                                  alt={prop.title}
                                  className="w-12 h-12 rounded-lg object-cover shrink-0"
                                />
                              )}
                              <div>
                                <Link
                                  to={`/property/${propId}`}
                                  className="font-bold text-slate-900 hover:text-[#005ca8] text-sm"
                                >
                                  {prop?.title || 'Property Listing'}
                                </Link>
                                <p className="text-xs text-slate-500">{prop?.location}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <p className="text-sm font-semibold text-slate-800">{booking.date}</p>
                            <p className="text-xs text-slate-500">{booking.time}</p>
                          </td>
                          <td className="p-4">
                            <span
                              className={`px-2.5 py-1 text-xs font-bold rounded-full ${
                                booking.status === 'CONFIRMED'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : booking.status === 'CANCELLED'
                                    ? 'bg-rose-100 text-rose-700'
                                    : 'bg-amber-100 text-amber-700'
                              }`}
                            >
                              {booking.status}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            {booking.status !== 'CANCELLED' && (
                              <button
                                onClick={() => cancelBooking(booking.id || booking._id)}
                                className="text-xs text-rose-600 hover:text-rose-800 font-bold px-3 py-1.5 rounded-lg hover:bg-rose-50"
                              >
                                Cancel Visit
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Saved Properties */}
      {activeTab === 'saved' && (
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 mb-4">Saved Properties</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {myFavorites.length > 0 ? (
              myFavorites.map((p) => <PropertyCard key={p.id || p._id} property={p} />)
            ) : (
              <div className="col-span-full text-center py-14 bg-white rounded-2xl border border-dashed border-slate-300">
                <p className="text-slate-500 mb-4">No saved properties yet.</p>
                <Link
                  to="/properties"
                  className="inline-block px-5 py-2.5 bg-[#005ca8] text-white rounded-xl text-sm font-bold"
                >
                  Browse Properties
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: My Listed Properties */}
      {activeTab === 'listings' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-extrabold text-slate-900">My Posted Properties</h2>
            <button
              onClick={() => {
                setEditingProperty(null);
                setIsModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#005ca8] text-white rounded-xl text-sm font-bold hover:bg-[#004a87]"
            >
              <Plus size={16} /> Add Listing
            </button>
          </div>

          {myListings.length === 0 ? (
            <div className="text-center py-14 bg-white rounded-2xl border border-dashed border-slate-300">
              <p className="text-slate-500 mb-4">You have not posted any properties yet.</p>
              <button
                onClick={() => {
                  setEditingProperty(null);
                  setIsModalOpen(true);
                }}
                className="px-5 py-2.5 bg-[#005ca8] text-white rounded-xl text-sm font-bold"
              >
                Post Your First Property
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="p-4 text-xs font-bold text-slate-600 uppercase">Property</th>
                      <th className="p-4 text-xs font-bold text-slate-600 uppercase">Price</th>
                      <th className="p-4 text-xs font-bold text-slate-600 uppercase">Status</th>
                      <th className="p-4 text-xs font-bold text-slate-600 uppercase text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {myListings.map((p) => {
                      const pid = p.id || p._id;
                      return (
                        <tr key={pid} className="border-b border-slate-100 hover:bg-slate-50">
                          <td className="p-4">
                            <Link
                              to={`/property/${pid}`}
                              className="font-bold text-slate-900 hover:text-[#005ca8] text-sm"
                            >
                              {p.title}
                            </Link>
                            <p className="text-xs text-slate-500">
                              {p.type} &bull; {p.location}
                            </p>
                          </td>
                          <td className="p-4 font-bold text-sm text-[#005ca8]">
                            {formatCompactINR(p.price)}
                          </td>
                          <td className="p-4">
                            <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-blue-50 text-[#005ca8]">
                              {p.status}
                            </span>
                          </td>
                          <td className="p-4 text-right space-x-2">
                            <button
                              onClick={() => {
                                setEditingProperty(p);
                                setIsModalOpen(true);
                              }}
                              className="p-2 text-slate-600 hover:text-[#005ca8] hover:bg-blue-50 rounded-lg"
                              title="Edit"
                            >
                              <Edit3 size={16} />
                            </button>
                            <button
                              onClick={() => deleteProperty(pid)}
                              className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg"
                              title="Delete"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      <PropertyFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSaveProperty}
        initialData={editingProperty}
        isAdmin={user.role === 'ADMIN'}
      />
    </div>
  );
};

export default Dashboard;
