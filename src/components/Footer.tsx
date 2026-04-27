
import React, { useContext, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Youtube, Phone, Mail, MapPin } from 'lucide-react';
import { SiteConfigContext } from '@/App';
import { supabase } from '@/supabase';

const Footer: React.FC = () => {
  const { siteConfig } = useContext(SiteConfigContext);
  const [categories, setCategories] = useState<any[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data, error } = await supabase.from('categories').select('*').order('sequence', { ascending: true });
        if (error) {
          console.error("Footer categories fetch error:", error);
          return;
        }
        if (data) setCategories(data);
      } catch (e) {
        console.error("Footer categories fetch error:", e);
      }
    };

    fetchCategories();
  }, []);

  const getSlug = (cat: any) => {
    if (cat.slug) return cat.slug;
    return cat.name.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const address = siteConfig?.address || "Unit #1E36,#1E37 and #1E38, 7215 Goreway Dr, Mississauga, ON L4T 2T9";
  const phone = siteConfig?.contact_phone || "905-673-2368";
  const email = siteConfig?.contact_email || "info@cellmart.store";
  const fb = siteConfig?.facebook_url || "#";
  const ig = siteConfig?.instagram_url || "#";
  const yt = siteConfig?.youtube_url || "#";
  const copyright = siteConfig?.footer_copyright || "© 2025 Cellmart All Rights Reserved.";
  const paymentLogos = siteConfig?.payment_logos || [
    { url: "https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg", alt: "Visa", height: "h-2.5" },
    { url: "https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg", alt: "Mastercard", height: "h-4" },
    { url: "https://upload.wikimedia.org/wikipedia/commons/3/30/American_Express_logo.svg", alt: "Amex", height: "h-4" },
    { url: "https://upload.wikimedia.org/wikipedia/commons/5/57/Discover_Card_logo.svg", alt: "Discover", height: "h-3" },
    { url: "https://upload.wikimedia.org/wikipedia/commons/b/b7/PayPal_logo.svg", alt: "PayPal", height: "h-3.5" },
    { url: "https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg", alt: "Apple Pay", height: "h-3.5" },
    { url: "https://upload.wikimedia.org/wikipedia/commons/c/c5/Interac_logo.svg", alt: "Interac", height: "h-3.5" },
    { url: "https://upload.wikimedia.org/wikipedia/commons/0/06/Shopify_logo.svg", alt: "Shopify", height: "h-4", is_dark: true }
  ];

  return (
    <footer className="bg-[#000000] pt-24 pb-0">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-24">
          {/* Contact Details */}
          <div>
            <h4 className="text-[14px] font-[900] uppercase tracking-[0.1em] mb-10 !text-white">CONTACT DETAILS</h4>
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <MapPin size={18} className="text-white mt-1 flex-shrink-0" />
                <p className="text-[13px] font-medium text-white leading-relaxed">{address}</p>
              </div>
              <div className="flex items-center gap-4">
                <Phone size={18} className="text-white flex-shrink-0" />
                <p className="text-[13px] font-medium text-white">Call us at <span className="underline underline-offset-4">{phone}</span></p>
              </div>
              <div className="flex items-center gap-4">
                <Mail size={18} className="text-white flex-shrink-0" />
                <p className="text-[13px] font-medium text-white underline underline-offset-4">{email}</p>
              </div>
              <div className="flex items-center gap-4 pt-4">
                <a href={fb} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-black transition-all">
                  <Facebook size={18} />
                </a>
                <a href={ig} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-black transition-all">
                  <Instagram size={18} />
                </a>
                <a href={yt} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-black transition-all">
                   <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.03 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.9-.32-1.98-.23-2.81.36-.54.4-.89.98-1.03 1.64-.17.47-.12.99.12 1.45.35.82 1.17 1.43 2.06 1.5 1.15.14 2.4-.42 2.89-1.46.11-.25.15-.52.17-.78-.02-3.56-.03-7.12-.03-10.68z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          {/* Information */}
          <div>
            <h4 className="text-[14px] font-[900] uppercase tracking-[0.1em] mb-10 !text-white">INFORMATION</h4>
            <ul className="space-y-4">
              {[
                { name: 'Shipping & Returns', slug: 'shipping-returns' },
                { name: 'Terms & Conditions', slug: 'terms-conditions' },
                { name: 'Payment Methods', slug: 'payment-methods' },
                { name: 'FAQ', slug: 'faq' }
              ].map(item => (
                <li key={item.slug}>
                  <Link 
                    to={`/info/${item.slug}`} 
                    className="text-[13px] font-medium text-white hover:text-gray-300 transition-colors tracking-wide"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-[14px] font-[900] uppercase tracking-[0.1em] mb-10 !text-white">CUSTOMER SERVICE</h4>
            <ul className="space-y-4">
              <li><Link to="/contact" className="text-[13px] font-medium text-white hover:text-gray-300 transition-colors tracking-wide">Contact Us</Link></li>
              <li><Link to="/about" className="text-[13px] font-medium text-white hover:text-gray-300 transition-colors tracking-wide">About Us</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-[14px] font-[900] uppercase tracking-[0.1em] mb-10 !text-white">CATEGORIES</h4>
            <ul className="space-y-4">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link 
                    to={`/products?category=${encodeURIComponent(getSlug(cat))}`} 
                    className="text-[13px] font-medium text-white hover:text-gray-300 transition-colors tracking-wide"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="bg-white py-4">
        <div className="max-w-[1440px] mx-auto px-6 md:px-12 flex flex-col md:flex-row items-center justify-between gap-8">
          <p className="text-[14px] font-medium text-black">
            {copyright}
          </p>
          <div className="flex flex-wrap items-center justify-center md:justify-end gap-3 md:gap-4">
            {paymentLogos.map((logo: any, idx: number) => (
              <div key={idx} className={`${logo.is_dark ? 'bg-[#593cfb]' : 'bg-white'} border border-gray-200 px-3 py-1.5 rounded h-8 flex items-center justify-center`}>
                <img src={logo.url} alt={logo.alt} className={`${logo.height || 'h-4'} ${logo.is_dark ? 'brightness-0 invert' : ''}`} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
