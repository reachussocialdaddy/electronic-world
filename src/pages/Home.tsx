
import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import ProductCard from '@/components/ProductCard';
import { Product } from '@/types';
import { supabase } from '@/supabase';
import { SiteConfigContext } from '@/App';

interface HomeProps {
  addToCart: (p: Product) => void;
  toggleWishlist: (id: string) => void;
  wishlist: string[];
}

const Home: React.FC<HomeProps> = ({ addToCart, toggleWishlist, wishlist }) => {
  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const { siteConfig } = useContext(SiteConfigContext);
  
  const slides = (siteConfig?.hero_slides && siteConfig.hero_slides.length > 0) ? siteConfig.hero_slides : [
    { url: "https://vjrqlygzhayqgoxuikbw.supabase.co/storage/v1/object/public/product-images/hero-iphone16.jpg" }
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data: p } = await supabase.from('products').select('*').order('created_at', { ascending: false });
        if (p) {
          const formatted = p.map((item: any) => ({
            ...item,
            id: item.id.toString(),
            price: parseFloat(item.price),
            old_price: item.old_price ? parseFloat(item.old_price) : undefined,
            images: Array.isArray(item.images) ? item.images : [],
            specs: item.specs || {}
          }));
          setDbProducts(formatted);
        }
      } catch (e) {
        console.error("Home data fetch error:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();

    if (slides.length > 1) {
      const interval = setInterval(() => {
        setCurrentSlide(prev => (prev + 1) % slides.length);
      }, 6000);
      return () => clearInterval(interval);
    }
  }, [slides.length]);

  const sections = [
    { 
      title: "NEW RELEASES", 
      filter: (all: Product[]) => all.slice(0, 4)
    },
    { 
      title: "IPHONES & ANDROIDS", 
      filter: (all: Product[]) => all.filter(p => 
        ['iphone', 'samsung', 'pixel', 'phone', 'android'].some(k => 
          p.category.toLowerCase().includes(k) || p.name.toLowerCase().includes(k)
        )
      ).slice(0, 4)
    },
    { 
      title: "LAPTOPS & MACBOOKS", 
      filter: (all: Product[]) => all.filter(p => 
        ['macbook', 'laptop', 'notebook'].some(k => 
          p.category.toLowerCase().includes(k) || p.name.toLowerCase().includes(k)
        )
      ).slice(0, 4)
    },
    { 
      title: "AUDIO & ACCESSORIES", 
      filter: (all: Product[]) => all.filter(p => 
        ['speaker', 'headphone', 'audio', 'airpod', 'accessory', 'watch'].some(k => 
          p.category.toLowerCase().includes(k) || p.name.toLowerCase().includes(k)
        )
      ).slice(0, 4)
    }
  ];

  if (loading) return <div className="h-screen flex items-center justify-center bg-white"><div className="w-8 h-8 border-2 border-[#C1272D] border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="bg-white">
      <section className="relative w-full overflow-hidden bg-black aspect-[16/7] md:aspect-[21/9]">
        <AnimatePresence mode="wait">
          <motion.img 
            key={currentSlide}
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            src={slides[currentSlide]?.url || ''} 
            className="absolute inset-0 w-full h-full object-cover" 
            alt="Hero Slide" 
          />
        </AnimatePresence>
        <div className="absolute inset-0 bg-black/5" />
        {slides.length > 1 && (
          <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-3 z-10">
            {slides.map((_: any, i: number) => (
              <button key={i} onClick={() => setCurrentSlide(i)} className={`w-2 h-2 rounded-full transition-all duration-300 ${currentSlide === i ? 'bg-[#C1272D] w-8' : 'bg-white/40 hover:bg-white/70'}`} />
            ))}
          </div>
        )}
      </section>

      {dbProducts.length === 0 ? (
        <section className="py-32 text-center"><h2 className="text-2xl font-black uppercase">Welcome to Electronic World</h2></section>
      ) : (
        sections.map((section) => {
          const filteredItems = section.filter(dbProducts);
          if (filteredItems.length === 0) return null;
          return (
            <section key={section.title} className="py-12 md:py-24 border-b border-gray-50">
              <div className="max-w-[1440px] mx-auto px-4 md:px-12">
                <div className="text-center mb-10 md:mb-16">
                  <h2 className="text-3xl md:text-5xl font-[900] text-gray-900 tracking-tighter uppercase mb-1">{section.title}</h2>
                  <Link to="/products" className="text-[9px] font-black text-gray-400 hover:text-[#C1272D] uppercase tracking-[0.2em]">SHOP ALL</Link>
                </div>
                {/* Expanded Grid Width from max-w-6xl to max-w-none to make images larger */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-12 max-w-none mx-auto">
                  {filteredItems.map((p, i) => (
                    <ProductCard key={p.id} product={p} addToCart={() => addToCart(p)} toggleWishlist={toggleWishlist} isWishlisted={wishlist.includes(p.id)} index={i} />
                  ))}
                </div>
              </div>
            </section>
          );
        })
      )}

      <section className="py-16 md:py-24 bg-white text-center">
        <h2 className="text-2xl md:text-3xl font-[900] uppercase tracking-tighter mb-12 md:mb-20">Featured Brands</h2>
        <div className="flex flex-wrap items-center justify-center gap-8 md:gap-32 opacity-20 grayscale px-6">
          <img src="https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg" alt="Apple" className="h-8 md:h-10" />
          <img src="https://upload.wikimedia.org/wikipedia/commons/2/24/Samsung_Logo.svg" alt="Samsung" className="h-4 md:h-6" />
          <img src="https://upload.wikimedia.org/wikipedia/commons/0/00/PlayStation_logo.svg" alt="Sony" className="h-6 md:h-8" />
          <img src="https://upload.wikimedia.org/wikipedia/commons/d/d7/Google_logo_%282015%29.svg" alt="Google" className="h-6 md:h-8" />
        </div>
      </section>

      <section className="bg-black py-24 md:py-40 text-white text-center">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl md:text-7xl font-[900] uppercase tracking-tighter mb-4">Subscribe to our newsletter</h2>
          <p className="text-gray-500 text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] md:tracking-[0.4em] mb-8 md:mb-12">Get the latest updates on new products and upcoming sales offers!!</p>
          <div className="relative max-w-2xl mx-auto group">
            <input type="email" placeholder="Enter Your Email Address" className="w-full bg-white px-6 md:px-10 py-4 md:py-6 text-black font-bold outline-none rounded-sm pr-16 md:pr-20 text-sm" />
            <button className="absolute right-4 top-1/2 -translate-y-1/2 text-black hover:text-[#C1272D]"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="md:w-6 md:h-6"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg></button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
