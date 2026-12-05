import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Bed, Bath, Move, Heart, ShieldCheck, Sparkles, ArrowRight } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { formatCompactINR, formatPricePerSqft } from '../utils/formatters';

const PropertyCard = ({ property }) => {
  const { toggleFavorite, favorites } = useData();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [favBusy, setFavBusy] = useState(false);

  const propId = property.id || property._id;
  const isFav = favorites.includes(propId);
  const pricePerSqft = formatPricePerSqft(property.price, property.area);

  const handleFavorite = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (favBusy) return;
    try {
      setFavBusy(true);
      await toggleFavorite(propId);
    } catch {
      // handled gracefully
    } finally {
      setFavBusy(false);
    }
  };

  return (
    <div className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-slate-200/80 flex flex-col h-full">
      {/* Image Header */}
      <Link to={`/property/${propId}`} className="relative aspect-[16/10] overflow-hidden block bg-slate-100">
        <img
          src={
            property.images?.[0] ||
            'https://images.unsplash.com/photo-1600596542815-2a4d9f875528?auto=format&fit=crop&w=800&q=80'
          }
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wide shadow-sm ${
              property.status === 'For Sale'
                ? 'bg-[#005ca8] text-white'
                : 'bg-emerald-600 text-white'
            }`}
          >
            {property.status}
          </span>
          {property.isVerified && (
            <span className="px-2 py-1 rounded-md text-[11px] font-bold bg-white/95 text-emerald-700 flex items-center gap-1 shadow-sm">
              <ShieldCheck size={12} /> Verified
            </span>
          )}
          {property.isFeatured && (
            <span className="px-2 py-1 rounded-md text-[11px] font-bold bg-amber-400 text-slate-900 flex items-center gap-1 shadow-sm">
              <Sparkles size={11} /> Featured
            </span>
          )}
        </div>

        {/* Favorite Button */}
        <button
          onClick={handleFavorite}
          disabled={favBusy}
          title={isFav ? 'Remove from saved' : 'Save property'}
          className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur rounded-full shadow-md hover:bg-white transition-colors"
        >
          <Heart
            size={17}
            className={isFav ? 'fill-rose-500 text-rose-500' : 'text-slate-600'}
          />
        </button>

        {/* Bottom overlay tags */}
        <div className="absolute bottom-3 left-3 right-3 flex justify-between items-center text-white text-xs">
          <span className="px-2 py-0.5 rounded bg-black/50 backdrop-blur-sm font-medium">
            {property.type}
          </span>
          {property.possessionStatus && (
            <span className="px-2 py-0.5 rounded bg-black/50 backdrop-blur-sm font-medium">
              {property.possessionStatus}
            </span>
          )}
        </div>
      </Link>

      {/* Card Body */}
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex items-baseline justify-between gap-2 mb-1.5">
          <p className="text-xl font-extrabold text-[#005ca8]">
            {formatCompactINR(property.price)}
            {property.status === 'For Rent' && (
              <span className="text-xs font-medium text-slate-500">/month</span>
            )}
          </p>
          {pricePerSqft && property.status === 'For Sale' && (
            <span className="text-xs font-medium text-slate-400">{pricePerSqft}</span>
          )}
        </div>

        <Link to={`/property/${propId}`} className="block">
          <h3 className="text-base font-bold text-slate-900 group-hover:text-[#005ca8] transition-colors line-clamp-1">
            {property.title}
          </h3>
        </Link>

        <div className="flex items-center text-slate-500 text-xs mt-1 mb-3">
          <MapPin size={13} className="mr-1 text-slate-400 shrink-0" />
          <span className="line-clamp-1">
            {property.locality ? `${property.locality}, ` : ''}
            {property.location}
          </span>
        </div>

        {/* Highlights row */}
        <div className="grid grid-cols-3 gap-2 py-3 border-y border-slate-100 text-slate-700">
          <div className="flex items-center gap-1.5">
            <Bed size={15} className="text-[#005ca8] shrink-0" />
            <span className="text-xs font-semibold">
              {property.bedrooms > 0 ? `${property.bedrooms} BHK` : 'Commercial'}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Bath size={15} className="text-[#005ca8] shrink-0" />
            <span className="text-xs font-semibold">{property.bathrooms} Baths</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Move size={15} className="text-[#005ca8] shrink-0" />
            <span className="text-xs font-semibold">{property.area} sqft</span>
          </div>
        </div>

        {/* Posted by & CTA */}
        <div className="mt-4 pt-1 flex items-center justify-between gap-3">
          <div className="text-xs text-slate-500">
            <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              {property.postedByType || 'Dealer'}
            </span>
            <span className="font-semibold text-slate-700 line-clamp-1">
              {property.agent?.name || 'RealtyIndosys'}
            </span>
          </div>

          <Link
            to={`/property/${propId}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#005ca8] text-white text-xs font-bold hover:bg-[#004a87] transition-colors shadow-sm shrink-0"
          >
            View Details <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;
