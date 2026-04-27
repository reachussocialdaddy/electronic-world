
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Grid, ShoppingBag, User, Heart } from 'lucide-react';

interface MobileNavProps {
  cartCount: number;
  onCartClick: () => void;
}

const MobileNav: React.FC<MobileNavProps> = ({ cartCount, onCartClick }) => {
  const location = useLocation();

  const navItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: Grid, label: 'Shop', path: '/products' },
    { icon: Heart, label: 'Wishlist', path: '/account' },
    { icon: User, label: 'Account', path: '/account' },
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-3 z-50 flex items-center justify-between shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        return (
          <Link 
            key={item.label} 
            to={item.path} 
            className={`flex flex-col items-center gap-1 transition-colors ${isActive ? 'text-[#C1272D]' : 'text-gray-400'}`}
          >
            <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
            <span className="text-[9px] font-black uppercase tracking-tight">{item.label}</span>
          </Link>
        );
      })}
      <button 
        onClick={onCartClick}
        className="flex flex-col items-center gap-1 text-gray-400 relative"
      >
        <ShoppingBag size={20} />
        {cartCount > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#C1272D] text-white text-[8px] flex items-center justify-center rounded-full font-black">
            {cartCount}
          </span>
        )}
        <span className="text-[9px] font-black uppercase tracking-tight">Cart</span>
      </button>
    </div>
  );
};

export default MobileNav;
