import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import { useData } from '../context/DataContext';
import PropertyCard from '../components/PropertyCard';
import { PROPERTY_TYPES, formatCompactINR } from '../utils/formatters';

const DEFAULT_MAX_PRICE = 50000000;

const Properties = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { properties, cities, isLoading, loadProperties } = useData();
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    type: searchParams.get('type') || 'All',
    minPrice: Number(searchParams.get('minPrice')) || 0,
    maxPrice: Number(searchParams.get('maxPrice')) || DEFAULT_MAX_PRICE,
    beds: searchParams.get('beds') || 'Any',
    city: searchParams.get('city') || 'All',
    status: searchParams.get('status') || 'all',
  });

  const [sortOrder, setSortOrder] = useState('newest');

  // Sync URL query params into filter state when navigating from Navbar/Home
  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      search: searchParams.get('search') || '',
      type: searchParams.get('type') || 'All',
      city: searchParams.get('city') || 'All',
      status: searchParams.get('status') || 'all',
      maxPrice: Number(searchParams.get('maxPrice')) || DEFAULT_MAX_PRICE,
      beds: searchParams.get('beds') || 'Any',
    }));
  }, [searchParams]);

  // Query backend API with active filters
  useEffect(() => {
    const timer = setTimeout(() => {
      loadProperties({
        search: filters.search || undefined,
        type: filters.type !== 'All' ? filters.type : undefined,
        city: filters.city !== 'All' ? filters.city : undefined,
        status: filters.status !== 'all' ? filters.status : undefined,
        minPrice: filters.minPrice > 0 ? filters.minPrice : undefined,
        maxPrice: filters.maxPrice < DEFAULT_MAX_PRICE ? filters.maxPrice : undefined,
        beds: filters.beds !== 'Any' ? filters.beds : undefined,
        sort: sortOrder,
      });
    }, 200);

    return () => clearTimeout(timer);
  }, [filters, sortOrder, loadProperties]);

  const resetFilters = () => {
    const fresh = {
      search: '',
      type: 'All',
      minPrice: 0,
      maxPrice: DEFAULT_MAX_PRICE,
      beds: 'Any',
      city: 'All',
      status: 'all',
    };
    setFilters(fresh);
    setSortOrder('newest');
    setSearchParams({});
  };

  const activeChips = useMemo(() => {
    const chips = [];
    if (filters.status !== 'all') {
      chips.push({
        key: 'status',
        label: filters.status === 'buy' ? 'For Sale' : 'For Rent',
        clear: () => setFilters((f) => ({ ...f, status: 'all' })),
      });
    }
    if (filters.city !== 'All') {
      chips.push({
        key: 'city',
        label: filters.city,
        clear: () => setFilters((f) => ({ ...f, city: 'All' })),
      });
    }
    if (filters.type !== 'All') {
      chips.push({
        key: 'type',
        label: filters.type,
        clear: () => setFilters((f) => ({ ...f, type: 'All' })),
      });
    }
    if (filters.beds !== 'Any') {
      chips.push({
        key: 'beds',
        label: `${filters.beds}+ BHK`,
        clear: () => setFilters((f) => ({ ...f, beds: 'Any' })),
      });
    }
    if (filters.maxPrice < DEFAULT_MAX_PRICE) {
      chips.push({
        key: 'maxPrice',
        label: `Max ${formatCompactINR(filters.maxPrice)}`,
        clear: () => setFilters((f) => ({ ...f, maxPrice: DEFAULT_MAX_PRICE })),
      });
    }
    if (filters.search) {
      chips.push({
        key: 'search',
        label: `"${filters.search}"`,
        clear: () => setFilters((f) => ({ ...f, search: '' })),
      });
    }
    return chips;
  }, [filters]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Page Header */}
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[#005ca8]">
          RealtyIndosys Marketplace
        </p>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mt-1">
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900">
            {filters.status === 'buy'
              ? 'Properties for Sale'
              : filters.status === 'rent'
                ? 'Properties for Rent'
                : 'All Verified Properties'}{' '}
            <span className="text-slate-400 font-semibold text-lg">({properties.length})</span>
          </h1>

          <div className="flex items-center gap-3">
            <button
              className="md:hidden flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm text-sm font-semibold text-slate-700"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter size={16} /> Filters
            </button>

            <select
              aria-label="Sort Properties"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl shadow-sm text-sm font-semibold text-slate-700 outline-none focus:border-[#005ca8]"
            >
              <option value="newest">Sort: Featured &amp; Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="area_desc">Area: Largest First</option>
            </select>
          </div>
        </div>

        {/* Active filter chips */}
        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mt-4">
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                onClick={chip.clear}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#005ca8] border border-blue-200 text-xs font-bold hover:bg-blue-100"
              >
                {chip.label} <X size={13} />
              </button>
            ))}
            <button
              onClick={resetFilters}
              className="text-xs font-bold text-slate-500 hover:text-rose-600 ml-1"
            >
              Clear All
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Filters Sidebar */}
        <aside className={`md:w-72 shrink-0 ${showFilters ? 'block' : 'hidden md:block'}`}>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 sticky top-24">
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <SlidersHorizontal size={17} className="text-[#005ca8]" /> Filters
              </h3>
              <button
                className="text-xs font-bold text-[#005ca8] hover:underline"
                onClick={resetFilters}
              >
                Reset All
              </button>
            </div>

            <div className="space-y-5">
              {/* Keyword */}
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-2">
                  Locality / Keyword
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:border-[#005ca8] outline-none"
                    placeholder="Sector, project, city..."
                  />
                  <Search size={15} className="absolute left-3 top-3 text-slate-400" />
                </div>
              </div>

              {/* Buy / Rent */}
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-2">
                  Looking To
                </label>
                <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl">
                  {[
                    { val: 'all', label: 'Any' },
                    { val: 'buy', label: 'Buy' },
                    { val: 'rent', label: 'Rent' },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setFilters({ ...filters, status: opt.val })}
                      className={`py-1.5 text-xs font-bold rounded-lg transition-all ${
                        filters.status === opt.val
                          ? 'bg-white text-[#005ca8] shadow-sm'
                          : 'text-slate-600'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* City */}
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-2">
                  City
                </label>
                <select
                  value={filters.city}
                  onChange={(e) => setFilters({ ...filters, city: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-sm bg-white outline-none focus:border-[#005ca8]"
                >
                  <option value="All">All Cities</option>
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Property Type */}
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-2">
                  Property Type
                </label>
                <select
                  value={filters.type}
                  onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 rounded-xl text-sm bg-white outline-none focus:border-[#005ca8]"
                >
                  <option value="All">All Types</option>
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {/* Budget */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">
                    Max Budget
                  </label>
                  <span className="text-xs font-extrabold text-[#005ca8]">
                    {filters.maxPrice >= DEFAULT_MAX_PRICE
                      ? 'No Limit'
                      : formatCompactINR(filters.maxPrice)}
                  </span>
                </div>
                <input
                  type="range"
                  min="15000"
                  max={DEFAULT_MAX_PRICE}
                  step="50000"
                  value={filters.maxPrice}
                  onChange={(e) =>
                    setFilters({ ...filters, maxPrice: parseInt(e.target.value, 10) })
                  }
                  className="w-full accent-[#005ca8]"
                />
              </div>

              {/* BHK */}
              <div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide block mb-2">
                  Bedrooms (BHK)
                </label>
                <div className="flex flex-wrap gap-2">
                  {['Any', '1', '2', '3', '4'].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setFilters({ ...filters, beds: num })}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-colors ${
                        String(filters.beds) === num
                          ? 'bg-[#005ca8] text-white border-[#005ca8]'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-[#005ca8]'
                      }`}
                    >
                      {num === 'Any' ? 'Any' : `${num}+ BHK`}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Results Grid */}
        <div className="flex-1">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="h-96 bg-white border border-slate-200 rounded-2xl animate-pulse"
                />
              ))}
            </div>
          ) : properties.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {properties.map((p) => (
                <PropertyCard key={p.id || p._id} property={p} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
              <h3 className="text-lg font-bold text-slate-900">No properties match your filters</h3>
              <p className="text-slate-500 text-sm mt-1 mb-5">
                Try broadening your budget, city, or BHK selection.
              </p>
              <button
                onClick={resetFilters}
                className="px-5 py-2.5 bg-[#005ca8] text-white text-sm font-bold rounded-xl hover:bg-[#004a87]"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Properties;
