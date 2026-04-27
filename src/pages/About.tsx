
import React, { useState, useEffect } from 'react';
import { motion, Variants } from 'framer-motion';
import { supabase } from '@/supabase';
import { Loader2 } from 'lucide-react';

const About: React.FC = () => {
  const [pageData, setPageData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAboutPage = async () => {
      try {
        const { data, error } = await supabase
          .from('information_pages')
          .select('*')
          .eq('slug', 'about')
          .maybeSingle();
        
        if (data) {
          setPageData(data);
        }
      } catch (err) {
        console.error('Error fetching about page:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAboutPage();
  }, []);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 }
    }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { 
        duration: 0.8, 
        ease: [0.22, 1, 0.36, 1] as [number, number, number, number] 
      } 
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#C1272D]" />
      </div>
    );
  }

  const title = pageData?.title || "Defining the Digital Horizon.";
  const content = pageData?.content || "Electronic World isn't just a marketplace; it's a curated ecosystem where high-performance engineering meets luxury aesthetic.";
  const imageUrl = pageData?.image_url || "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=1000";

  return (
    <div className="container mx-auto px-4 md:px-12 py-24">
      <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="max-w-4xl mx-auto text-center space-y-12"
      >
        <motion.span variants={itemVariants} className="text-[#C1272D] text-xs font-bold uppercase tracking-[0.5em] block">Our Mission</motion.span>
        <motion.h1 variants={itemVariants} className="text-5xl md:text-8xl font-black tracking-tighter leading-none uppercase">
          {title.split('.').map((part: string, i: number) => (
            <React.Fragment key={i}>
              {i === 0 ? part : <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C1272D] to-black">.{part}</span>}
              {i === 0 && <br />}
            </React.Fragment>
          ))}
        </motion.h1>
        <div className="text-xl text-gray-400 font-light leading-relaxed prose prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: content }} />
        
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-12 py-24">
          <motion.img 
            whileHover={{ scale: 1.02 }}
            src={imageUrl} 
            alt="Tech" 
            className="rounded-[3rem] grayscale hover:grayscale-0 transition-all duration-700 object-cover w-full h-full shadow-2xl" 
          />
          <div className="flex flex-col justify-center text-left space-y-8">
            <h3 className="text-3xl font-black uppercase">Pure Innovation</h3>
            <p className="text-gray-500 leading-relaxed font-light">
              We source only the most advanced hardware, ensuring that every product in our catalog represents the peak of modern technology. From quantum-scale processing to high-fidelity acoustics, we bring tomorrow to your doorstep today.
            </p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default About;
