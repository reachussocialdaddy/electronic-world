
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Lock, 
  CreditCard, 
  Truck, 
  Info, 
  Search, 
  ChevronDown, 
  MapPin, 
  ShoppingBag,
  ExternalLink
} from 'lucide-react';
import { CartItem } from '@/types';
import { supabase } from '@/supabase';

interface CheckoutProps {
  cart: CartItem[];
}

const Checkout: React.FC<CheckoutProps> = ({ cart }) => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState<'ship' | 'pickup'>('ship');
  
  // Controlled form state
  const [formData, setFormData] = useState({
    email: '',
    country: 'Canada',
    firstName: '',
    lastName: '',
    company: '',
    address: '',
    apartment: '',
    city: '',
    province: 'Ontario',
    postalCode: '',
    phone: '',
    saveInfo: false,
    useShippingAsBilling: true,
    cardName: ''
  });

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const taxes = subtotal * 0.05; // 5% estimate
  const total = subtotal + taxes;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setFormData(prev => ({ ...prev, [name]: val }));
  };

  const handlePayNow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setIsSubmitting(true);
    try {
      // Sending all order fields to Supabase 'orders' table
      const { data, error } = await supabase
        .from('orders')
        .insert([
          {
            email: formData.email,
            delivery_method: deliveryMethod,
            country: formData.country,
            first_name: formData.firstName,
            last_name: formData.lastName,
            company: formData.company,
            address: deliveryMethod === 'pickup' ? '150 Lakeshore Rd W Unit 108, Mississauga, ON L5H 3R2, Canada' : formData.address,
            apartment: formData.apartment,
            city: deliveryMethod === 'pickup' ? 'Mississauga' : formData.city,
            province: deliveryMethod === 'pickup' ? 'Ontario' : formData.province,
            postal_code: deliveryMethod === 'pickup' ? 'L5H 3R2' : formData.postalCode,
            phone: formData.phone,
            total_amount: total,
            items: cart.map(item => ({
              id: item.id,
              name: item.name,
              quantity: item.quantity,
              price: item.price
            })),
            status: 'pending',
            created_at: new Date().toISOString()
          }
        ]);

      if (error) throw error;

      alert("Order processed successfully! Thank you for shopping with Electronic World.");
      navigate('/');
    } catch (error: any) {
      console.error('Supabase Connectivity Error:', error);
      alert("Database error: " + (error.message || "Failed to transmit order details. Please check your Supabase table configuration."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Simplified Checkout Header */}
      <header className="border-b border-gray-100 py-6 px-4 md:px-12 bg-white">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between">
          <div className="w-10"></div> {/* Spacer */}
          <Link to="/" className="flex flex-col items-center gap-1">
             <div className="w-10 h-10 gradient-red rounded-lg flex items-center justify-center text-white font-black text-xl">
              EW
            </div>
          </Link>
          <Link to="/" className="text-gray-900">
            <ShoppingBag size={20} />
          </Link>
        </div>
      </header>

      <div className="max-w-[1100px] mx-auto flex flex-col lg:flex-row">
        
        {/* Right Column: Order Summary (Mobile First) */}
        <aside className="lg:hidden bg-gray-50 p-6 border-b border-gray-100">
          <div className="flex items-center justify-between" onClick={() => {}}>
            <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
              <ShoppingBag size={18} />
              <span>Show order summary</span>
              <ChevronDown size={16} />
            </div>
            <span className="text-lg font-black text-gray-900">${total.toFixed(2)}</span>
          </div>
        </aside>

        {/* Left Column: Checkout Form */}
        <div className="lg:w-[60%] p-6 md:p-12 md:pr-16 order-2 lg:order-1">
          <form onSubmit={handlePayNow} className="space-y-10">
            
            {/* Express Checkout */}
            <div className="space-y-4">
              <p className="text-center text-[10px] font-bold text-gray-400 uppercase tracking-widest">Express checkout</p>
              <button type="button" className="w-full bg-black text-white py-3.5 rounded flex items-center justify-center gap-2 hover:opacity-90 transition-all">
                <span className="font-bold italic">G</span> Pay
              </button>
              <div className="relative flex items-center py-4">
                <div className="flex-grow border-t border-gray-100"></div>
                <span className="flex-shrink mx-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">OR</span>
                <div className="flex-grow border-t border-gray-100"></div>
              </div>
            </div>

            {/* Contact Section */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">Contact</h2>
                <Link to="/account" className="text-xs font-bold text-gray-500 hover:text-black underline">Sign in</Link>
              </div>
              <input 
                type="email" 
                name="email"
                placeholder="Email" 
                required
                value={formData.email}
                onChange={handleInputChange}
                className="w-full border border-gray-200 rounded-md px-4 py-3 text-sm focus:border-black outline-none"
              />
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox" 
                  name="saveInfo"
                  checked={formData.saveInfo}
                  onChange={handleInputChange}
                  className="w-4 h-4 accent-black" 
                />
                <span className="text-xs text-gray-600">Email me with news and offers</span>
              </label>
            </section>

            {/* Delivery Section */}
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-gray-900">Delivery</h2>
              <div className="border border-gray-200 rounded-md overflow-hidden">
                <button 
                  type="button"
                  onClick={() => setDeliveryMethod('ship')}
                  className={`w-full flex items-center justify-between p-4 text-sm font-medium border-b border-gray-100 transition-colors ${deliveryMethod === 'ship' ? 'bg-gray-50' : 'bg-white'}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${deliveryMethod === 'ship' ? 'border-black' : 'border-gray-300'}`}>
                      {deliveryMethod === 'ship' && <div className="w-2 h-2 rounded-full bg-black"></div>}
                    </div>
                    <span>Ship</span>
                  </div>
                  <Truck size={18} className="text-gray-400" />
                </button>
                <button 
                  type="button"
                  onClick={() => setDeliveryMethod('pickup')}
                  className={`w-full flex items-center justify-between p-4 text-sm font-medium transition-colors ${deliveryMethod === 'pickup' ? 'bg-gray-50' : 'bg-white'}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${deliveryMethod === 'pickup' ? 'border-black' : 'border-gray-300'}`}>
                      {deliveryMethod === 'pickup' && <div className="w-2 h-2 rounded-full bg-black"></div>}
                    </div>
                    <span>Pick up</span>
                  </div>
                  <MapPin size={18} className="text-gray-400" />
                </button>
              </div>

              {/* Conditional Pick Up Address */}
              {deliveryMethod === 'pickup' && (
                <div className="p-6 bg-gray-50 border border-gray-100 rounded-md space-y-3 mt-4 animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="flex items-start gap-3">
                    <MapPin size={20} className="text-[#C1272D] mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest text-gray-400 mb-1">Pick up point</p>
                      <p className="text-sm font-bold text-gray-900 leading-relaxed">150 Lakeshore Rd W Unit 108,<br />Mississauga, ON L5H 3R2, Canada</p>
                    </div>
                  </div>
                  <a 
                    href="https://maps.app.goo.gl/kwLNwi6FHhTeDMXf9" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#C1272D] hover:text-black transition-colors pt-3 border-t border-gray-200 w-full"
                  >
                    View on Google Maps
                    <ExternalLink size={12} />
                  </a>
                </div>
              )}

              {/* Shipping Fields - Only show if not picking up */}
              {deliveryMethod === 'ship' && (
                <div className="space-y-4 pt-4 animate-in fade-in duration-300">
                  <div className="relative">
                    <select 
                      name="country"
                      value={formData.country}
                      onChange={handleInputChange}
                      className="w-full border border-gray-200 rounded-md px-4 py-3 text-sm focus:border-black outline-none appearance-none bg-white"
                    >
                      <option>Canada</option>
                      <option>United States</option>
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <input 
                      type="text" 
                      name="firstName"
                      placeholder="First name" 
                      required
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className="w-full border border-gray-200 rounded-md px-4 py-3 text-sm focus:border-black outline-none" 
                    />
                    <input 
                      type="text" 
                      name="lastName"
                      placeholder="Last name" 
                      required
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className="w-full border border-gray-200 rounded-md px-4 py-3 text-sm focus:border-black outline-none" 
                    />
                  </div>

                  <input 
                    type="text" 
                    name="company"
                    placeholder="Company (optional)" 
                    value={formData.company}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 rounded-md px-4 py-3 text-sm focus:border-black outline-none" 
                  />

                  <div className="relative">
                    <input 
                      type="text" 
                      name="address"
                      placeholder="Address" 
                      required
                      value={formData.address}
                      onChange={handleInputChange}
                      className="w-full border border-gray-200 rounded-md px-4 py-3 text-sm focus:border-black outline-none" 
                    />
                    <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  </div>

                  <input 
                    type="text" 
                    name="apartment"
                    placeholder="Apartment, suite, etc. (optional)" 
                    value={formData.apartment}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 rounded-md px-4 py-3 text-sm focus:border-black outline-none" 
                  />

                  <div className="grid grid-cols-3 gap-4">
                    <input 
                      type="text" 
                      name="city"
                      placeholder="City" 
                      required
                      value={formData.city}
                      onChange={handleInputChange}
                      className="w-full border border-gray-200 rounded-md px-4 py-3 text-sm focus:border-black outline-none" 
                    />
                    <div className="relative">
                      <select 
                        name="province"
                        value={formData.province}
                        onChange={handleInputChange}
                        className="w-full border border-gray-200 rounded-md px-4 py-3 text-sm focus:border-black outline-none appearance-none bg-white"
                      >
                        <option>Province</option>
                        <option>Ontario</option>
                        <option>Quebec</option>
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                    </div>
                    <input 
                      type="text" 
                      name="postalCode"
                      placeholder="Postal code" 
                      required
                      value={formData.postalCode}
                      onChange={handleInputChange}
                      className="w-full border border-gray-200 rounded-md px-4 py-3 text-sm focus:border-black outline-none" 
                    />
                  </div>
                </div>
              )}

              {/* Always show phone field */}
              <div className="relative mt-4">
                <input 
                  type="tel" 
                  name="phone"
                  placeholder="Phone" 
                  required
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full border border-gray-200 rounded-md px-4 py-3 text-sm focus:border-black outline-none" 
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                  <Info size={16} />
                </div>
              </div>
            </section>

            {/* Payment Section */}
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-gray-900">Payment</h2>
              <p className="text-[11px] text-gray-400 font-bold uppercase tracking-widest">All transactions are secure and encrypted.</p>
              
              <div className="border border-gray-200 rounded-md overflow-hidden bg-white">
                <div className="p-4 flex items-center justify-between border-b border-gray-100 bg-gray-50">
                  <span className="text-sm font-bold">Credit card</span>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-5 bg-gray-200 rounded text-[8px] flex items-center justify-center font-bold">VISA</div>
                    <div className="w-8 h-5 bg-gray-200 rounded text-[8px] flex items-center justify-center font-bold">MC</div>
                    <div className="w-8 h-5 bg-gray-200 rounded text-[8px] flex items-center justify-center font-bold">AMEX</div>
                    <span className="text-[10px] text-gray-400">+4</span>
                  </div>
                </div>
                
                <div className="p-4 space-y-4">
                  <div className="relative">
                    <input type="text" placeholder="Card number" className="w-full border border-gray-200 rounded-md px-4 py-3 text-sm focus:border-black outline-none" />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                      <Lock size={16} />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" placeholder="Expiration date (MM / YY)" className="w-full border border-gray-200 rounded-md px-4 py-3 text-sm focus:border-black outline-none" />
                    <div className="relative">
                      <input type="text" placeholder="Security code" className="w-full border border-gray-200 rounded-md px-4 py-3 text-sm focus:border-black outline-none" />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                        <Info size={16} />
                      </div>
                    </div>
                  </div>
                  
                  <input 
                    type="text" 
                    name="cardName"
                    placeholder="Name on card" 
                    value={formData.cardName}
                    onChange={handleInputChange}
                    className="w-full border border-gray-200 rounded-md px-4 py-3 text-sm focus:border-black outline-none" 
                  />
                  
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input 
                      type="checkbox" 
                      name="useShippingAsBilling"
                      checked={formData.useShippingAsBilling}
                      onChange={handleInputChange}
                      className="w-4 h-4 accent-black" 
                    />
                    <span className="text-xs text-gray-600">Use shipping address as billing address</span>
                  </label>
                </div>
              </div>
            </section>

            {/* Final Action */}
            <div className="pt-6 space-y-6">
               <button 
                type="submit"
                disabled={isSubmitting || cart.length === 0}
                className="w-full gradient-red py-4 rounded-md text-white font-black text-xs uppercase tracking-[0.2em] transition-all hover:opacity-90 shadow-xl shadow-red-100 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  'Pay now'
                )}
              </button>
              
              <div className="flex justify-center border-t border-gray-100 pt-8">
                <Link to="/about" className="text-[10px] font-bold text-gray-400 hover:text-black underline underline-offset-4 uppercase tracking-widest">Privacy policy</Link>
              </div>
            </div>
          </form>
        </div>

        {/* Right Column: Order Summary (Sticky on Desktop) */}
        <aside className="hidden lg:block lg:w-[40%] bg-gray-50 p-6 md:p-12 md:pl-16 border-l border-gray-100 lg:sticky lg:top-0 lg:h-screen overflow-y-auto hide-scrollbar order-1 lg:order-2">
          <div className="space-y-8 max-w-sm">
            
            {/* Items List */}
            <div className="space-y-4">
              {cart.map(item => (
                <div key={item.id} className="flex items-center gap-4">
                  <div className="relative w-16 h-16 bg-white border border-gray-200 rounded-md p-1">
                    <img src={item.image} alt={item.name} className="w-full h-full object-contain mix-blend-multiply" />
                    <span className="absolute -top-2 -right-2 w-5 h-5 bg-gray-900 text-white text-[10px] flex items-center justify-center rounded-full font-bold">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex-grow min-w-0">
                    <h4 className="text-xs font-bold text-gray-900 truncate">{item.name}</h4>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{item.specs?.Storage || 'Standard'}</p>
                  </div>
                  <span className="text-xs font-bold text-gray-900">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* Calculations */}
            <div className="space-y-4 pt-6 border-t border-gray-200">
              <div className="flex justify-between text-xs font-medium text-gray-600">
                <span>Subtotal • {cart.reduce((s, i) => s + i.quantity, 0)} items</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs font-medium text-gray-600">
                <span>Shipping</span>
                <span className="text-[10px] uppercase font-bold text-gray-400">
                  {deliveryMethod === 'pickup' ? 'Free Pick up' : 'Enter shipping address'}
                </span>
              </div>
              <div className="flex justify-between text-xs font-medium text-gray-600">
                <div className="flex items-center gap-1.5">
                  <span>Estimated taxes</span>
                  <Info size={12} className="text-gray-400" />
                </div>
                <span>${taxes.toFixed(2)}</span>
              </div>
              
              <div className="flex justify-between items-end pt-4">
                <span className="text-base font-bold text-gray-900">Total</span>
                <div className="text-right">
                  <span className="text-[10px] text-gray-400 font-bold mr-2">CAD</span>
                  <span className="text-xl font-black text-gray-900">${total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </aside>

      </div>
    </div>
  );
};

export default Checkout;
