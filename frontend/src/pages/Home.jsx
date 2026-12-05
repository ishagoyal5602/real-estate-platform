import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  ArrowRight,
  Building2,
  Home as HomeIcon,
  Crown,
  Briefcase,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  PlusCircle,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import PropertyCard from '../components/PropertyCard';
import { POPULAR_CITIES, PROPERTY_TYPES } from '../utils/formatters';

const BUDGET_OPTIONS = [
  { label: 'Any Budget', value: '' },
  { label: 'Up to ₹50 Lac', value: '5000000' },
  { label: 'Up to ₹1 Cr', value: '10000000' },
  { label: 'Up to ₹2 Cr', value: '20000000' },
  { label: 'Up to ₹5 Cr', value: '50000000' },
];

const RENT_BUDGET_OPTIONS = [
  { label: 'Any Monthly Rent', value: '' },
  { label: 'Up to ₹25,000', value: '25000' },
  { label: 'Up to ₹50,000', value: '50000' },
  { label: 'Up to ₹1,00,000', value: '100000' },
];

const TYPE_CARDS = [
  { type: 'Apartment', icon: Building2, desc: 'Modern gated community flats & high-rises' },
  { type: 'Villa', icon: Crown, desc: 'Private luxury villas with landscaped lawns' },
  { type: 'House', icon: HomeIcon, desc: 'Independent houses & builder floors' },
  { type: 'Office', icon: Briefcase, desc: 'Grade-A IT parks & commercial suites' },
];

