
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/supabase';
import { motion } from 'framer-motion';
import { ChevronRight, Loader2 } from 'lucide-react';

const InformationPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [page, setPage] = useState<{ title: string; content: string; image_url?: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPage = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('information_pages')
          .select('title, content, image_url')
          .eq('slug', slug)
          .maybeSingle();

        if (data) {
          setPage(data);
        } else {
          setPage(null);
        }
      } catch (err) {
        console.error('Error fetching page:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPage();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#C1272D]" />
      </div>
    );
  }

  if (!page) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <h1 className="text-2xl font-black uppercase tracking-widest text-gray-900">Page Not Found</h1>
        <Link to="/" className="text-sm font-bold text-[#C1272D] hover:underline uppercase tracking-widest">Back to Home</Link>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-[1440px] mx-auto px-6 md:px-12 py-12 md:py-24"
    >
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-8 md:mb-12">
        <Link to="/" className="hover:text-black transition-colors">Home</Link>
        <ChevronRight size={10} />
        <span className="text-black">{page.title}</span>
      </nav>

      <div className="max-w-4xl">
        <h1 className="text-4xl md:text-6xl font-black text-gray-900 mb-12 uppercase tracking-tighter leading-none">
          {page.title}
        </h1>

        {page.image_url && (
          <div className="mb-12 rounded-[2.5rem] overflow-hidden aspect-video shadow-2xl">
            <img src={page.image_url} className="w-full h-full object-cover" alt={page.title} />
          </div>
        )}
        
        <div 
          className="prose prose-lg max-w-none text-gray-600 leading-relaxed font-medium
            prose-headings:text-gray-900 prose-headings:font-black prose-headings:uppercase prose-headings:tracking-tight
            prose-p:mb-6 prose-strong:text-gray-900
            prose-ul:list-disc prose-ul:pl-6 prose-ul:mb-6
            prose-li:mb-2"
          dangerouslySetInnerHTML={{ __html: page.content }}
        />
      </div>
    </motion.div>
  );
};

export default InformationPage;
