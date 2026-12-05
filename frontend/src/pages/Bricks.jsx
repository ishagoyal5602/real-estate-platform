import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Sparkles, ArrowRight } from 'lucide-react';
import { useData } from '../context/DataContext';
import PropertyCard from '../components/PropertyCard';

const Bricks = () => {
  const { properties } = useData();
  const builderProjects = properties.filter((p) => p.postedByType === 'Builder').slice(0, 3);

  return (
    <div className="min-h-screen bg-[#f4f7fa]">
      <section className="bg-gradient-to-r from-[#0c1e35] to-[#005ca8] text-white py-16 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 text-sky-200 text-xs font-bold mb-4">
            <Sparkles size={14} /> RealtyIndosys Bricks &amp; New Developments
          </div>
          <h1 className="text-3xl md:text-5xl font-extrabold mb-4">
            Upcoming Residential &amp; Commercial Projects
          </h1>
          <p className="text-blue-100 max-w-2xl mx-auto text-sm sm:text-base mb-8">
            Our dedicated RERA-verified New Projects &amp; Fractional Bricks hub is expanding.
            Explore featured builder developments currently available below.
          </p>
          <Link
            to="/properties"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-[#005ca8] font-bold text-sm hover:bg-blue-50 transition"
          >
            <Building2 size={17} /> Browse All Active Properties <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-extrabold text-slate-900">Featured Builder Projects</h2>
          <Link to="/properties" className="text-sm font-bold text-[#005ca8] hover:underline">
            View All
          </Link>
        </div>

        {builderProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {builderProjects.map((p) => (
              <PropertyCard key={p.id || p._id} property={p} />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
            <h3 className="text-xl font-bold text-slate-800 mb-2">New Builder Launches Coming Soon!</h3>
            <p className="text-slate-500 text-sm">
              Check back shortly or browse our verified properties marketplace.
            </p>
          </div>
        )}
      </section>
    </div>
  );
};

export default Bricks;
