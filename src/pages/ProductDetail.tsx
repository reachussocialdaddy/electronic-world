
import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronRight, 
  Plus, 
  Minus,
  Star,
  Info,
  Check,
  StarHalf,
  ChevronDown,
  Trash2,
  Flame,
  Eye,
  Truck,
  Maximize2,
  X,
  Search,
  Share2,
  Play,
  Grid,
  ChevronLeft
} from 'lucide-react';
import { Product } from '@/types';
import { supabase } from '@/supabase';

interface ProductDetailProps {
  addToCart: (p: Product, q: number) => void;
  toggleWishlist: (id: string) => void;
  wishlist: string[];
  onVisit: (p: Product) => void;
  recentlyViewed: Product[];
}

const ProductDetail: React.FC<ProductDetailProps> = ({ addToCart, toggleWishlist, wishlist, onVisit }) => {
  const { id } = useParams();
  const [product, setProduct] = useState<any | null>(null);
  const [frequentlyBought, setFrequentlyBought] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'additional' | 'reviews'>('description');
  const [selectedImage, setSelectedImage] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [selectedStorage, setSelectedStorage] = useState('');
  const [selectedColor, setSelectedColor] = useState<any>(null);

  // Review form state
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);

  // Dynamic Sold Status Logic
  const soldStatus = useMemo(() => {
    if (!id) return '';
    const seed = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const count = (seed % 5) + 2;
    const timeValue = (seed % 23) + 1;
    return `${count} sold in last ${timeValue} hours`;
  }, [id]);

  // Fake Live Viewers Logic - Dynamic per session/load
  const liveViewers = useMemo(() => {
    return Math.floor(Math.random() * 8) + 2; // Random number between 2 and 9
  }, [id]);

  useEffect(() => {
    let isMounted = true;
    const fetchProduct = async () => {
      if (!id) return;
      setLoading(true);
      
      try {
        const { data, error } = await supabase.from('products').select('*').eq('id', id).maybeSingle();
        
        if (data && isMounted) {
          const p = data as any;
          const formatted = {
            ...p,
            id: String(p.id),
            price: parseFloat(p.price) || 0,
            old_price: p.old_price ? parseFloat(p.old_price) : undefined,
            images: Array.isArray(p.images) ? p.images : [p.image].filter(Boolean)
          };
          setProduct(formatted);
          onVisit(formatted);
          
          if (p.specs?.storage?.length) setSelectedStorage(p.specs.storage[0]);
          
          const colors = p.specs?.colors || [];
          if (colors.length) {
            setSelectedColor(colors[0]);
          }

          let query = supabase.from('products').select('*');
          if (p.related_product_ids && p.related_product_ids.length > 0) {
            query = query.in('id', p.related_product_ids);
          } else {
            query = query.or('category.ilike.%accessory%,category.ilike.%watch%,category.ilike.%earphone%,category.ilike.%cover%').limit(6);
          }
          
          const { data: acc } = await query;
          if (acc && isMounted) {
            setFrequentlyBought(acc.map((item: any) => ({
              ...item,
              id: String(item.id),
              price: parseFloat(item.price) || 0,
              old_price: item.old_price ? parseFloat(item.old_price) : undefined,
              images: Array.isArray(item.images) ? item.images : [item.image].filter(Boolean)
            })));
          }
        }
      } catch (err) {
        console.error("Product detail fetch error:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchProduct();
    return () => { isMounted = false; };
  }, [id, onVisit]);

  const images = useMemo(() => {
    if (!product) return [];
    const baseImages = [product.image, ...(product.images || [])];
    return Array.from(new Set(baseImages)).filter(Boolean);
  }, [product]);

  const nextImage = () => setSelectedImage(prev => (prev + 1) % images.length);
  const prevImage = () => setSelectedImage(prev => (prev - 1 + images.length) % images.length);

  if (loading) return (
    <div className="h-[80vh] flex flex-col items-center justify-center bg-white">
      <div className="w-10 h-10 border-2 border-[#C1272D] border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (!product) return (
    <div className="p-32 text-center space-y-4">
      <h2 className="text-2xl font-black">Item Not Found</h2>
      <Link to="/products" className="text-red-600 font-bold underline uppercase text-xs">Return to Inventory</Link>
    </div>
  );

  return (
    <div className="bg-white min-h-screen">
      <nav className="max-w-[1440px] mx-auto px-4 md:px-12 py-4 md:py-6 flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-50 overflow-x-auto whitespace-nowrap hide-scrollbar">
        <Link to="/" className="hover:text-black transition-colors">Home</Link>
        <ChevronRight size={10} className="flex-shrink-0" />
        <Link to="/products" className="hover:text-black transition-colors">Inventory</Link>
        <ChevronRight size={10} className="flex-shrink-0" />
        <span className="text-gray-900 truncate">{product.name}</span>
      </nav>

      <div className="max-w-[1440px] mx-auto px-4 md:px-12 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-20">
          <div className="lg:col-span-7">
            <div className="flex flex-col md:flex-row gap-6 sticky top-32">
              <div className="hidden md:flex flex-col gap-3 w-20 flex-shrink-0">
                {images.map((img, idx) => (
                  <button 
                    key={idx} 
                    onClick={() => setSelectedImage(idx)} 
                    className={`aspect-square border rounded-md p-1 overflow-hidden transition-all ${selectedImage === idx ? 'border-black' : 'border-gray-100 hover:border-gray-300'}`}
                  >
                    <img src={img} className="w-full h-full object-contain mix-blend-multiply" />
                  </button>
                ))}
              </div>
              <div 
                className="flex-grow relative bg-white border border-gray-100 rounded-lg overflow-hidden aspect-square flex items-center justify-center p-4 cursor-zoom-in group"
                onClick={() => setIsLightboxOpen(true)}
              >
                {product.old_price && product.old_price > product.price && (
                  <div className="absolute top-6 left-6 bg-[#C1272D] text-white text-[9px] font-black px-3 py-1 uppercase tracking-widest rounded-sm z-10">Sale!</div>
                )}
                
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors z-0 flex items-center justify-center">
                   <Maximize2 className="text-black opacity-0 group-hover:opacity-100 transition-opacity" size={32} strokeWidth={1.5} />
                </div>

                <AnimatePresence mode="wait">
                  <motion.img 
                    key={selectedImage} 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    exit={{ opacity: 0 }} 
                    src={images[selectedImage]} 
                    className="max-h-full max-w-full object-contain mix-blend-multiply transition-transform duration-500 hover:scale-105 relative z-10" 
                  />
                </AnimatePresence>

                {/* Mobile Navigation Arrows */}
                <div className="md:hidden absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-4 z-20 pointer-events-none">
                   <button onClick={(e) => { e.stopPropagation(); prevImage(); }} className="p-2 bg-white/80 rounded-full shadow-lg pointer-events-auto">
                     <ChevronLeft size={20} />
                   </button>
                   <button onClick={(e) => { e.stopPropagation(); nextImage(); }} className="p-2 bg-white/80 rounded-full shadow-lg pointer-events-auto">
                     <ChevronRight size={20} />
                   </button>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <div className="mb-2">
              <h1 className="text-3xl font-bold text-gray-900 mb-1">{product.name}</h1>
              <div className="flex items-center gap-2 text-[#EF4444]">
                <Flame size={14} className="fill-current" />
                <span className="text-sm font-medium">{soldStatus}</span>
              </div>
            </div>

            <div className="flex items-center gap-4 mb-8">
              <span className="text-2xl font-black text-gray-900">
                ${product.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
              {product.old_price && product.old_price > product.price && (
                <span className="text-gray-400 line-through text-lg font-medium">
                  ${product.old_price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              )}
            </div>

            <div className="space-y-10">
              {/* Dynamic Color Selection "Boxes" with Names */}
              <div className="space-y-6">
                <p className="text-[11px] font-black uppercase tracking-widest text-gray-900">
                  AVAILABLE COLORS <span className="text-red-600 font-black ml-1">*</span>
                </p>
                <div className="flex flex-wrap gap-6">
                  {(product.specs?.colors || []).map((colorObj: any, idx: number) => (
                    <button 
                      key={idx} 
                      onClick={() => setSelectedColor(colorObj)}
                      className="flex flex-col items-center gap-2 group outline-none"
                    >
                      <div 
                        className={`w-11 h-11 rounded-lg border-2 transition-all flex items-center justify-center shadow-sm ${selectedColor?.name === colorObj.name ? 'border-black scale-105 ring-2 ring-black/5' : 'border-gray-100 hover:border-gray-300'}`}
                        style={{ backgroundColor: colorObj.hex }}
                      >
                         {selectedColor?.name === colorObj.name && (
                            <div className={`w-2.5 h-2.5 rounded-full ${['#ffffff', '#fff', '#FFFFFF', '#fcfcfc'].includes(colorObj.hex?.toLowerCase()) ? 'bg-black' : 'bg-white'}`} />
                         )}
                      </div>
                      <span className={`text-[8px] font-black uppercase tracking-[0.1em] transition-colors ${selectedColor?.name === colorObj.name ? 'text-black' : 'text-gray-400 group-hover:text-gray-600'}`}>
                        {colorObj.name}
                      </span>
                    </button>
                  ))}
                  {(!product.specs?.colors || product.specs.colors.length === 0) && (
                    <div className="text-[10px] text-gray-300 font-bold uppercase border-b border-gray-100 pb-1">Standard Edition</div>
                  )}
                </div>
              </div>

              {/* Storage Buttons */}
              {product.specs?.storage && product.specs.storage.length > 0 && (
                <div className="space-y-4">
                  <p className="text-[11px] font-black uppercase tracking-widest text-gray-900">Storage <span className="text-red-600 font-black">*</span></p>
                  <div className="flex flex-wrap gap-2">
                    {product.specs.storage.map((cap: string) => (
                      <button 
                        key={cap} 
                        onClick={() => setSelectedStorage(cap)}
                        className={`px-6 py-2 border text-[11px] font-black rounded-sm uppercase tracking-widest transition-all ${selectedStorage === cap ? 'bg-black text-white border-black' : 'bg-white text-gray-400 border-gray-200 hover:border-black hover:text-black'}`}
                      >
                        {cap}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity & Cart */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4">
                <div className="flex items-center border border-gray-200 rounded-sm overflow-hidden justify-between sm:justify-start">
                  <button onClick={() => setQuantity(q => Math.max(1, q-1))} className="p-3.5 hover:bg-gray-50 text-gray-400 transition-colors"><Minus size={14}/></button>
                  <input type="text" readOnly value={quantity} className="w-12 text-center text-sm font-black bg-transparent outline-none" />
                  <button onClick={() => setQuantity(q => q+1)} className="p-3.5 hover:bg-gray-50 text-gray-400 transition-colors"><Plus size={14}/></button>
                </div>
                <button 
                  onClick={() => addToCart(product, quantity)}
                  className="flex-grow bg-[#111] hover:bg-black text-white px-8 py-4 rounded-sm font-black text-[11px] uppercase tracking-[0.2em] transition-all shadow-lg shadow-gray-200"
                >
                  Add to cart
                </button>
              </div>

              {/* PayPal Integration Mock */}
              <div className="pt-2">
                <button className="w-full bg-[#FFB11B] py-4 rounded-sm flex items-center justify-center hover:opacity-90 transition-all shadow-lg shadow-yellow-50">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" className="h-5" alt="PayPal" />
                </button>
              </div>

              <div className="pt-6 border-t border-gray-50">
                <div className="flex flex-col gap-3 mb-6">
                  <div className="flex items-center gap-2.5 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                    <Eye size={14} className="text-gray-400" />
                    <span>{liveViewers} customers are viewing this product</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                    <Truck size={14} className="text-gray-400" />
                    <span>Free Shipping across Canada</span>
                  </div>
                </div>
                
                <div className="text-[10px] text-gray-400 font-black uppercase tracking-widest leading-relaxed">
                  <p>SKU: EW-{String(product.id).substring(0, 5).toUpperCase()}</p>
                  <p className="mt-1">Category: <span className="text-[#C1272D] hover:underline cursor-pointer">{product.category}</span></p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lightbox Effect */}
        <AnimatePresence>
          {isLightboxOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex flex-col md:flex-row overflow-hidden"
              onClick={() => setIsLightboxOpen(false)}
            >
              {/* Top Controls Overlay */}
              <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-[120]" onClick={(e) => e.stopPropagation()}>
                <div className="text-white/60 text-[11px] font-black uppercase tracking-[0.3em]">
                  {selectedImage + 1} / {images.length} • {product.name}
                </div>
                <div className="flex items-center gap-2">
                   <button className="p-3 text-white hover:bg-white/10 rounded-full transition-all"><Search size={20} /></button>
                   <button className="p-3 text-white hover:bg-white/10 rounded-full transition-all"><Share2 size={20} /></button>
                   <button className="p-3 text-white hover:bg-white/10 rounded-full transition-all"><Play size={20} /></button>
                   <button className="p-3 text-white hover:bg-white/10 rounded-full transition-all"><Maximize2 size={20} /></button>
                   <button className="p-3 text-white hover:bg-white/10 rounded-full transition-all"><Grid size={20} /></button>
                   <button 
                     onClick={() => setIsLightboxOpen(false)}
                     className="p-3 text-white hover:bg-white/10 rounded-full transition-all ml-4"
                   >
                    <X size={28} />
                   </button>
                </div>
              </div>

              {/* Main Display Area */}
              <div className="flex-grow flex items-center justify-center p-12 relative">
                 <button 
                   onClick={(e) => { e.stopPropagation(); prevImage(); }}
                   className="absolute left-8 p-4 text-white hover:text-[#C1272D] transition-colors z-[110]"
                 >
                   <ChevronLeft size={60} strokeWidth={1} />
                 </button>

                 <motion.div 
                   className="w-full h-full max-w-5xl max-h-[85vh] bg-white rounded-xl shadow-2xl flex items-center justify-center p-12 relative overflow-hidden"
                   onClick={(e) => e.stopPropagation()}
                   initial={{ scale: 0.9, opacity: 0 }}
                   animate={{ scale: 1, opacity: 1 }}
                 >
                   <AnimatePresence mode="wait">
                     <motion.img 
                        key={selectedImage}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.05 }}
                        transition={{ duration: 0.4 }}
                        src={images[selectedImage]} 
                        className="max-w-full max-h-full object-contain mix-blend-multiply transition-transform duration-700 hover:scale-110" 
                      />
                   </AnimatePresence>
                 </motion.div>

                 <button 
                   onClick={(e) => { e.stopPropagation(); nextImage(); }}
                   className="absolute right-8 p-4 text-white hover:text-[#C1272D] transition-colors z-[110]"
                 >
                   <ChevronRight size={60} strokeWidth={1} />
                 </button>
              </div>

              {/* Sidebar Thumbnails as requested in screen shot */}
              <div 
                className="hidden md:flex w-28 bg-black/40 border-l border-white/5 flex-col gap-4 p-5 overflow-y-auto hide-scrollbar z-[105]"
                onClick={(e) => e.stopPropagation()}
              >
                {images.map((img, idx) => (
                  <button 
                    key={idx} 
                    onClick={() => setSelectedImage(idx)}
                    className={`aspect-square rounded-lg overflow-hidden border-2 transition-all p-1 bg-white ${selectedImage === idx ? 'border-[#C1272D] scale-105 shadow-xl' : 'border-white/10 opacity-50 hover:opacity-100'}`}
                  >
                    <img src={img} className="w-full h-full object-contain mix-blend-multiply" alt="" />
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Frequently Bought Together */}
        <div className="mt-20 md:mt-32">
          <div className="border-b border-gray-100 mb-8 md:mb-12">
            <h3 className="text-lg md:text-xl font-black text-gray-900 pb-4 inline-block border-b-2 border-black -mb-[2px] uppercase tracking-tighter">Frequently Bought Together</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-8">
            {frequentlyBought.map(p => (
              <div key={p.id} className="group flex flex-col h-full bg-white border border-transparent hover:border-gray-100 p-2 transition-all">
                <div className="relative aspect-square mb-4 bg-white flex items-center justify-center p-3 overflow-hidden rounded-xl border border-gray-50">
                   {p.old_price && p.old_price > p.price && (
                     <div className="absolute top-2 left-2 bg-[#C1272D] text-white text-[7px] font-black px-2 py-0.5 uppercase tracking-widest rounded-sm z-10">Sale!</div>
                   )}
                  <Link to={`/product/${p.id}`} className="w-full h-full">
                    <img src={p.image} className="w-full h-full object-contain mix-blend-multiply group-hover:scale-110 transition-transform duration-500" />
                  </Link>
                </div>
                <Link to={`/product/${p.id}`} className="text-[11px] font-black text-gray-900 mb-2 truncate leading-tight hover:text-[#C1272D] transition-colors uppercase tracking-tight">{p.name}</Link>
                <div className="flex items-center gap-2 mb-4">
                  {p.old_price && <span className="text-[10px] text-gray-300 line-through font-bold">${p.old_price.toFixed(2)}</span>}
                  <span className="text-[12px] font-black text-gray-900">${p.price.toFixed(2)}</span>
                </div>
                <button 
                  onClick={() => addToCart(p, 1)}
                  className="mt-auto w-full bg-gray-50 hover:bg-black hover:text-white py-2.5 rounded-sm text-[9px] font-black uppercase tracking-widest transition-all"
                >
                  Add to cart
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Tabbed Content */}
        <div className="mt-20 md:mt-32">
          <div className="flex items-center gap-6 md:gap-10 border-b border-gray-100 mb-8 md:mb-12 overflow-x-auto hide-scrollbar">
            {[
              { id: 'description', label: 'Description' },
              { id: 'additional', label: 'Additional information' },
              { id: 'reviews', label: 'Reviews (0)' }
            ].map(tab => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`pb-4 text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] md:tracking-[0.3em] transition-all relative whitespace-nowrap ${activeTab === tab.id ? 'text-black' : 'text-gray-300 hover:text-gray-600'}`}
              >
                {tab.label}
                {activeTab === tab.id && <motion.div layoutId="tab-underline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-black" />}
              </button>
            ))}
          </div>

          <div className="min-h-[300px] md:min-h-[400px]">
            <AnimatePresence mode="wait">
              {activeTab === 'description' && (
                <motion.div 
                  key="desc"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-12"
                >
                  <div className="prose prose-sm max-w-none">
                    <h4 className="text-xl font-bold text-gray-900 mb-6 uppercase tracking-tight">Product Overview</h4>
                    <p className="text-gray-500 text-sm leading-relaxed mb-12 max-w-4xl whitespace-pre-wrap">
                      {product.description || `Experience the next generation of performance with the all-new ${product.name}. Designed for those who demand excellence.`}
                    </p>
                    
                    <div className="border border-gray-100 rounded-sm overflow-hidden bg-white shadow-sm overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[600px]">
                        <tbody>
                          {[
                            ['Cell Phone Model Series', product.name],
                            ['Expandable Storage Type', product.specs?.expandable || 'None'],
                            ['Front Camera Auto Focus', 'Yes'],
                            ['Removable Battery', 'No'],
                            ['Screen Technology', 'Retina LTPO'],
                            ['Fingerprint Sensor', 'FaceID / In-Display'],
                            ['Device Colour', selectedColor?.name || 'Standard Edition'],
                            ['Dual SIM Capability', 'Yes'],
                            ['Wireless Charging', 'Yes (MagSafe Compatible)'],
                            ['Sync & Charge Cable Type', 'USB Type-C'],
                            ['Operating System', product.category.toLowerCase().includes('iphone') ? 'iOS 18+' : 'Android 15+']
                          ].map(([label, value], i) => (
                            <tr key={label} className={i % 2 === 0 ? 'bg-gray-50/50' : 'bg-white'}>
                              <td className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-gray-900 border-r border-gray-100 w-1/3">{label}</td>
                              <td className="px-8 py-5 text-[11px] font-medium text-gray-500">{value}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'additional' && (
                <motion.div 
                  key="add"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <div className="max-w-4xl prose prose-sm">
                    <h4 className="text-xl font-bold text-gray-900 mb-6 uppercase tracking-tight">Additional Details</h4>
                    {product.additional_info ? (
                      <p className="text-gray-500 text-sm leading-relaxed whitespace-pre-wrap">{product.additional_info}</p>
                    ) : (
                      <div className="bg-gray-50 p-16 rounded-3xl text-center border-2 border-dashed border-gray-100">
                        <Info size={32} className="mx-auto text-gray-300 mb-6" />
                        <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.3em]">Supplementary details and regulatory data not provided for this model.</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === 'reviews' && (
                <motion.div 
                  key="rev"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <div className="max-w-5xl space-y-12">
                    <div className="space-y-4">
                      <h4 className="text-2xl font-bold text-gray-900">Reviews</h4>
                      <p className="text-gray-600 text-sm">There are no reviews yet.</p>
                    </div>

                    <div className="space-y-8 pt-8 border-t border-gray-100">
                      <div>
                        <h5 className="text-lg font-bold text-gray-900 mb-2">Be the first to review "{product.name}"</h5>
                        <p className="text-gray-500 text-sm">Your email address will not be published. Required fields are marked *</p>
                      </div>

                      <div className="space-y-8">
                        <div className="space-y-3">
                          <label className="text-sm font-bold text-gray-900">Your rating *</label>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button 
                                key={star} 
                                type="button" 
                                onMouseEnter={() => setHoveredRating(star)}
                                onMouseLeave={() => setHoveredRating(0)}
                                onClick={() => setRating(star)}
                                className="text-gray-300 hover:scale-110 transition-transform"
                              >
                                <Star 
                                  size={20} 
                                  className={(hoveredRating || rating) >= star ? 'fill-yellow-400 text-yellow-400' : ''} 
                                />
                              </button>
                            ))}
                          </div>
                        </div>

                        <form className="space-y-6 max-w-4xl" onSubmit={(e) => e.preventDefault()}>
                          <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-900">Your review *</label>
                            <textarea 
                              rows={6}
                              placeholder="Good quality."
                              className="w-full border border-gray-200 rounded-md p-4 text-sm focus:border-black outline-none bg-white transition-all resize-none"
                              required
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-900">Sample comments</label>
                            <div className="relative">
                              <select className="w-full border border-gray-200 rounded-md p-4 text-sm appearance-none outline-none focus:border-black transition-all bg-white">
                                <option>Select a sample comment...</option>
                                <option>Very satisfied with the product.</option>
                                <option>Fast shipping and great quality.</option>
                                <option>Highly recommend this store!</option>
                              </select>
                              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                <ChevronDown size={18} />
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                            <div className="space-y-2">
                              <label className="text-sm font-bold text-gray-900">Name *</label>
                              <input 
                                type="text" 
                                className="w-full border border-gray-200 rounded-md p-4 text-sm focus:border-black outline-none bg-white transition-all"
                                required
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-sm font-bold text-gray-900">Email *</label>
                              <input 
                                type="email" 
                                className="w-full border border-gray-200 rounded-md p-4 text-sm focus:border-black outline-none bg-white transition-all"
                                required
                              />
                            </div>
                          </div>

                          <div className="flex items-center gap-3 pt-4">
                            <input type="checkbox" id="save-info" className="w-4 h-4 rounded border-gray-300 accent-black" />
                            <label htmlFor="save-info" className="text-sm text-gray-500">
                              Save my name, email, and website in this browser for the next time I comment.
                            </label>
                          </div>

                          <div className="pt-6">
                            <button 
                              type="submit" 
                              className="bg-gray-100 hover:bg-black hover:text-white text-gray-900 px-10 py-4 rounded-sm font-bold text-sm uppercase tracking-widest transition-all"
                            >
                              Submit
                            </button>
                          </div>
                        </form>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
