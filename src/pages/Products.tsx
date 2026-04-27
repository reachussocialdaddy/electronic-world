
import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, SlidersHorizontal, Search as SearchIcon, Check } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { Product } from '@/types';
import { supabase } from '@/supabase';

interface ProductsProps {
  addToCart: (p: Product) => void;
  toggleWishlist: (id: string) => void;
  wishlist: string[];
}

const Products: React.FC<ProductsProps> = ({ addToCart, toggleWishlist, wishlist }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [dbCategories, setDbCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const categoryFilter = searchParams.get('category') || 'all';
  const searchQuery = searchParams.get('q') || '';
  const [sortBy, setSortBy] = useState('Best selling');
  const [itemsPerPage, setItemsPerPage] = useState('20');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 5000]);
  const [availability, setAvailability] = useState<string[]>([]);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const { data: p, error: pError } = await supabase.from('products').select('*').order('created_at', { ascending: false });
        const { data: c, error: cError } = await supabase.from('categories').select('*').order('sequence', { ascending: true });
        
        if (pError) console.error("Products fetch error:", pError);
        if (cError) console.error("Categories fetch error:", cError);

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
        
        if (c) setDbCategories(c);
      } catch (e) {
        console.error("Products page fetch error:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredProducts = useMemo(() => {
    let result = [...dbProducts];

    if (categoryFilter !== 'all') {
      const targetSlug = categoryFilter.toLowerCase();
      
      // 1. Find the category object from the DB that matches this slug
      const matchedCategory = dbCategories.find(c => {
        const generatedSlug = c.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
        return c.slug === targetSlug || generatedSlug === targetSlug;
      });

      if (matchedCategory) {
        // 2. Filter products by the EXACT category name from the DB object
        result = result.filter(p => p.category === matchedCategory.name);
      } else {
        // 3. Fallback: try to match product category directly by slugifying it
        result = result.filter(p => {
          const pSlug = p.category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
          return pSlug === targetSlug;
        });
      }
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.brand?.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }

    if (availability.length > 0) {
      result = result.filter(p => {
        if (availability.includes('in-stock') && p.stock > 0) return true;
        if (availability.includes('out-of-stock') && p.stock === 0) return true;
        return false;
      });
    }

    result = result.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);

    switch (sortBy) {
      case 'Price, low to high': result.sort((a, b) => a.price - b.price); break;
      case 'Price, high to low': result.sort((a, b) => b.price - a.price); break;
      case 'Alphabetically, A-Z': result.sort((a, b) => a.name.localeCompare(b.name)); break;
      case 'Alphabetically, Z-A': result.sort((a, b) => b.name.localeCompare(a.name)); break;
      default: break;
    }

    return result;
  }, [dbProducts, dbCategories, categoryFilter, searchQuery, sortBy, priceRange, availability]);

  const toggleAvailability = (val: string) => {
    setAvailability(prev => 
      prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]
    );
  };

  return (
    <div className="bg-white min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 md:px-12 py-12">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-16">
          {/* Mobile Filter Toggle */}
          <div className="lg:hidden flex items-center justify-between border-b border-gray-100 pb-4">
            <button 
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest bg-gray-50 px-6 py-3 rounded-xl border border-gray-100"
            >
              <SlidersHorizontal size={14} />
              {showMobileFilters ? 'Hide Filters' : 'Show Filters'}
            </button>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              {filteredProducts.length} Results
            </p>
          </div>

          <aside className={`w-full lg:w-72 flex-shrink-0 ${showMobileFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="lg:sticky lg:top-32 space-y-10 bg-white lg:bg-transparent p-6 lg:p-0 border lg:border-0 border-gray-100 rounded-3xl">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-[11px] font-black uppercase tracking-[0.25em] text-gray-900">Availability</h3>
                </div>
                <div className="space-y-3">
                  {[
                    { id: 'in-stock', label: 'In Stock', count: dbProducts.filter(p => p.stock > 0).length },
                    { id: 'out-of-stock', label: 'Out of Stock', count: dbProducts.filter(p => p.stock === 0).length }
                  ].map((option) => (
                    <button 
                      key={option.id}
                      onClick={() => toggleAvailability(option.id)}
                      className="flex items-center justify-between w-full group py-1"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition-all duration-200 ${availability.includes(option.id) ? 'bg-black border-black text-white' : 'border-gray-200 group-hover:border-gray-400 bg-white'}`}>
                          {availability.includes(option.id) && <Check size={12} strokeWidth={4} />}
                        </div>
                        <span className={`text-[13px] font-medium transition-colors ${availability.includes(option.id) ? 'text-black' : 'text-gray-500 group-hover:text-gray-900'}`}>
                          {option.label}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-gray-300 group-hover:text-gray-500 transition-colors">
                        {option.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-[11px] font-black uppercase tracking-[0.25em] text-gray-900">Price Range</h3>
                </div>
                <div className="space-y-6">
                  <div className="px-1">
                    <input 
                      type="range" 
                      min="0" 
                      max="5000" 
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                      className="w-full h-1 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-black hover:accent-gray-800 transition-all"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 group">
                      <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Minimum</p>
                      <div className="relative flex items-center bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 group-focus-within:border-black group-focus-within:bg-white transition-all duration-200">
                        <span className="text-gray-400 text-sm font-medium mr-1">$</span>
                        <input 
                          type="number" 
                          value={priceRange[0]} 
                          onChange={(e) => setPriceRange([parseInt(e.target.value) || 0, priceRange[1]])}
                          className="w-full text-sm font-bold bg-transparent outline-none text-gray-900" 
                        />
                      </div>
                    </div>
                    <div className="flex-1 group">
                      <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ml-1">Maximum</p>
                      <div className="relative flex items-center bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 group-focus-within:border-black group-focus-within:bg-white transition-all duration-200">
                        <span className="text-gray-400 text-sm font-medium mr-1">$</span>
                        <input 
                          type="number" 
                          value={priceRange[1]} 
                          onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value) || 0])}
                          className="w-full text-sm font-bold bg-transparent outline-none text-gray-900" 
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="pt-4">
                <p className="text-[9px] font-bold text-gray-300 uppercase tracking-widest text-center">
                  Showing {filteredProducts.length} results
                </p>
              </div>
            </div>
          </aside>

          <div className="flex-grow">
            <header className="mb-10">
              <div className="flex items-baseline justify-between mb-8">
                <h1 className="text-3xl md:text-5xl font-black text-gray-900 tracking-tighter uppercase">
                  {categoryFilter === 'all' ? 'Inventory' : categoryFilter.replace(/-/g, ' ')}
                </h1>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Collections / {categoryFilter}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-6 border-y border-gray-50 py-6 mb-12">
                <div className="flex items-center gap-8">
                  <div className="flex items-center gap-3">
                    <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">View</span>
                    <div className="flex border border-gray-100 rounded-lg p-1 bg-gray-50/50">
                      {['12', '20', '40'].map(num => (
                        <button 
                          key={num}
                          onClick={() => setItemsPerPage(num)}
                          className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all ${itemsPerPage === num ? 'bg-white text-black shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3">
                    <span className="text-[9px] font-black uppercase tracking-widest text-gray-400">Sort By</span>
                    <select 
                      value={sortBy} 
                      onChange={(e) => setSortBy(e.target.value)}
                      className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 text-[11px] font-bold outline-none focus:border-black transition-all cursor-pointer"
                    >
                      <option>Best selling</option>
                      <option>Price, low to high</option>
                      <option>Price, high to low</option>
                      <option>Alphabetically, A-Z</option>
                      <option>Alphabetically, Z-A</option>
                    </select>
                  </div>
                </div>
              </div>
            </header>

            {loading ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                  <div key={i} className="aspect-[4/5] bg-gray-50 animate-pulse rounded-2xl"></div>
                ))}
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div 
                  key={`${categoryFilter}-${sortBy}-${priceRange[1]}-${availability.join(',')}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="grid grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12"
                >
                  {filteredProducts.length > 0 ? (
                    filteredProducts.slice(0, parseInt(itemsPerPage)).map((product, idx) => (
                      <ProductCard 
                        key={product.id} 
                        product={product} 
                        addToCart={() => addToCart(product)} 
                        toggleWishlist={toggleWishlist}
                        isWishlisted={wishlist.includes(product.id)}
                        index={idx}
                      />
                    ))
                  ) : (
                    <div className="col-span-full py-32 text-center border-2 border-dashed border-gray-50 rounded-[3rem]">
                      <SearchIcon size={40} className="mx-auto text-gray-100 mb-6" />
                      <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2">No Matches Detected</p>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Products;
