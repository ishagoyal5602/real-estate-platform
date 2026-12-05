import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Trash2,
  Plus,
  Edit3,
  Star,
  Building2,
  CalendarCheck,
  Clock,
  Check,
  X,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import PropertyFormModal from '../components/PropertyFormModal';
import { formatCompactINR } from '../utils/formatters';

const Admin = () => {
  const { user, isAdmin, authLoading } = useAuth();
  const {
    properties,
    allBookings,
    addProperty,
    updateProperty,
    deleteProperty,
    updateBookingStatus,
  } = useData();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);
  const [activeTab, setActiveTab] = useState('properties');
  const [searchTerm, setSearchTerm] = useState('');

  if (authLoading) {
    return <div className="p-16 text-center text-slate-500">Verifying admin access...</div>;
  }

  if (!user || !isAdmin) {
    return (
      <div className="max-w-lg mx-auto my-20 p-8 bg-white rounded-2xl border border-rose-200 text-center shadow-sm">
        <h2 className="text-xl font-extrabold text-rose-600 mb-2">Access Denied</h2>
        <p className="text-sm text-slate-500 mb-6">
          Administrator privileges are required to access the management console.
        </p>
        <Link
          to="/"
          className="inline-block px-6 py-2.5 rounded-xl bg-[#005ca8] text-white font-bold text-sm"
        >
          Return Home
        </Link>
      </div>
    );
  }

  const filteredProperties = properties.filter(
    (p) =>
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const pendingBookingsCount = allBookings.filter((b) => b.status === 'PENDING').length;
  const featuredCount = properties.filter((p) => p.isFeatured).length;

  const handleSaveProperty = async (payload) => {
    if (editingProperty) {
      await updateProperty(editingProperty.id || editingProperty._id, payload);
    } else {
      await addProperty(payload);
    }
  };

  const handleToggleFeatured = async (prop) => {
    await updateProperty(prop.id || prop._id, { isFeatured: !prop.isFeatured });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#005ca8]">
            RealtyIndosys Console
          </p>
          <h1 className="text-3xl font-extrabold text-slate-900">Admin Management Panel</h1>
        </div>
        <button
          onClick={() => {
            setEditingProperty(null);
            setIsModalOpen(true);
          }}
          className="bg-[#005ca8] text-white px-5 py-2.5 rounded-xl flex items-center gap-2 font-bold text-sm hover:bg-[#004a87] transition shadow-sm self-start sm:self-auto"
        >
          <Plus size={18} /> Add New Property
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-blue-50 text-[#005ca8]">
            <Building2 size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase">Total Properties</p>
            <p className="text-2xl font-extrabold text-slate-900">{properties.length}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
            <Star size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase">Featured Listings</p>
            <p className="text-2xl font-extrabold text-slate-900">{featuredCount}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
            <CalendarCheck size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase">
              Site Visits ({pendingBookingsCount} Pending)
            </p>
            <p className="text-2xl font-extrabold text-slate-900">{allBookings.length}</p>
          </div>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex gap-3">
          <button
            onClick={() => setActiveTab('properties')}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition ${
              activeTab === 'properties'
                ? 'bg-[#0c1e35] text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Manage Properties ({properties.length})
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition flex items-center gap-2 ${
              activeTab === 'bookings'
                ? 'bg-[#0c1e35] text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Clock size={15} /> All Bookings ({allBookings.length})
          </button>
        </div>

        {activeTab === 'properties' && (
          <div className="relative w-full sm:w-72">
            <Search size={15} className="absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Filter properties..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:border-[#005ca8]"
            />
          </div>
        )}
      </div>

      {/* Properties Table */}
      {activeTab === 'properties' ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="p-4 text-xs font-bold text-slate-600 uppercase">Property</th>
                  <th className="p-4 text-xs font-bold text-slate-600 uppercase">Price</th>
                  <th className="p-4 text-xs font-bold text-slate-600 uppercase">Type / Status</th>
                  <th className="p-4 text-xs font-bold text-slate-600 uppercase">Location</th>
                  <th className="p-4 text-xs font-bold text-slate-600 uppercase">Featured</th>
                  <th className="p-4 text-xs font-bold text-slate-600 uppercase text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredProperties.map((p) => {
                  const pid = p.id || p._id;
                  return (
                    <tr key={pid} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {p.images?.[0] && (
                            <img
                              src={p.images[0]}
                              alt={p.title}
                              className="w-11 h-11 rounded-lg object-cover shrink-0"
                            />
                          )}
                          <Link
                            to={`/property/${pid}`}
                            className="font-bold text-sm text-slate-900 hover:text-[#005ca8]"
                          >
                            {p.title}
                          </Link>
                        </div>
                      </td>
                      <td className="p-4 font-bold text-sm text-[#005ca8]">
                        {formatCompactINR(p.price)}
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-1 bg-slate-100 rounded-md text-xs font-semibold text-slate-700 mr-1.5">
                          {p.type}
                        </span>
                        <span className="px-2 py-1 bg-blue-50 text-[#005ca8] rounded-md text-xs font-semibold">
                          {p.status}
                        </span>
                      </td>
                      <td className="p-4 text-sm text-slate-500">{p.location}</td>
                      <td className="p-4">
                        <button
                          onClick={() => handleToggleFeatured(p)}
                          title="Toggle Featured"
                          className={`p-1.5 rounded-lg border transition ${
                            p.isFeatured
                              ? 'bg-amber-50 border-amber-300 text-amber-500'
                              : 'bg-white border-slate-200 text-slate-300 hover:text-amber-400'
                          }`}
                        >
                          <Star size={16} className={p.isFeatured ? 'fill-amber-400' : ''} />
                        </button>
                      </td>
                      <td className="p-4 text-right space-x-1 whitespace-nowrap">
                        <button
                          onClick={() => {
                            setEditingProperty(p);
                            setIsModalOpen(true);
                          }}
                          className="text-slate-600 hover:text-[#005ca8] hover:bg-blue-50 p-2 rounded-lg transition"
                          title="Edit Property"
                        >
                          <Edit3 size={17} />
                        </button>
                        <button
                          onClick={() => deleteProperty(pid)}
                          className="text-rose-500 hover:bg-rose-50 p-2 rounded-lg transition"
                          title="Delete Property"
                        >
                          <Trash2 size={17} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Bookings Table */
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="p-4 text-xs font-bold text-slate-600 uppercase">Visitor</th>
                  <th className="p-4 text-xs font-bold text-slate-600 uppercase">Property</th>
                  <th className="p-4 text-xs font-bold text-slate-600 uppercase">Schedule</th>
                  <th className="p-4 text-xs font-bold text-slate-600 uppercase">Status</th>
                  <th className="p-4 text-xs font-bold text-slate-600 uppercase text-right">
                    Update Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {allBookings.map((b) => {
                  const bid = b.id || b._id;
                  return (
                    <tr key={bid} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="p-4">
                        <p className="font-bold text-sm text-slate-900">
                          {b.user?.name || 'Registered User'}
                        </p>
                        <p className="text-xs text-slate-500">
                          {b.user?.email} {b.phone ? `• ${b.phone}` : ''}
                        </p>
                      </td>
                      <td className="p-4">
                        <p className="font-semibold text-sm text-slate-800">
                          {b.property?.title || b.propertyId}
                        </p>
                        <p className="text-xs text-slate-500">{b.property?.location}</p>
                      </td>
                      <td className="p-4 text-sm text-slate-700">
                        <span className="font-semibold">{b.date}</span> at {b.time}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 text-xs font-bold rounded-full ${
                            b.status === 'CONFIRMED'
                              ? 'bg-emerald-100 text-emerald-700'
                              : b.status === 'CANCELLED'
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2 whitespace-nowrap">
                        {b.status !== 'CONFIRMED' && (
                          <button
                            onClick={() => updateBookingStatus(bid, 'CONFIRMED')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold"
                          >
                            <Check size={14} /> Confirm
                          </button>
                        )}
                        {b.status !== 'CANCELLED' && (
                          <button
                            onClick={() => updateBookingStatus(bid, 'CANCELLED')}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-bold"
                          >
                            <X size={14} /> Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {allBookings.length === 0 && (
                  <tr>
                    <td colSpan="5" className="p-10 text-center text-slate-500 text-sm">
                      No site visit bookings recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <PropertyFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSaveProperty}
        initialData={editingProperty}
        isAdmin
      />
    </div>
  );
};

export default Admin;
