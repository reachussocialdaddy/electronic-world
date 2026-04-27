import React, { useState, useEffect, useCallback, createContext } from 'react';
import { HashRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import Header from '@/components/Header';
import MobileNav from '@/components/MobileNav';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import NewsletterPopup from '@/components/NewsletterPopup';
import Home from '@/pages/Home';
import Products from '@/pages/Products';
import ProductDetail from '@/pages/ProductDetail';
import Checkout from '@/pages/Checkout';
import Account from '@/pages/Account';
import About from '@/pages/About';
import Contact from '@/pages/Contact';
import Admin from '@/pages/Admin';
import InformationPage from '@/pages/InformationPage';
import { Product, CartItem } from '@/types';
import { supabase } from '@/supabase';

// Context for Dynamic Site Configuration
export const SiteConfigContext = createContext<any>(null);

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const AdminShortcut = () => {
  const navigate = useNavigate();
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        navigate('/admin');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);
  return null;
};

// Component to handle conditional rendering of Header/Footer
const LayoutWrapper: React.FC<{ 
  children: React.ReactNode, 
  cartCount: number, 
  onCartClick: () => void 
}> = ({ children, cartCount, onCartClick }) => {
  const location = useLocation();
  const isAdminPage = location.pathname.startsWith('/admin');

  return (
    <div className="flex flex-col min-h-screen">
      {!isAdminPage && <Header cartCount={cartCount} onCartClick={onCartClick} />}
      
      <main className={`flex-grow ${!isAdminPage ? 'pb-20 md:pb-0' : ''}`}>
        {children}
      </main>

      {!isAdminPage && <Footer />}
      {!isAdminPage && <MobileNav cartCount={cartCount} onCartClick={onCartClick} />}
      <NewsletterPopup />
    </div>
  );
};

const App: React.FC = () => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);
  const [siteConfig, setSiteConfig] = useState<any>(null);
  const [isConfigLoaded, setIsConfigLoaded] = useState(false);

  // Fetch Site Settings
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const { data, error } = await supabase
          .from('site_settings')
          .select('value')
          .eq('id', 'general')
          .maybeSingle();
        
        if (data) {
          setSiteConfig(data.value);
        } else if (error) {
          console.error("Config fetch error:", error);
        }
      } catch (e) {
        console.error("Connectivity issue:", e);
      } finally {
        setIsConfigLoaded(true);
      }
    };
    fetchConfig();
  }, []);

  const addToCart = (product: Product, quantity: number = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { ...product, quantity }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) return removeFromCart(productId);
    setCart(prev =>
      prev.map(item => (item.id === productId ? { ...item, quantity } : item))
    );
  };

  const toggleWishlist = (productId: string) => {
    setWishlist(prev =>
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
  };

  const trackRecentlyViewed = useCallback((product: Product) => {
    if (!product) return;
    setRecentlyViewed(prev => {
      const filtered = prev.filter(p => p.id !== product.id);
      return [product, ...filtered].slice(0, 10);
    });
  }, []);

  if (!isConfigLoaded) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-[#C1272D] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-[10px] font-bold tracking-[0.3em] uppercase text-gray-400">Loading Experience...</p>
        </div>
      </div>
    );
  }

  return (
    <SiteConfigContext.Provider value={{ siteConfig, setSiteConfig }}>
      <Router>
        <ScrollToTop />
        <AdminShortcut />
        <LayoutWrapper cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)} onCartClick={() => setIsCartOpen(true)}>
          <Routes>
            <Route index element={<Home addToCart={addToCart} toggleWishlist={toggleWishlist} wishlist={wishlist} />} />
            <Route path="admin" element={<Admin />} />
            <Route path="products" element={<Products addToCart={addToCart} toggleWishlist={toggleWishlist} wishlist={wishlist} />} />
            <Route path="product/:id" element={<ProductDetail addToCart={addToCart} toggleWishlist={toggleWishlist} wishlist={wishlist} onVisit={trackRecentlyViewed} recentlyViewed={recentlyViewed} />} />
            <Route path="checkout" element={<Checkout cart={cart} />} />
            <Route path="account" element={<Account />} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="info/:slug" element={<InformationPage />} />
            <Route path="*" element={<div className="h-[60vh] flex items-center justify-center font-bold uppercase tracking-widest text-gray-400">404 | Page Not Found</div>} />
          </Routes>
        </LayoutWrapper>

        <CartDrawer 
          isOpen={isCartOpen} 
          onClose={() => setIsCartOpen(false)} 
          cart={cart} 
          removeFromCart={removeFromCart} 
          updateQuantity={updateQuantity} 
        />
      </Router>
    </SiteConfigContext.Provider>
  );
};

export default App;
