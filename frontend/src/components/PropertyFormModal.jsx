import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { PROPERTY_TYPES } from '../utils/formatters';

const DEFAULT_IMAGES = [
  'https://images.unsplash.com/photo-1600596542815-2a4d9f875528?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1000&q=80',
];

const PropertyFormModal = ({ isOpen, onClose, onSubmit, initialData = null, isAdmin = false }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    location: 'Noida, UP',
    locality: '',
    address: '',
    type: 'Apartment',
    status: 'For Sale',
    bedrooms: 3,
    bathrooms: 2,
    area: 1450,
    furnishing: 'Semi-Furnished',
    possessionStatus: 'Ready to Move',
    postedByType: isAdmin ? 'Builder' : 'Owner',
    amenitiesText: 'Parking, Lift, Security, Power Backup',
    imageUrl: DEFAULT_IMAGES[0],
    isFeatured: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || '',
        description: initialData.description || '',
        price: initialData.price || '',
        location: initialData.location || 'Noida, UP',
        locality: initialData.locality || '',
        address: initialData.address || '',
        type: initialData.type || 'Apartment',
        status: initialData.status || 'For Sale',
        bedrooms: initialData.bedrooms ?? 2,
        bathrooms: initialData.bathrooms ?? 2,
        area: initialData.area ?? 1200,
        furnishing: initialData.furnishing || 'Semi-Furnished',
        possessionStatus: initialData.possessionStatus || 'Ready to Move',
        postedByType: initialData.postedByType || 'Owner',
        amenitiesText: (initialData.amenities || []).join(', '),
        imageUrl: initialData.images?.[0] || DEFAULT_IMAGES[0],
        isFeatured: Boolean(initialData.isFeatured),
      });
    } else {
      setFormData({
        title: '',
        description: '',
        price: '',
        location: 'Noida, UP',
        locality: '',
        address: '',
        type: 'Apartment',
        status: 'For Sale',
        bedrooms: 3,
        bathrooms: 2,
        area: 1450,
        furnishing: 'Semi-Furnished',
        possessionStatus: 'Ready to Move',
        postedByType: isAdmin ? 'Builder' : 'Owner',
        amenitiesText: 'Parking, Lift, Security, Power Backup',
        imageUrl: DEFAULT_IMAGES[0],
        isFeatured: false,
      });
    }
    setError('');
  }, [initialData, isOpen, isAdmin]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const amenities = formData.amenitiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const primaryImg = formData.imageUrl.trim() || DEFAULT_IMAGES[0];
      const images =
        initialData?.images?.length > 1
          ? [primaryImg, ...initialData.images.slice(1)]
          : [primaryImg, DEFAULT_IMAGES[1], DEFAULT_IMAGES[2]];

      await onSubmit({
        title: formData.title,
        description: formData.description,
        price: Number(formData.price),
        location: formData.location,
        locality: formData.locality,
        address: formData.address,
        type: formData.type,
        status: formData.status,
        bedrooms: Number(formData.bedrooms),
        bathrooms: Number(formData.bathrooms),
        area: Number(formData.area),
        furnishing: formData.furnishing,
        possessionStatus: formData.possessionStatus,
        postedByType: formData.postedByType,
        amenities,
        images,
        ...(isAdmin ? { isFeatured: formData.isFeatured } : {}),
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save property. Please check your inputs.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 sticky top-0 bg-white z-10">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {initialData ? 'Edit Property Listing' : 'Post New Property'}
            </h2>
            <p className="text-xs text-slate-500">
              Fill in accurate details to attract verified buyers and tenants.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Property Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. Indosys Skyline 3 BHK Apartment"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#005ca8] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Listing For *</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white"
              >
                <option value="For Sale">For Sale</option>
                <option value="For Rent">For Rent</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Property Type *</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white"
              >
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Price in INR (₹) *
              </label>
              <input
                type="number"
                required
                min="100"
                placeholder="e.g. 9500000 or 35000"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#005ca8] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">City, State *</label>
              <input
                type="text"
                required
                placeholder="e.g. Noida, UP"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#005ca8] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Locality / Sector</label>
              <input
                type="text"
                placeholder="e.g. Sector 150"
                value={formData.locality}
                onChange={(e) => setFormData({ ...formData, locality: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#005ca8] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Address *</label>
              <input
                type="text"
                required
                placeholder="Plot / Tower / Street"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#005ca8] outline-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 md:col-span-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Bedrooms</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={formData.bedrooms}
                  onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Bathrooms</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={formData.bathrooms}
                  onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Area (sq.ft.)</label>
                <input
                  type="number"
                  min="100"
                  required
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Furnishing</label>
              <select
                value={formData.furnishing}
                onChange={(e) => setFormData({ ...formData, furnishing: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white"
              >
                <option value="Unfurnished">Unfurnished</option>
                <option value="Semi-Furnished">Semi-Furnished</option>
                <option value="Furnished">Furnished</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Possession</label>
              <select
                value={formData.possessionStatus}
                onChange={(e) => setFormData({ ...formData, possessionStatus: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm bg-white"
              >
                <option value="Ready to Move">Ready to Move</option>
                <option value="Under Construction">Under Construction</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Cover Image URL</label>
              <input
                type="url"
                placeholder="https://images.unsplash.com/..."
                value={formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#005ca8] outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Amenities (comma separated)
              </label>
              <input
                type="text"
                placeholder="Pool, Gym, Parking, Security"
                value={formData.amenitiesText}
                onChange={(e) => setFormData({ ...formData, amenitiesText: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#005ca8] outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">Description *</label>
              <textarea
                rows="3"
                required
                minLength={10}
                placeholder="Describe highlights, connectivity, nearby schools/metro..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-[#005ca8] outline-none"
              />
            </div>

            {isAdmin && (
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 md:col-span-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isFeatured}
                  onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                  className="w-4 h-4 accent-[#005ca8]"
                />
                Feature this property on Home Page
              </label>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-[#005ca8] text-white text-sm font-bold hover:bg-[#004a87] disabled:opacity-60"
            >
              {submitting ? 'Saving...' : initialData ? 'Update Listing' : 'Publish Property'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PropertyFormModal;
