
import React from 'react';
import { X, Minus, Plus, ShoppingBag, ArrowRight, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CartItem } from '@/types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  removeFromCart: (id: string) => void;
  updateQuantity: (id: string, q: number) => void;
}

const CartDrawer: React.FC<CartDrawerProps> = ({ isOpen, onClose, cart, removeFromCart, updateQuantity }) => {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-black/20 backdrop-blur-sm z-[60] transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-white z-[70] shadow-2xl transition-transform duration-500 ease-out transform ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-[#C1272D]">
                <ShoppingBag size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">Your Selection</h2>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{cart.length} ITEMS</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2.5 hover:bg-gray-50 rounded-full text-gray-400 transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Items */}
          <div className="flex-grow overflow-y-auto p-6 hide-scrollbar">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                  <ShoppingBag size={32} className="text-gray-200" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Cart is empty</h3>
                <p className="text-gray-400 text-sm mb-10 max-w-[240px]">Explore our catalog to add products to your ecosystem.</p>
                <Link 
                  to="/products" 
                  onClick={onClose}
                  className="px-8 py-3 bg-gray-900 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-[#C1272D] transition-colors"
                >
                  Browse Store
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {cart.map((item) => (
                  <div key={item.id} className="flex gap-4 group">
                    <div className="w-24 h-28 bg-gray-50 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-grow flex flex-col py-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[9px] text-gray-400 font-black uppercase tracking-widest mb-1">{item.brand}</p>
                          <h4 className="text-sm font-bold text-gray-900 line-clamp-1">{item.name}</h4>
                        </div>
                        <button onClick={() => removeFromCart(item.id)} className="p-1.5 text-gray-300 hover:text-red-500 transition-colors">
                          <Trash2 size={16} />
                        </button>
                      </div>
                      <div className="mt-auto flex items-center justify-between">
                        <div className="flex items-center gap-3 border border-gray-100 rounded-lg p-1">
                          <button 
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-all"
                          >
                            <Minus size={14} />
                          </button>
                          <span className="text-xs font-bold w-4 text-center text-gray-900">{item.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded-md transition-all"
                          >
                            <Plus size={14} />
                          </button>
                        </div>
                        <span className="text-sm font-bold text-gray-900">${(item.price * item.quantity).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {cart.length > 0 && (
            <div className="p-8 bg-gray-50 border-t border-gray-100 space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-gray-500 font-medium">Estimated Subtotal</span>
                <span className="text-2xl font-black text-gray-900">${subtotal.toLocaleString()}</span>
              </div>
              <p className="text-[10px] text-gray-400 font-bold text-center uppercase tracking-widest">Global express shipping included</p>
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={onClose}
                  className="w-full bg-white border border-gray-200 py-4 rounded-xl font-bold text-xs uppercase tracking-widest text-gray-600 hover:bg-gray-100 transition-colors shadow-sm"
                >
                  Continue
                </button>
                <Link 
                  to="/checkout" 
                  onClick={onClose}
                  className="w-full gradient-red py-4 rounded-xl font-bold text-xs uppercase tracking-widest text-white flex items-center justify-center gap-2 group shadow-lg shadow-red-200"
                >
                  Checkout
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default CartDrawer;