const Home = () => {
  const navigate = useNavigate();
  const { properties, isLoading } = useData();
  const { isAuthenticated } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('buy');
  const [selectedType, setSelectedType] = useState('All');
  const [maxBudget, setMaxBudget] = useState('');

  const featuredProperties = properties.filter((p) => p.isFeatured).slice(0, 6);
  const displayProperties =
    featuredProperties.length > 0 ? featuredProperties : properties.slice(0, 6);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (activeTab === 'commercial') {
      params.set('type', 'Office');
    } else {
      params.set('status', activeTab);
      if (selectedType !== 'All') params.set('type', selectedType);
    }
    if (maxBudget) params.set('maxPrice', maxBudget);
    navigate(`/properties?${params.toString()}`);
  };

  const budgetList = activeTab === 'rent' ? RENT_BUDGET_OPTIONS : BUDGET_OPTIONS;

  return (
    <div className="min-h-screen">
      {/* Hero Section (99acres inspired) */}
      <section className="relative bg-[#0c1e35] pt-14 pb-20 md:pt-20 md:pb-24 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=2000&q=80"
            alt="Real Estate Skyline"
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0c1e35]/85 via-[#0c1e35]/75 to-[#003d73]/90" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-blue-100 text-xs font-semibold mb-5 backdrop-blur-sm"
          >
            <Sparkles size={14} className="text-amber-400" />
            Trusted Real Estate Marketplace across Delhi NCR, Mumbai &amp; Bengaluru
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4"
          >
            Find Your Perfect Space with{' '}
            <span className="text-sky-300">RealtyIndosys</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="text-base sm:text-lg text-blue-100/90 mb-9 max-w-2xl mx-auto"
          >
            Explore verified apartments, luxury villas, independent homes, and commercial offices
            with direct site-visit scheduling.
          </motion.p>

          {/* 99acres-style Tabbed Search Box */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden max-w-4xl mx-auto text-left"
          >
            {/* Search Tabs */}
            <div className="flex border-b border-slate-200 bg-slate-50 px-3 pt-2 gap-1 overflow-x-auto">
              {[
                { id: 'buy', label: 'Buy' },
                { id: 'rent', label: 'Rent' },
                { id: 'commercial', label: 'Commercial' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setMaxBudget('');
                  }}
                  className={`px-5 py-2.5 text-sm font-bold rounded-t-xl transition-all relative ${
                    activeTab === tab.id
                      ? 'bg-white text-[#005ca8] border-t-2 border-x border-t-[#005ca8] border-x-slate-200 -mb-px'
                      : 'text-slate-600 hover:text-[#005ca8]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => navigate('/bricks')}
                className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:text-[#005ca8] flex items-center gap-1.5"
              >
                New Projects
                <span className="px-1.5 py-0.5 text-[10px] rounded bg-amber-100 text-amber-800 font-extrabold">
                  NEW
                </span>
              </button>
            </div>

            {/* Search Inputs */}
            <form onSubmit={handleSearch} className="p-4 flex flex-col md:flex-row gap-3 items-stretch">
              <div className="flex-[1.5] relative">
                <MapPin
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#005ca8]"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="Search city, locality, sector or project..."
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#005ca8]/20 focus:border-[#005ca8] outline-none text-sm font-medium text-slate-900 placeholder-slate-400"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {activeTab !== 'commercial' && (
                <div className="flex-1">
                  <select
                    aria-label="Property Type"
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="w-full h-full px-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 outline-none focus:border-[#005ca8] cursor-pointer"
                  >
                    <option value="All">All Property Types</option>
                    {PROPERTY_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex-1">
                <select
                  aria-label="Budget"
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(e.target.value)}
                  className="w-full h-full px-3.5 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 outline-none focus:border-[#005ca8] cursor-pointer"
                >
                  {budgetList.map((b) => (
                    <option key={b.label} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="bg-[#005ca8] text-white px-7 py-3 rounded-xl font-bold hover:bg-[#004a87] transition-colors flex items-center justify-center gap-2 shadow-md shrink-0"
              >
                <Search size={18} />
                Search
              </button>
            </form>

            {/* Popular Quick Searches */}
            <div className="px-4 pb-3.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-600">Popular:</span>
              {['Noida', 'Gurugram', 'Greater Noida', 'Delhi'].map((city) => (
                <button
                  key={city}
                  type="button"
                  onClick={() => navigate(`/properties?search=${encodeURIComponent(city)}`)}
                  className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-[#005ca8] transition-colors font-medium"
                >
                  {city}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Trust Strip */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: ShieldCheck, title: 'Verified Properties', sub: 'Inspected photos & details' },
            { icon: CheckCircle2, title: 'Direct Site Visits', sub: 'Instant slot scheduling' },
            { icon: Building2, title: 'Top NCR & Metro Hubs', sub: 'Noida, Gurugram, Delhi & more' },
            { icon: PlusCircle, title: 'Free Property Posting', sub: 'List for sale or rent in minutes' },
          ].map((item) => (
            <div key={item.title} className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-blue-50 text-[#005ca8] shrink-0">
                <item.icon size={20} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">{item.title}</p>
                <p className="text-xs text-slate-500">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Popular Cities Strip */}
      <section className="py-12 px-4 max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#005ca8]">
              Explore by Location
            </p>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-1">
              Top Real Estate Destinations
            </h2>
          </div>
          <button
            onClick={() => navigate('/properties')}
            className="text-sm font-bold text-[#005ca8] hover:underline flex items-center gap-1"
          >
            All Cities <ArrowRight size={15} />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {POPULAR_CITIES.map((city) => (
            <button
              key={city.name}
              onClick={() => navigate(`/properties?city=${encodeURIComponent(city.name)}`)}
              className="text-left p-4 rounded-2xl bg-white border border-slate-200 hover:border-[#005ca8] hover:shadow-md transition-all group"
            >
              <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#005ca8] flex items-center justify-center mb-3 group-hover:bg-[#005ca8] group-hover:text-white transition-colors">
                <MapPin size={18} />
              </div>
              <p className="font-bold text-sm text-slate-900 group-hover:text-[#005ca8]">
                {city.label}
              </p>
              <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{city.subtitle}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-10 px-4 max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#005ca8]">
              Handpicked Collection
            </p>
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 mt-1">
              Featured Properties
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Curated homes and investment spaces ready for inspection
            </p>
          </div>
          <button
            onClick={() => navigate('/properties')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-bold text-[#005ca8] hover:border-[#005ca8] transition-colors"
          >
            View All <ArrowRight size={16} />
          </button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="h-96 bg-white border border-slate-200 rounded-2xl animate-pulse"
              />
            ))}
          </div>
        ) : displayProperties.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayProperties.map((property) => (
              <PropertyCard key={property.id || property._id} property={property} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
            <p className="text-slate-600 font-medium">
              No properties available yet. Start the backend and seed sample properties!
            </p>
          </div>
        )}
      </section>

      {/* Browse by Property Type */}
      <section className="py-12 px-4 max-w-7xl mx-auto">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-wider text-[#005ca8]">
            Apartments, Villas &amp; More
          </p>
          <h2 className="text-2xl font-extrabold text-slate-900 mt-1">
            Browse by Property Type
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TYPE_CARDS.map((card) => (
            <button
              key={card.type}
              onClick={() => navigate(`/properties?type=${encodeURIComponent(card.type)}`)}
              className="text-left p-6 rounded-2xl bg-white border border-slate-200 hover:border-[#005ca8] hover:shadow-lg transition-all group"
            >
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[#005ca8] flex items-center justify-center mb-4 group-hover:bg-[#005ca8] group-hover:text-white transition-colors">
                <card.icon size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 group-hover:text-[#005ca8]">
                {card.type}s
              </h3>
              <p className="text-sm text-slate-500 mt-1">{card.desc}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Owner / Agent CTA Section */}
      <section className="bg-gradient-to-r from-[#0c1e35] to-[#005ca8] py-16 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="text-center md:text-left">
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-3">
              Post for Free
            </span>
            <h2 className="text-3xl font-extrabold text-white mb-2">
              Sell or Rent Your Property Faster with RealtyIndosys
            </h2>
            <p className="text-blue-100 max-w-xl text-sm sm:text-base">
              List your apartment, independent house, villa, or commercial office and connect
              directly with verified buyers and tenants.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              onClick={() =>
                navigate(isAuthenticated ? '/dashboard?tab=listings&new=1' : '/register')
              }
              className="bg-white text-[#005ca8] px-7 py-3.5 rounded-xl font-extrabold hover:bg-blue-50 transition-colors shadow-lg"
            >
              Post Property FREE
            </button>
            <button
              onClick={() => navigate('/properties')}
              className="border border-white/40 text-white px-7 py-3.5 rounded-xl font-bold hover:bg-white/10 transition-colors"
            >
              Explore Listings
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
