import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin } from 'lucide-react';
import logoImg from '../assets/indosys123.jpg';

const Footer = () => {
  return (
    <footer className="bg-[#0c1e35] text-slate-300 pt-14 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-10 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <img
                src={logoImg}
                alt="RealtyIndosys"
                className="h-9 w-auto rounded bg-white p-0.5 object-contain"
              />
              <span className="text-xl font-extrabold text-white">RealtyIndosys</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Finding you the perfect place to call home with verified listings, transparent
              pricing, and expert local guidance across India&apos;s prime hubs.
            </p>
          </div>

          <div>
            <h4 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">
              Explore Properties
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/properties?status=buy" className="hover:text-white transition-colors">
                  Buy Residential Homes
                </Link>
              </li>
              <li>
                <Link to="/properties?status=rent" className="hover:text-white transition-colors">
                  Rent Apartments &amp; Condos
                </Link>
              </li>
              <li>
                <Link to="/properties?type=Villa" className="hover:text-white transition-colors">
                  Luxury Villas
                </Link>
              </li>
              <li>
                <Link to="/properties?type=Office" className="hover:text-white transition-colors">
                  Commercial &amp; Offices
                </Link>
              </li>
              <li>
                <Link to="/bricks" className="hover:text-white transition-colors">
                  New Projects (Bricks)
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">
              Popular Cities
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/properties?city=Noida%2C%20UP"
                  className="hover:text-white transition-colors"
                >
                  Property in Noida
                </Link>
              </li>
              <li>
                <Link
                  to="/properties?city=Gurugram%2C%20Haryana"
                  className="hover:text-white transition-colors"
                >
                  Property in Gurugram
                </Link>
              </li>
              <li>
                <Link
                  to="/properties?city=Greater%20Noida%2C%20UP"
                  className="hover:text-white transition-colors"
                >
                  Property in Greater Noida
                </Link>
              </li>
              <li>
                <Link
                  to="/properties?city=Delhi%2C%20NCR"
                  className="hover:text-white transition-colors"
                >
                  Property in Delhi NCR
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-4 text-sm uppercase tracking-wider">
              Contact RealtyIndosys
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="text-blue-400 shrink-0" />
                <a href="mailto:admin@realtyindosys.com" className="hover:text-white">
                  admin@realtyindosys.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="text-blue-400 shrink-0" />
                <a href="tel:+919990535239" className="hover:text-white">
                  + 91 987 654 3210
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="text-blue-400 shrink-0 mt-0.5" />
                <span>Sector 62, Noida, Uttar Pradesh, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 gap-4">
          <p>&copy; {new Date().getFullYear()} RealtyIndosys. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/properties" className="hover:text-slate-300">
              Browse Listings
            </Link>
            <Link to="/dashboard" className="hover:text-slate-300">
              Manage Bookings
            </Link>
            <Link to="/login" className="hover:text-slate-300">
              Partner Login
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
