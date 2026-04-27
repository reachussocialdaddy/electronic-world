
import React, { useContext } from 'react';
import { motion, Variants } from 'framer-motion';
import { Send, Mail, Phone, MapPin } from 'lucide-react';
import { SiteConfigContext } from '@/App';

const Contact: React.FC = () => {
  const { siteConfig } = useContext(SiteConfigContext);

  const title = siteConfig?.contact_title || "We're Listening.";
  const description = siteConfig?.contact_description || "Need technical assistance or have inquiries about our premium collections? Our support team is available 24/7.";
  const email = siteConfig?.contact_email || "support@electronicworld.com";
  const phone = siteConfig?.contact_phone || "+1 (800) EW-TECH-X";
  const address = siteConfig?.address || "Innovator Plaza, SF, CA";

  // Explicitly defined as Variants to satisfy Framer Motion's strict property typing
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  // Explicitly defined as Variants to ensure 'ease' string literal is accepted
  const itemVariants: Variants = {
    hidden: { opacity: 0, x: -30 },
    visible: { 
      opacity: 1, 
      x: 0, 
      transition: { 
        duration: 0.8, 
        ease: "easeOut" 
      } 
    }
  };

  return (
    <div className="container mx-auto px-4 md:px-12 py-24">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center max-w-6xl mx-auto">
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="space-y-12"
        >
          <motion.div variants={itemVariants}>
            <span className="text-[#C1272D] text-xs font-bold uppercase tracking-[0.5em] block mb-4">Support Elite</span>
            <h1 className="text-5xl md:text-7xl font-black uppercase tracking-tight leading-none mb-8">
              {title.split(' ').map((word: string, i: number) => (
                <React.Fragment key={i}>
                  {word} {i === 0 && <br />}
                </React.Fragment>
              ))}
            </h1>
            <p className="text-gray-400 text-lg font-light leading-relaxed max-w-md">
              {description}
            </p>
          </motion.div>

          <div className="space-y-8">
            {[
              { icon: Mail, label: "Electronic Support", value: email },
              { icon: Phone, label: "Premium Line", value: phone },
              { icon: MapPin, label: "HQ Location", value: address }
            ].map((item, idx) => (
              <motion.div key={idx} variants={itemVariants} className="flex items-center gap-6 group">
                <div className="w-14 h-14 glass rounded-2xl flex items-center justify-center group-hover:bg-[#C1272D] transition-colors text-gray-900 group-hover:text-white">
                  <item.icon size={24} />
                </div>
                <div>
                  <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">{item.label}</h4>
                  <p className="text-lg font-bold">{item.value}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="glass p-12 rounded-[3rem] space-y-8 relative border border-gray-100 shadow-2xl"
        >
          <div className="absolute -top-12 -right-12 w-32 h-32 gradient-red blur-[80px] -z-1 opacity-20" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Full Name</label>
              <input type="text" className="w-full bg-white/50 border border-gray-200 rounded-xl px-6 py-4 focus:border-[#C1272D] transition-colors outline-none text-gray-900" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Email Address</label>
              <input type="email" className="w-full bg-white/50 border border-gray-200 rounded-xl px-6 py-4 focus:border-[#C1272D] transition-colors outline-none text-gray-900" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Subject</label>
            <input type="text" className="w-full bg-white/50 border border-gray-200 rounded-xl px-6 py-4 focus:border-[#C1272D] transition-colors outline-none text-gray-900" />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Message</label>
            <textarea rows={5} className="w-full bg-white/50 border border-gray-200 rounded-xl px-6 py-4 focus:border-[#C1272D] transition-colors outline-none resize-none text-gray-900" />
          </div>
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full gradient-red py-6 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 transition-all shadow-xl shadow-red-100 text-white"
          >
            <Send size={18} />
            TRANSMIT MESSAGE
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
};

export default Contact;
