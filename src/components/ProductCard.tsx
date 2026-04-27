
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  addToCart: (product: Product) => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: boolean;
  index?: number;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, toggleWishlist, isWishlisted, index = 0 }) => {
  const [isHovered, setIsHovered] = useState(false);
  const isSoldOut = product.stock <= 0;
  const hasSale = product.old_price && product.old_price > product.price;

  const productColors = product.specs?.colors || [];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      className="group bg-white p-2 flex flex-col items-center h-full relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Badges - Top Left */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5 pointer-events-none">
        {hasSale && (
          <span className="bg-[#C1272D] text-white text-[9px] font-black px-2.5 py-1 uppercase tracking-widest rounded-sm shadow-sm">
            Sale
          </span>
        )}
        {isSoldOut && (
          <span className="bg-gray-100 text-gray-500 text-[9px] font-black px-2.5 py-1 uppercase tracking-widest rounded-sm border border-gray-200">
            Sold Out
          </span>
        )}
      </div>

      <div className="relative w-full aspect-[4/5] md:aspect-square mb-6 overflow-hidden flex items-center justify-center p-1 md:p-2">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <img 
            src={product.image} 
            alt={product.name}
            className={`w-full h-full object-contain mix-blend-multiply transition-transform duration-700 ease-out ${isHovered ? 'scale-110' : 'scale-100'}`}
          />
        </Link>

        <button 
          onClick={(e) => { e.preventDefault(); toggleWishlist(product.id); }}
          className={`absolute top-2 right-2 p-2 rounded-full bg-white/50 backdrop-blur-md md:bg-transparent transition-all ${isWishlisted ? 'text-[#C1272D]' : 'text-gray-300 hover:text-black hover:scale-110'}`}
        >
          <Heart size={20} fill={isWishlisted ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="flex flex-col items-center text-center w-full px-2">
        {/* Dynamic Color Dots */}
        <div className="flex justify-center gap-1.5 mb-4">
          {productColors.length > 0 ? (
            productColors.slice(0, 4).map((c, i) => (
              <div 
                key={i} 
                className="w-2 h-2 rounded-full border border-gray-100 transition-transform" 
                style={{ backgroundColor: c.hex }}
              />
            ))
          ) : (
            <div className="w-2 h-2 rounded-full bg-gray-200" />
          )}
        </div>

        <Link to={`/product/${product.id}`} className="text-[14px] font-bold text-gray-900 hover:text-[#C1272D] transition-colors mb-2 uppercase tracking-tight leading-tight line-clamp-2 min-h-[3rem] flex items-center justify-center">
          {product.name}
        </Link>

        <div className="flex flex-col items-center gap-1 mt-1">
          <div className="flex items-center gap-3">
             {hasSale && (
              <span className="text-[12px] text-gray-300 line-through font-bold">
                ${product.old_price?.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </span>
            )}
            <span className={`text-[15px] font-black ${hasSale ? 'text-[#C1272D]' : 'text-gray-900'}`}>
              ${product.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
