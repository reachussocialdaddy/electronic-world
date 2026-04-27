
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Mail } from 'lucide-react';

const NewsletterPopup: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      const hasSeenPopup = localStorage.getItem('hasSeenNewsletterPopup');
      if (!hasSeenPopup) {
        setIsOpen(true);
      }
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    localStorage.setItem('hasSeenNewsletterPopup', 'true');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setIsSubmitted(true);
      setTimeout(() => {
        handleClose();
      }, 2000);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-6">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-lg bg-white rounded-[2.5rem] overflow-hidden shadow-2xl"
          >
            <button 
              onClick={handleClose}
              className="absolute top-6 right-6 text-gray-400 hover:text-black transition-colors z-10"
            >
              <X size={24} />
            </button>

            <div className="flex flex-col md:flex-row">
              <div className="hidden md:block w-1/3 bg-gray-100">
                <img 
                  src="https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?auto=format&fit=crop&q=80&w=1000" 
                  alt="Newsletter" 
                  className="w-full h-full object-cover grayscale"
                />
              </div>
              <div className="p-10 md:p-12 flex-grow text-center md:text-left">
                <div className="w-12 h-12 bg-red-50 text-[#C1272D] rounded-2xl flex items-center justify-center mb-6 mx-auto md:mx-0">
                  <Mail size={24} />
                </div>
                <h2 className="text-3xl font-[900] uppercase tracking-tighter text-gray-900 mb-2">Join the Elite</h2>
                <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.3em] mb-8">Subscribe to receive exclusive offers and early access to new drops.</p>

                {isSubmitted ? (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="py-4 text-green-600 font-black text-[11px] uppercase tracking-widest"
                  >
                    Welcome to the club!
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <input 
                      type="email" 
                      placeholder="Your Email Address" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full bg-gray-50 border border-gray-100 rounded-xl px-6 py-4 text-sm font-bold outline-none focus:border-black transition-all"
                    />
                    <button 
                      type="submit"
                      className="w-full gradient-red text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-red-100 hover:scale-[1.02] transition-transform"
                    >
                      Subscribe Now
                    </button>
                    <button 
                      type="button"
                      onClick={handleClose}
                      className="w-full text-[9px] font-black text-gray-300 hover:text-gray-500 uppercase tracking-widest pt-2"
                    >
                      No thanks, I'll pay full price
                    </button>
                  </form>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default NewsletterPopup;
