
import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, User, Heart } from 'lucide-react';
import { SiteConfigContext } from '@/App';
import { supabase } from '@/supabase';

interface HeaderProps {
  cartCount: number;
  onCartClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ cartCount, onCartClick }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<any[]>([]);
  const { siteConfig } = useContext(SiteConfigContext);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll);
    
    const fetchCategories = async () => {
      try {
        const { data, error } = await supabase.from('categories').select('*').order('sequence', { ascending: true });
        if (error) {
          console.error("Header categories fetch error:", error);
          return;
        }
        if (data) setCategories(data);
      } catch (e) {
        console.error("Header categories fetch error:", e);
      }
    };

    fetchCategories();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const contactPhone = siteConfig?.contact_phone || "905-673-2368";
  const logoUrl = siteConfig?.logo_url;
  const marqueeText = siteConfig?.marquee_text || "ELECTRONIC WORLD YOUR SOLUTION FOR ALL YOUR GADGET NEEDS. ";

  const getSlug = (cat: any) => {
    if (cat.slug) return cat.slug;
    return cat.name.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  return (
    <header className="w-full bg-white z-50">
      {/* Top Scrolling Bar */}
      <div className="bg-[#d3e3fd] text-black py-1.5 px-4 overflow-hidden whitespace-nowrap">
        <div className="inline-block animate-[scroll_50s_linear_infinite] px-4 font-bold text-[9px] uppercase tracking-widest">
          {Array(15).fill(marqueeText).join("   ")}
        </div>
      </div>

      {/* Main Header Area */}
      <div className="bg-white py-2 md:py-4 border-b border-gray-100">
        <div className="max-w-[1440px] mx-auto px-4 md:px-12 flex items-center justify-between gap-4 md:gap-8">
          <Link to="/" className="flex items-center gap-3 md:gap-8 group flex-shrink-0">
            {logoUrl ? (
              <img 
                src={logoUrl} 
                alt="Logo" 
                className="w-10 h-10 md:w-24 md:h-24 object-contain transition-transform duration-500 group-hover:scale-105" 
              />
            ) : (
              <div className="relative w-10 h-10 md:w-16 md:h-16">
                <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full text-[#C1272D]">
                  <circle cx="50" cy="50" r="48" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
                  <path d="M50 10C27.9 10 10 27.9 10 50C10 72.1 27.9 90 50 90C72.1 90 90 72.1 90 50C90 27.9 72.1 10 50 10Z" fill="currentColor" />
                  <text x="50" y="58" textAnchor="middle" fill="white" fontSize="24" fontWeight="900" fontFamily="Lexend">EW</text>
                </svg>
              </div>
            )}
            <div className="flex flex-col">
              <span className="text-lg md:text-4xl font-[900] tracking-tighter text-gray-900 leading-none uppercase">
                {siteConfig?.brand_name || "ELECTRONICS WORLD"}
              </span>
            </div>
          </Link>

          {/* Search Box */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-grow max-w-xl relative mx-4">
            <input 
              type="text" 
              placeholder="Search the store"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border border-gray-200 rounded-full py-3 px-8 pr-14 text-sm focus:border-black transition-all outline-none bg-gray-50/50"
            />
            <button type="submit" className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black">
              <Search size={22} />
            </button>
          </form>

          <div className="flex items-center gap-4 md:gap-10">
            <div className="hidden xl:block text-right">
              <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest">Available 24/7 at</p>
              <p className="text-base font-black text-gray-900 tracking-tight">{contactPhone}</p>
            </div>

            <div className="flex items-center gap-4 md:gap-7">
              <Link to="/account" className="flex flex-col items-center gap-1 group">
                <Heart size={20} className="text-gray-900 group-hover:text-[#C1272D] transition-colors md:w-[22px] md:h-[22px]" />
                <span className="hidden md:block text-[9px] font-bold text-gray-400 group-hover:text-black uppercase tracking-tight">Wish Lists</span>
              </Link>
              <Link to="/account" className="flex flex-col items-center gap-1 group">
                <User size={20} className="text-gray-900 group-hover:text-[#C1272D] transition-colors md:w-[22px] md:h-[22px]" />
                <span className="hidden md:block text-[9px] font-bold text-gray-400 group-hover:text-black uppercase tracking-tight">Sign In</span>
              </Link>
              <button onClick={onCartClick} className="flex flex-col items-center gap-1 group relative">
                <ShoppingBag size={20} className="text-gray-900 group-hover:text-[#C1272D] transition-colors md:w-[22px] md:h-[22px]" />
                {cartCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#C1272D] text-white text-[9px] flex items-center justify-center rounded-full font-black">{cartCount}</span>}
                <span className="hidden md:block text-[9px] font-bold text-gray-400 group-hover:text-black uppercase tracking-tight">Cart</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className={`w-full bg-white border-b border-gray-100 transition-all duration-300 ${isScrolled ? 'fixed top-0 shadow-lg translate-y-0' : 'relative'}`}>
        <div className="max-w-[1440px] mx-auto px-6 md:px-12">
          <nav className="flex items-center gap-8 py-4 overflow-x-auto hide-scrollbar whitespace-nowrap">
            <Link to="/products" className="text-[10px] font-black text-gray-700 hover:text-black uppercase tracking-widest">SHOP ALL</Link>
            {categories.map((cat) => (
              <Link 
                key={cat.id} 
                to={`/products?category=${encodeURIComponent(getSlug(cat))}`} 
                className="text-[10px] font-black uppercase tracking-widest text-gray-700 hover:text-black"
              >
                {cat.name}
              </Link>
            ))}
            <Link to="/admin" className="text-[10px] font-black text-gray-300 hover:text-[#C1272D] uppercase tracking-widest ml-auto">Admin</Link>
          </nav>
        </div>
      </div>

      <style>{`
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </header>
  );
};

export default Header;
