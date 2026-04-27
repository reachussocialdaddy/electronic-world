
import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/supabase';
import { 
  Package, 
  Grid, 
  Settings, 
  Trash2, 
  Edit,
  Plus,
  Save,
  Image as ImageIcon,
  Upload,
  Loader2,
  X,
  Check,
  Link as LinkIcon,
  AlignLeft,
  Info as InfoIcon,
  Palette,
  Phone,
  Mail,
  MapPin,
  Facebook,
  Instagram,
  Youtube,
  Type,
  Layers,
  Hash,
  ShoppingBag,
  Users,
  ChevronDown,
  Eye,
  Globe
} from 'lucide-react';

const Admin: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'products' | 'categories' | 'settings' | 'orders' | 'customers' | 'info_pages'>('products');
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [infoPages, setInfoPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const multiFileInputRef = useRef<HTMLInputElement>(null);
  const categoryFileInputRef = useRef<HTMLInputElement>(null);
  const bannerFileInputRef = useRef<HTMLInputElement>(null);
  const logoFileInputRef = useRef<HTMLInputElement>(null);
  const pageFileInputRef = useRef<HTMLInputElement>(null);

  const [settings, setSettings] = useState<any>({
    brand_name: '',
    logo_url: '',
    contact_phone: '',
    marquee_text: '',
    hero_slides: [],
    about_title: '',
    about_content: '',
    contact_title: '',
    contact_description: '',
    contact_email: '',
    address: '',
    facebook_url: '',
    instagram_url: '',
    youtube_url: '',
    footer_copyright: '',
    payment_logos: []
  });

  const [newCategory, setNewCategory] = useState({ name: '', image: '', sequence: 0 });
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);

  const [newProduct, setNewProduct] = useState({
    name: '',
    brand: '',
    category: '',
    price: 0,
    old_price: 0,
    image: '',
    images: [] as string[],
    description: '',
    additional_info: '',
    stock: 0,
    is_trending: false,
    specs: {
      colors: [] as { name: string, hex: string }[]
    },
    related_product_ids: [] as string[]
  });
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [relatedIdsInput, setRelatedIdsInput] = useState('');

  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [newPage, setNewPage] = useState({ title: '', slug: '', content: '', image_url: '' });

  const fetchData = async () => {
    setLoading(true);
    console.log("Fetching data from Supabase...");
    try {
      const { data: p, error: pError } = await supabase.from('products').select('*').order('created_at', { ascending: false });
      const { data: c, error: cError } = await supabase.from('categories').select('*').order('sequence', { ascending: true });
      const { data: o, error: oError } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
      const { data: s, error: sError } = await supabase.from('site_settings').select('value').eq('id', 'general').maybeSingle();
      const { data: ip, error: ipError } = await supabase.from('information_pages').select('*').order('title', { ascending: true });
      
      if (pError) console.error("Products fetch error:", pError);
      if (cError) console.error("Categories fetch error:", cError);
      if (oError) console.error("Orders fetch error:", oError);
      if (sError) console.error("Settings fetch error:", sError);
      if (ipError) console.error("Info pages fetch error:", ipError);

      if (p) setProducts(p);
      if (c) setCategories(c);
      if (o) setOrders(o);
      if (s && s.value) setSettings({ ...settings, ...s.value });
      if (ip) setInfoPages(ip);
    } catch (err) {
      console.error("Data fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const compressImage = async (file: File): Promise<Blob | File> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Max dimensions
          const MAX_WIDTH = 1920;
          const MAX_HEIGHT = 1080;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);

          canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve(blob);
              } else {
                resolve(file);
              }
            },
            'image/jpeg',
            0.8 // 80% quality
          );
        };
      };
    });
  };

  const uploadImage = async (file: File): Promise<string | null> => {
    try {
      // Compress image if it's larger than 2MB
      let fileToUpload: File | Blob = file;
      if (file.size > 2 * 1024 * 1024) {
        fileToUpload = await compressImage(file);
      }

      const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'dugyah6pu';
      const apiKey = import.meta.env.VITE_CLOUDINARY_API_KEY || '224685516394853';
      const apiSecret = import.meta.env.VITE_CLOUDINARY_API_SECRET || '8hLd6zNSl8AW8akG0Fq0bnY8sMs';

      const timestamp = Math.round(new Date().getTime() / 1000);
      
      // Generate signature using Web Crypto API
      const signatureString = `timestamp=${timestamp}${apiSecret}`;
      const msgUint8 = new TextEncoder().encode(signatureString);
      const hashBuffer = await crypto.subtle.digest('SHA-1', msgUint8);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const signature = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

      const formData = new FormData();
      formData.append('file', fileToUpload);
      formData.append('api_key', apiKey);
      formData.append('timestamp', timestamp.toString());
      formData.append('signature', signature);

      const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Cloudinary upload failed');
      }

      const data = await response.json();
      return data.secure_url;
    } catch (error: any) {
      console.error('Upload error:', error);
      setMessage({ type: 'error', text: `Upload error: ${error.message || 'Unknown error'}` });
      return null;
    }
  };

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading('product');
    const url = await uploadImage(file);
    if (url) setNewProduct(prev => ({ ...prev, image: url }));
    setUploading(null);
  };

  const handleProductGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    setUploading('gallery');
    const newUrls: string[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const url = await uploadImage(files[i]);
      if (url) newUrls.push(url);
    }
    
    setNewProduct(prev => ({
      ...prev,
      images: [...(prev.images || []), ...newUrls]
    }));
    setUploading(null);
  };

  const removeGalleryImage = (index: number) => {
    const updated = [...(newProduct.images || [])];
    updated.splice(index, 1);
    setNewProduct({ ...newProduct, images: updated });
  };

  const handleCategoryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading('category');
    const url = await uploadImage(file);
    if (url) setNewCategory(prev => ({ ...prev, image: url }));
    setUploading(null);
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading('banner');
    const url = await uploadImage(file);
    if (url) {
      setSettings((prev: any) => ({
        ...prev,
        hero_slides: [...(prev.hero_slides || []), { url }]
      }));
    }
    setUploading(null);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading('logo');
    const url = await uploadImage(file);
    if (url) setSettings((prev: any) => ({ ...prev, logo_url: url }));
    setUploading(null);
  };

  const handlePageImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading('page');
    const url = await uploadImage(file);
    if (url) setNewPage(prev => ({ ...prev, image_url: url }));
    setUploading(null);
  };

  const handleFooterLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(`footer-logo-${index}`);
    const url = await uploadImage(file);
    if (url) {
      const newLogos = [...settings.payment_logos];
      newLogos[index].url = url;
      setSettings({...settings, payment_logos: newLogos});
    }
    setUploading(null);
  };

  const removeBanner = (index: number) => {
    const updated = [...(settings.hero_slides || [])];
    updated.splice(index, 1);
    setSettings({ ...settings, hero_slides: updated });
  };

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.from('site_settings').upsert({ id: 'general', value: settings });
      if (error) throw error;
      setMessage({ type: 'success', text: 'Settings updated successfully!' });
      setTimeout(() => window.location.reload(), 500);
    } catch (err: any) {
      console.error("Update settings error:", err);
      setMessage({ type: 'error', text: `Failed to update settings: ${err.message || 'Unknown error'}` });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Generate slug if it's needed by the schema (common pattern)
      const slug = newCategory.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      const categoryPayload = { ...newCategory, slug };

      if (editingCategoryId) {
        const { error } = await supabase.from('categories').update(categoryPayload).eq('id', editingCategoryId);
        if (error) throw error;
        setMessage({ type: 'success', text: 'Category updated!' });
      } else {
        const { error } = await supabase.from('categories').insert([categoryPayload]);
        if (error) throw error;
        setMessage({ type: 'success', text: 'Category created!' });
      }
      setNewCategory({ name: '', image: '', sequence: 0 });
      setEditingCategoryId(null);
      await fetchData();
    } catch (err: any) {
      console.error("Category submit error:", err);
      setMessage({ type: 'error', text: `Category operation failed: ${err.message || 'Unknown error'}` });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const deleteCategory = async (id: string) => {
    if (!confirm('Delete this category?')) return;
    try {
      const { error } = await supabase.from('categories').delete().eq('id', id);
      if (error) throw error;
      setMessage({ type: 'success', text: 'Category deleted!' });
      fetchData();
    } catch (err: any) {
      console.error("Category delete error:", err);
      setMessage({ type: 'error', text: `Delete failed: ${err.message}` });
    } finally {
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const handleAddOrUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    const relatedIds = relatedIdsInput.split(',').map(id => id.trim()).filter(id => id.length > 0);
    
    const payload: any = {
      name: newProduct.name,
      brand: newProduct.brand,
      category: newProduct.category,
      price: parseFloat(newProduct.price.toString()) || 0,
      old_price: parseFloat(newProduct.old_price?.toString() || '0') || null,
      image: newProduct.image,
      images: newProduct.images || [],
      description: newProduct.description,
      additional_info: newProduct.additional_info,
      stock: parseInt(newProduct.stock.toString()) || 0,
      is_trending: newProduct.is_trending,
      specs: newProduct.specs,
      related_product_ids: relatedIds
    };

    try {
      if (editingProductId) {
        const { error } = await supabase.from('products').update(payload).eq('id', editingProductId);
        if (error) throw error;
        setMessage({ type: 'success', text: 'Product updated successfully!' });
      } else {
        const { error } = await supabase.from('products').insert([payload]);
        if (error) throw error;
        setMessage({ type: 'success', text: 'Product created successfully!' });
      }
      await fetchData();
      cancelProductEdit();
    } catch (err: any) {
      console.error(err);
      setMessage({ type: 'error', text: `Operation failed: ${err.message}` });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const cancelProductEdit = () => {
    setEditingProductId(null);
    setShowEditModal(false);
    setRelatedIdsInput('');
    setNewProduct({
      name: '',
      brand: '',
      category: '',
      price: 0,
      old_price: 0,
      image: '',
      images: [],
      description: '',
      additional_info: '',
      stock: 0,
      is_trending: false,
      specs: { colors: [] },
      related_product_ids: []
    });
  };

  const deleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await supabase.from('products').delete().eq('id', id);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const editProduct = (p: any) => {
    setEditingProductId(p.id);
    setNewProduct({
      name: p.name,
      brand: p.brand || '',
      category: p.category || '',
      price: p.price || 0,
      old_price: p.old_price || 0,
      image: p.image || '',
      images: p.images || [],
      description: p.description || '',
      additional_info: p.additional_info || '',
      stock: p.stock || 0,
      is_trending: p.is_trending || false,
      specs: {
        ...p.specs,
        colors: p.specs?.colors || []
      },
      related_product_ids: p.related_product_ids || []
    });
    setRelatedIdsInput(p.related_product_ids?.join(', ') || '');
    setShowEditModal(true);
  };

  const handlePageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    const payload = {
      title: newPage.title,
      slug: newPage.slug,
      content: newPage.content,
      image_url: newPage.image_url || null
    };

    try {
      if (editingPageId) {
        console.log("Updating page:", editingPageId, payload);
        const { error } = await supabase
          .from('information_pages')
          .update(payload)
          .eq('id', editingPageId);
        
        if (error) throw error;
        setMessage({ type: 'success', text: 'Page updated successfully!' });
      } else {
        console.log("Creating new page:", payload);
        const { error } = await supabase
          .from('information_pages')
          .insert([payload]);
        
        if (error) throw error;
        setMessage({ type: 'success', text: 'Page created successfully!' });
      }
      
      // Reset form and refresh data
      setNewPage({ title: '', slug: '', content: '', image_url: '' });
      setEditingPageId(null);
      await fetchData();
    } catch (err: any) {
      console.error("Page submit error:", err);
      setMessage({ type: 'error', text: `Failed to save page: ${err.message}` });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const deletePage = async (id: string) => {
    if (!confirm('Delete this page?')) return;
    try {
      const { error } = await supabase.from('information_pages').delete().eq('id', id);
      if (error) throw error;
      setMessage({ type: 'success', text: 'Page deleted!' });
      fetchData();
    } catch (err: any) {
      console.error("Page delete error:", err);
      setMessage({ type: 'error', text: `Delete failed: ${err.message}` });
    } finally {
      setTimeout(() => setMessage(null), 3000);
    }
  };

  const addProductColor = () => {
    setNewProduct(prev => ({
      ...prev,
      specs: {
        ...prev.specs,
        colors: [...(prev.specs.colors || []), { name: '', hex: '#000000' }]
      }
    }));
  };

  const updateProductColor = (index: number, key: 'name' | 'hex', value: string) => {
    const updatedColors = [...(newProduct.specs.colors || [])];
    updatedColors[index] = { ...updatedColors[index], [key]: value };
    setNewProduct(prev => ({
      ...prev,
      specs: { ...prev.specs, colors: updatedColors }
    }));
  };

  const removeProductColor = (index: number) => {
    const updatedColors = [...(newProduct.specs.colors || [])];
    updatedColors.splice(index, 1);
    setNewProduct(prev => ({
      ...prev,
      specs: { ...prev.specs, colors: updatedColors }
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      {/* Mobile Admin Header */}
      <div className="lg:hidden bg-[#111] text-white p-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 gradient-red rounded-lg flex items-center justify-center font-black text-sm text-white">EW</div>
          <span className="font-black uppercase tracking-widest text-[10px]">Admin</span>
        </div>
        <button onClick={() => setShowMobileSidebar(!showMobileSidebar)} className="p-2">
          {showMobileSidebar ? <X size={20} /> : <AlignLeft size={20} />}
        </button>
      </div>

      <aside className={`w-64 bg-[#111] text-white flex flex-col fixed lg:relative h-full z-40 transition-transform duration-300 ${showMobileSidebar ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="p-8">
          <div className="hidden lg:flex items-center gap-3 mb-10">
            <div className="w-8 h-8 gradient-red rounded-lg flex items-center justify-center font-black text-sm text-white">EW</div>
            <span className="font-black uppercase tracking-widest text-xs">Admin Panel</span>
          </div>
          <nav className="space-y-2">
            {[
              { id: 'products', label: 'Products', icon: Package },
              { id: 'categories', label: 'Categories', icon: Grid },
              { id: 'orders', label: 'Orders', icon: ShoppingBag },
              { id: 'customers', label: 'Customers', icon: Users },
              { id: 'info_pages', label: 'Info Pages', icon: InfoIcon },
              { id: 'settings', label: 'Site Settings', icon: Settings },
            ].map((tab) => (
              <button 
                key={tab.id}
                onClick={() => { setActiveTab(tab.id as any); setShowMobileSidebar(false); }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-[#C1272D] text-white shadow-lg shadow-red-900/20' : 'text-gray-500 hover:text-white hover:bg-white/5'}`}
              >
                <div className="flex items-center gap-3"><tab.icon size={16} />{tab.label}</div>
              </button>
            ))}
          </nav>

          <div className="mt-8 pt-8 border-t border-white/5">
            <Link 
              to="/" 
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white hover:bg-white/5 transition-all"
            >
              <Globe size={16} />
              Check Website
            </Link>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile sidebar */}
      {showMobileSidebar && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 lg:hidden" 
          onClick={() => setShowMobileSidebar(false)}
        />
      )}

      <main className="flex-grow p-6 md:p-12 lg:ml-0 overflow-x-hidden">
        <header className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-3xl font-black uppercase tracking-tight text-gray-900">
              {activeTab === 'settings' ? 'Site Settings' : activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </h1>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Management Console</p>
          </div>
          {message && (
            <div className={`px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest ${message.type === 'success' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
              {message.text}
            </div>
          )}
        </header>

        {activeTab === 'products' && (
           <div className="space-y-12">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black uppercase tracking-widest text-gray-400">Inventory Database</h3>
                <button onClick={() => { setEditingProductId(null); setShowEditModal(true); }} className="gradient-red text-white px-8 py-4 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-red-100 flex items-center gap-2">
                  <Plus size={16} /> Add New Product
                </button>
              </div>

              <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-50/50 border-b border-gray-100">
                      <th className="px-8 py-6 text-[9px] font-black uppercase tracking-widest text-gray-400">Product</th>
                      <th className="px-8 py-6 text-[9px] font-black uppercase tracking-widest text-gray-400">Price</th>
                      <th className="px-8 py-6 text-[9px] font-black uppercase tracking-widest text-gray-400 text-center">Stock</th>
                      <th className="px-8 py-6 text-[9px] font-black uppercase tracking-widest text-gray-400 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {products.map((p) => (
                      <tr key={p.id} className="group hover:bg-gray-50/50 transition-colors">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-5">
                            <div className="w-12 h-12 bg-gray-50 rounded-xl overflow-hidden p-1.5 border border-gray-100">
                              <img src={p.image} className="w-full h-full object-contain mix-blend-multiply" alt="" />
                            </div>
                            <div>
                              <p className="text-sm font-black text-gray-900 leading-tight">{p.name}</p>
                              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mt-1">{p.brand} • {p.category}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6"><span className="text-sm font-black text-gray-900">${parseFloat(p.price).toLocaleString()}</span></td>
                        <td className="px-8 py-6 text-center"><span className={`text-[9px] font-black px-3 py-1.5 rounded-sm uppercase tracking-widest inline-block ${p.stock > 10 ? 'bg-green-100 text-green-600' : p.stock > 0 ? 'bg-orange-100 text-orange-600' : 'bg-red-100 text-red-600'}`}>{p.stock} units</span></td>
                        <td className="px-8 py-6 text-right">
                          <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => editProduct(p)} className="p-2.5 bg-gray-50 hover:bg-gray-900 hover:text-white rounded-xl text-gray-400 transition-all"><Edit size={18} /></button>
                            <button onClick={() => deleteProduct(p.id)} className="p-2.5 bg-gray-50 hover:bg-red-500 hover:text-white rounded-xl text-gray-400 transition-all"><Trash2 size={18} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
           </div>
        )}

        {activeTab === 'categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-1 space-y-8">
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                <h3 className="text-sm font-black uppercase tracking-widest text-gray-900 mb-8">{editingCategoryId ? 'Edit Category' : 'Add Category'}</h3>
                <form onSubmit={handleCategorySubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Category Name</label>
                    <input type="text" value={newCategory.name} onChange={(e) => setNewCategory({...newCategory, name: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-bold outline-none focus:border-black transition-all" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Sequence (Order)</label>
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"><Hash size={14} /></div>
                      <input type="number" value={newCategory.sequence} onChange={(e) => setNewCategory({...newCategory, sequence: parseInt(e.target.value) || 0})} className="w-full bg-gray-50 border border-gray-100 rounded-xl pl-10 pr-5 py-4 text-sm font-bold outline-none focus:border-black transition-all" />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Thumbnail</label>
                    <div className="flex gap-4">
                      <div className="w-20 h-20 bg-gray-50 rounded-xl border border-gray-100 overflow-hidden flex-shrink-0 flex items-center justify-center p-2 relative">
                        {newCategory.image ? <img src={newCategory.image} className="w-full h-full object-contain" alt="" /> : <ImageIcon size={24} className="text-gray-200" />}
                        {uploading === 'category' && <div className="absolute inset-0 bg-white/80 flex items-center justify-center"><Loader2 size={18} className="animate-spin text-[#C1272D]" /></div>}
                      </div>
                      <div className="flex-grow space-y-2">
                        <input type="file" ref={categoryFileInputRef} className="hidden" accept="image/*" onChange={handleCategoryImageUpload} />
                        <button type="button" onClick={() => categoryFileInputRef.current?.click()} className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl font-black text-[9px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all"><Upload size={14} /> Upload</button>
                        <input type="text" value={newCategory.image} onChange={(e) => setNewCategory({...newCategory, image: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 text-[10px] font-bold outline-none" placeholder="Image URL" />
                      </div>
                    </div>
                  </div>
                  <button type="submit" disabled={loading} className="w-full gradient-red text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-red-100 flex items-center justify-center gap-2">
                    {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                    {editingCategoryId ? 'Update Category' : 'Save Category'}
                  </button>
                  {editingCategoryId && (
                    <button type="button" onClick={() => { setEditingCategoryId(null); setNewCategory({ name: '', image: '', sequence: 0 }); }} className="w-full bg-gray-100 text-gray-500 py-4 rounded-xl font-black text-[10px] uppercase tracking-widest">Cancel</button>
                  )}
                </form>
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-50/50 border-b border-gray-100">
                      <th className="px-8 py-6 text-[9px] font-black uppercase tracking-widest text-gray-400">Order</th>
                      <th className="px-8 py-6 text-[9px] font-black uppercase tracking-widest text-gray-400">Category</th>
                      <th className="px-8 py-6 text-[9px] font-black uppercase tracking-widest text-gray-400 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {categories.map((c) => (
                      <tr key={c.id} className="group hover:bg-gray-50/50 transition-colors">
                        <td className="px-8 py-6">
                          <span className="text-[11px] font-black text-gray-300">#{c.sequence || 0}</span>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-gray-50 rounded-lg overflow-hidden p-1 border border-gray-100">
                              <img src={c.image} className="w-full h-full object-cover" alt="" />
                            </div>
                            <span className="text-sm font-black text-gray-900">{c.name}</span>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button onClick={() => { setEditingCategoryId(c.id); setNewCategory({ name: c.name, image: c.image, sequence: c.sequence || 0 }); }} className="p-2 text-gray-400 hover:text-black transition-colors"><Edit size={16} /></button>
                            <button onClick={() => deleteCategory(c.id)} className="p-2 text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-8 py-6 text-[9px] font-black uppercase tracking-widest text-gray-400">Order ID</th>
                  <th className="px-8 py-6 text-[9px] font-black uppercase tracking-widest text-gray-400">Customer</th>
                  <th className="px-8 py-6 text-[9px] font-black uppercase tracking-widest text-gray-400">Date</th>
                  <th className="px-8 py-6 text-[9px] font-black uppercase tracking-widest text-gray-400">Total</th>
                  <th className="px-8 py-6 text-[9px] font-black uppercase tracking-widest text-gray-400">Status</th>
                  <th className="px-8 py-6 text-[9px] font-black uppercase tracking-widest text-gray-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.map((order) => (
                  <tr key={order.id} className="group hover:bg-gray-50/50 transition-colors">
                    <td className="px-8 py-6">
                      <span className="text-[11px] font-black text-gray-900 uppercase">#{order.id.slice(0, 8)}</span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex flex-col">
                        <span className="text-sm font-black text-gray-900">{order.first_name} {order.last_name}</span>
                        <span className="text-[10px] text-gray-400 font-bold">{order.email}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-xs font-bold text-gray-500">{new Date(order.created_at).toLocaleDateString()}</span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex flex-col">
                        <span className="text-sm font-black text-gray-900">${parseFloat(order.total_amount).toFixed(2)}</span>
                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{order.items?.length || 0} Items</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                        order.status === 'completed' ? 'bg-green-100 text-green-600' : 
                        order.status === 'pending' ? 'bg-yellow-100 text-yellow-600' : 
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <button className="p-2 text-gray-400 hover:text-black transition-colors"><Eye size={16} /></button>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-8 py-24 text-center">
                      <ShoppingBag size={32} className="mx-auto text-gray-200 mb-4" />
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">No orders found in database.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'customers' && (
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-8 py-6 text-[9px] font-black uppercase tracking-widest text-gray-400">Customer</th>
                  <th className="px-8 py-6 text-[9px] font-black uppercase tracking-widest text-gray-400">Contact</th>
                  <th className="px-8 py-6 text-[9px] font-black uppercase tracking-widest text-gray-400">Total Orders</th>
                  <th className="px-8 py-6 text-[9px] font-black uppercase tracking-widest text-gray-400">Total Spent</th>
                  <th className="px-8 py-6 text-[9px] font-black uppercase tracking-widest text-gray-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {Array.from(new Set(orders.map(o => o.email))).map(email => {
                  const customerOrders = orders.filter(o => o.email === email);
                  const totalSpent = customerOrders.reduce((sum, o) => sum + parseFloat(o.total_amount), 0);
                  const latestOrder = customerOrders[0];
                  
                  return (
                    <tr key={email} className="group hover:bg-gray-50/50 transition-colors">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 gradient-red rounded-full flex items-center justify-center text-white font-black text-xs">
                            {latestOrder.first_name?.[0]}{latestOrder.last_name?.[0]}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-black text-gray-900">{latestOrder.first_name} {latestOrder.last_name}</span>
                            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Customer</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-gray-500">{email}</span>
                          <span className="text-[10px] text-gray-400 font-bold">{latestOrder.phone}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className="text-sm font-black text-gray-900">{customerOrders.length}</span>
                      </td>
                      <td className="px-8 py-6">
                        <span className="text-sm font-black text-gray-900">${totalSpent.toFixed(2)}</span>
                      </td>
                      <td className="px-8 py-6 text-right">
                        <button className="p-2 text-gray-400 hover:text-black transition-colors"><Eye size={16} /></button>
                      </td>
                    </tr>
                  );
                })}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-8 py-24 text-center">
                      <Users size={32} className="mx-auto text-gray-200 mb-4" />
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">No customers found.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'info_pages' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-1 space-y-8">
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100">
                <h3 className="text-sm font-black uppercase tracking-widest text-gray-900 mb-8">{editingPageId ? 'Edit Page' : 'Add Page'}</h3>
                <form onSubmit={handlePageSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Page Title</label>
                    <input type="text" value={newPage.title} onChange={(e) => setNewPage({...newPage, title: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-bold outline-none focus:border-black transition-all" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Slug (URL)</label>
                    <input type="text" value={newPage.slug} onChange={(e) => setNewPage({...newPage, slug: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-bold outline-none focus:border-black transition-all" placeholder="e.g. shipping-returns" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Content (HTML allowed)</label>
                    <textarea value={newPage.content} onChange={(e) => setNewPage({...newPage, content: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-bold outline-none focus:border-black transition-all resize-none" rows={10} required />
                  </div>
                  <div className="space-y-4">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Page Image (Optional)</label>
                    <div className="flex gap-4">
                      <div className="w-20 h-20 bg-gray-50 rounded-xl border border-gray-100 overflow-hidden flex-shrink-0 flex items-center justify-center p-2 relative">
                        {newPage.image_url ? <img src={newPage.image_url} className="w-full h-full object-cover" alt="" /> : <ImageIcon size={24} className="text-gray-200" />}
                        {uploading === 'page' && <div className="absolute inset-0 bg-white/80 flex items-center justify-center"><Loader2 size={18} className="animate-spin text-[#C1272D]" /></div>}
                      </div>
                      <div className="flex-grow space-y-2">
                        <input type="file" ref={pageFileInputRef} className="hidden" accept="image/*" onChange={handlePageImageUpload} />
                        <button type="button" onClick={() => pageFileInputRef.current?.click()} className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl font-black text-[9px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all"><Upload size={14} /> Upload Image</button>
                        <input type="text" value={newPage.image_url} onChange={(e) => setNewPage({...newPage, image_url: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 text-[10px] font-bold outline-none" placeholder="Image URL" />
                      </div>
                    </div>
                  </div>
                  <button type="submit" disabled={loading} className="w-full gradient-red text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-red-100 flex items-center justify-center gap-2">
                    {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                    {editingPageId ? 'Update Page' : 'Save Page'}
                  </button>
                  {editingPageId && (
                    <button type="button" onClick={() => { setEditingPageId(null); setNewPage({ title: '', slug: '', content: '', image_url: '' }); }} className="w-full bg-gray-100 text-gray-500 py-4 rounded-xl font-black text-[10px] uppercase tracking-widest">Cancel</button>
                  )}
                </form>
              </div>
            </div>

            <div className="lg:col-span-2">
              <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-50/50 border-b border-gray-100">
                      <th className="px-8 py-6 text-[9px] font-black uppercase tracking-widest text-gray-400">Title</th>
                      <th className="px-8 py-6 text-[9px] font-black uppercase tracking-widest text-gray-400">Slug</th>
                      <th className="px-8 py-6 text-[9px] font-black uppercase tracking-widest text-gray-400 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {infoPages.map((page) => (
                      <tr key={page.id} className="group hover:bg-gray-50/50 transition-colors">
                        <td className="px-8 py-6">
                          <span className="text-sm font-black text-gray-900">{page.title}</span>
                        </td>
                        <td className="px-8 py-6">
                          <span className="text-xs font-bold text-gray-500">/info/{page.slug}</span>
                        </td>
                        <td className="px-8 py-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button onClick={() => { setEditingPageId(page.id); setNewPage({ title: page.title, slug: page.slug, content: page.content, image_url: page.image_url || '' }); }} className="p-2 text-gray-400 hover:text-black transition-colors"><Edit size={16} /></button>
                            <button onClick={() => deletePage(page.id)} className="p-2 text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <form onSubmit={handleUpdateSettings} className="max-w-4xl space-y-12 pb-24">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {/* Branding */}
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-8">
                <div className="flex items-center gap-3 text-gray-900"><Type size={18} /><h3 className="text-sm font-black uppercase tracking-widest">Identity</h3></div>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Brand Name</label>
                    <input type="text" value={settings.brand_name} onChange={(e) => setSettings({...settings, brand_name: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-bold outline-none focus:border-black" />
                  </div>
                  <div className="space-y-4">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Logo</label>
                    <div className="flex gap-4">
                      <div className="w-20 h-20 bg-gray-50 rounded-xl border border-gray-100 overflow-hidden flex-shrink-0 flex items-center justify-center p-2 relative">
                        {settings.logo_url ? <img src={settings.logo_url} className="w-full h-full object-contain" alt="" /> : <ImageIcon size={24} className="text-gray-200" />}
                        {uploading === 'logo' && <div className="absolute inset-0 bg-white/80 flex items-center justify-center"><Loader2 size={18} className="animate-spin text-[#C1272D]" /></div>}
                      </div>
                      <div className="flex-grow space-y-2">
                        <input type="file" ref={logoFileInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload} />
                        <button type="button" onClick={() => logoFileInputRef.current?.click()} className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl font-black text-[9px] uppercase tracking-widest flex items-center justify-center gap-2 transition-all"><Upload size={14} /> Upload Logo</button>
                        <input type="text" value={settings.logo_url} onChange={(e) => setSettings({...settings, logo_url: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-2 text-[10px] font-bold outline-none" placeholder="Logo URL" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Communication */}
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-8">
                <div className="flex items-center gap-3 text-gray-900"><Phone size={18} /><h3 className="text-sm font-black uppercase tracking-widest">Contact</h3></div>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Phone Number</label>
                    <input type="text" value={settings.contact_phone} onChange={(e) => setSettings({...settings, contact_phone: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-bold outline-none focus:border-black" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Email Address</label>
                    <input type="email" value={settings.contact_email} onChange={(e) => setSettings({...settings, contact_email: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-bold outline-none focus:border-black" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Office Address</label>
                    <textarea value={settings.address} onChange={(e) => setSettings({...settings, address: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-bold outline-none focus:border-black resize-none" rows={3} />
                  </div>
                </div>
              </div>

              {/* Contact Page Content */}
              <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-8">
                <div className="flex items-center gap-3 text-gray-900"><InfoIcon size={18} /><h3 className="text-sm font-black uppercase tracking-widest">Contact Page Content</h3></div>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Contact Title</label>
                    <input type="text" value={settings.contact_title} onChange={(e) => setSettings({...settings, contact_title: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-bold outline-none focus:border-black" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Contact Description</label>
                    <textarea value={settings.contact_description} onChange={(e) => setSettings({...settings, contact_description: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-bold outline-none focus:border-black resize-none" rows={3} />
                  </div>
                </div>
              </div>
            </div>

            {/* Hero Carousel Management */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-gray-900"><Layers size={18} /><h3 className="text-sm font-black uppercase tracking-widest">Hero Carousel Slider</h3></div>
                <button 
                  type="button" 
                  onClick={() => bannerFileInputRef.current?.click()}
                  className="flex items-center gap-2 text-[10px] font-black text-[#C1272D] uppercase tracking-widest hover:bg-red-50 px-4 py-2 rounded-lg transition-all border border-red-100"
                >
                  {uploading === 'banner' ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                  Add New Banner
                </button>
              </div>
              <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest -mt-4">Recommended Size: 1920 x 800px (21:9 Aspect Ratio) for optimal display.</p>
              
              <input type="file" ref={bannerFileInputRef} className="hidden" accept="image/*" onChange={handleBannerUpload} />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {(settings.hero_slides || []).map((slide: any, idx: number) => (
                  <div key={idx} className="relative group bg-gray-50 rounded-2xl border border-gray-100 overflow-hidden aspect-[16/7]">
                    {slide?.url && <img src={slide.url} className="w-full h-full object-cover" alt={`Slide ${idx + 1}`} />}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                      <button 
                        type="button"
                        onClick={() => removeBanner(idx)}
                        className="p-3 bg-red-600 text-white rounded-xl hover:scale-110 transition-transform shadow-lg"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                    <div className="absolute bottom-3 left-3 bg-black/60 px-3 py-1.5 rounded-lg backdrop-blur-sm">
                       <span className="text-[8px] font-black text-white uppercase tracking-widest">Slide #{idx + 1}</span>
                    </div>
                  </div>
                ))}
                {(settings.hero_slides || []).length === 0 && (
                   <div className="col-span-full py-16 text-center border-2 border-dashed border-gray-100 rounded-3xl">
                      <ImageIcon size={32} className="mx-auto text-gray-200 mb-4" />
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">No banners configured. Add your first promotional slide above.</p>
                   </div>
                )}
              </div>
            </div>

            {/* Marquee */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-8">
              <div className="flex items-center gap-3 text-gray-900"><InfoIcon size={18} /><h3 className="text-sm font-black uppercase tracking-widest">Header Marquee Text</h3></div>
              <textarea value={settings.marquee_text} onChange={(e) => setSettings({...settings, marquee_text: e.target.value})} rows={3} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-bold outline-none focus:border-black resize-none" placeholder="Announcement scrolling text..." />
            </div>

            {/* Social Links */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-8">
              <div className="flex items-center gap-3 text-gray-900"><LinkIcon size={18} /><h3 className="text-sm font-black uppercase tracking-widest">Social Media Presence</h3></div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 mb-2"><Facebook size={14} className="text-gray-400" /><label className="text-[9px] font-black uppercase tracking-widest text-gray-400">Facebook</label></div>
                  <input type="text" value={settings.facebook_url} onChange={(e) => setSettings({...settings, facebook_url: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-xs font-bold outline-none" />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 mb-2"><Instagram size={14} className="text-gray-400" /><label className="text-[9px] font-black uppercase tracking-widest text-gray-400">Instagram</label></div>
                  <input type="text" value={settings.instagram_url} onChange={(e) => setSettings({...settings, instagram_url: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-xs font-bold outline-none" />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 mb-2"><Youtube size={14} className="text-gray-400" /><label className="text-[9px] font-black uppercase tracking-widest text-gray-400">YouTube</label></div>
                  <input type="text" value={settings.youtube_url} onChange={(e) => setSettings({...settings, youtube_url: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-xs font-bold outline-none" />
                </div>
              </div>
            </div>

            {/* Footer Settings */}
            <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-8">
              <div className="flex items-center gap-3 text-gray-900"><Type size={18} /><h3 className="text-sm font-black uppercase tracking-widest">Footer Settings</h3></div>
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Copyright Text</label>
                  <input type="text" value={settings.footer_copyright} onChange={(e) => setSettings({...settings, footer_copyright: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-bold outline-none focus:border-black" placeholder="© 2025 Cellmart All Rights Reserved." />
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Payment Logos</label>
                    <button 
                      type="button" 
                      onClick={() => {
                        const newLogos = [...(settings.payment_logos || []), { url: '', alt: '', height: 'h-4', is_dark: false }];
                        setSettings({...settings, payment_logos: newLogos});
                      }}
                      className="text-[9px] font-black text-[#C1272D] uppercase tracking-widest hover:underline"
                    >
                      + Add Logo
                    </button>
                  </div>
                  <div className="space-y-4">
                    {(settings.payment_logos || []).map((logo: any, idx: number) => (
                      <div key={idx} className="flex gap-4 items-start bg-gray-50 p-4 rounded-xl border border-gray-100">
                        <div className="flex-grow grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between">
                              <label className="text-[8px] font-black uppercase text-gray-400">Logo URL</label>
                              <label htmlFor={`footer-logo-upload-${idx}`} className="cursor-pointer text-[8px] font-black text-[#C1272D] uppercase tracking-widest hover:underline flex items-center gap-1">
                                {uploading === `footer-logo-${idx}` ? <Loader2 size={8} className="animate-spin" /> : <Upload size={8} />}
                                Upload
                              </label>
                              <input 
                                id={`footer-logo-upload-${idx}`}
                                type="file" 
                                className="hidden" 
                                accept="image/*"
                                onChange={(e) => handleFooterLogoUpload(e, idx)} 
                              />
                            </div>
                            <input type="text" value={logo.url} onChange={(e) => {
                              const newLogos = [...settings.payment_logos];
                              newLogos[idx].url = e.target.value;
                              setSettings({...settings, payment_logos: newLogos});
                            }} className="w-full bg-white border border-gray-100 rounded-lg px-3 py-2 text-xs font-bold outline-none" />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[8px] font-black uppercase text-gray-400">Alt Text</label>
                            <input type="text" value={logo.alt} onChange={(e) => {
                              const newLogos = [...settings.payment_logos];
                              newLogos[idx].alt = e.target.value;
                              setSettings({...settings, payment_logos: newLogos});
                            }} className="w-full bg-white border border-gray-100 rounded-lg px-3 py-2 text-xs font-bold outline-none" />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[8px] font-black uppercase text-gray-400">Height Class (e.g. h-4)</label>
                            <input type="text" value={logo.height} onChange={(e) => {
                              const newLogos = [...settings.payment_logos];
                              newLogos[idx].height = e.target.value;
                              setSettings({...settings, payment_logos: newLogos});
                            }} className="w-full bg-white border border-gray-100 rounded-lg px-3 py-2 text-xs font-bold outline-none" />
                          </div>
                          <div className="flex items-center gap-2 pt-4">
                            <input type="checkbox" checked={logo.is_dark} onChange={(e) => {
                              const newLogos = [...settings.payment_logos];
                              newLogos[idx].is_dark = e.target.checked;
                              setSettings({...settings, payment_logos: newLogos});
                            }} className="w-4 h-4" />
                            <label className="text-[8px] font-black uppercase text-gray-400">Dark Background Logo?</label>
                          </div>
                        </div>
                        <button 
                          type="button" 
                          onClick={() => {
                            const newLogos = settings.payment_logos.filter((_: any, i: number) => i !== idx);
                            setSettings({...settings, payment_logos: newLogos});
                          }}
                          className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full gradient-red text-white py-6 rounded-[2rem] font-black text-xs uppercase tracking-widest shadow-2xl shadow-red-100 flex items-center justify-center gap-3 hover:opacity-90 transition-all">
              {loading ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
              Commit Site Changes
            </button>
          </form>
        )}

        {showEditModal && activeTab === 'products' && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-md">
            <div className="bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-[3rem] shadow-2xl custom-scrollbar flex flex-col">
              <div className="p-8 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white/90 backdrop-blur-md z-10">
                <div>
                  <h2 className="text-xl font-black uppercase tracking-tight text-gray-900">{editingProductId ? 'Edit Product Details' : 'Create New Inventory Item'}</h2>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">{editingProductId ? `Updating Item ID: ${editingProductId}` : 'New product entry'}</p>
                </div>
                <button onClick={cancelProductEdit} className="p-3 bg-gray-50 hover:bg-gray-100 rounded-2xl text-gray-400 transition-all"><X size={20} /></button>
              </div>

              <form onSubmit={handleAddOrUpdateProduct} className="p-8 space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Product Name</label>
                    <input type="text" value={newProduct.name} onChange={(e) => setNewProduct({...newProduct, name: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-bold outline-none focus:border-black transition-all" required />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Brand Name</label>
                    <input type="text" value={newProduct.brand} onChange={(e) => setNewProduct({...newProduct, brand: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-bold outline-none focus:border-black transition-all" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Select Category</label>
                    <select value={newProduct.category} onChange={(e) => setNewProduct({...newProduct, category: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-bold outline-none focus:border-black transition-all appearance-none cursor-pointer">
                      <option value="">None Selected</option>
                      {(categories || []).map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Retail Price ($)</label>
                      <input type="number" value={newProduct.price} onChange={(e) => setNewProduct({...newProduct, price: parseFloat(e.target.value) || 0})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-bold outline-none focus:border-black transition-all" required />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Old Price ($)</label>
                      <input type="number" value={newProduct.old_price} onChange={(e) => setNewProduct({...newProduct, old_price: parseFloat(e.target.value) || 0})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-bold outline-none focus:border-black transition-all" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Stock Level</label>
                      <input type="number" value={newProduct.stock} onChange={(e) => setNewProduct({...newProduct, stock: parseInt(e.target.value) || 0})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-sm font-bold outline-none focus:border-black transition-all" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Trending Item</label>
                      <div className="flex items-center h-[54px]">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" checked={newProduct.is_trending} onChange={(e) => setNewProduct({...newProduct, is_trending: e.target.checked})} className="sr-only peer" />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#C1272D]"></div>
                          <span className="ml-3 text-xs font-bold text-gray-400 uppercase tracking-widest">Featured</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-6 border-t border-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-gray-900"><Palette size={18} /><h4 className="text-[11px] font-black uppercase tracking-widest">Product Colors</h4></div>
                    <button type="button" onClick={addProductColor} className="flex items-center gap-2 text-[9px] font-black text-[#C1272D] uppercase tracking-widest hover:bg-red-50 px-4 py-2 rounded-lg transition-all border border-red-100"><Plus size={14} /> Add Color</button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(newProduct.specs.colors || []).map((color, idx) => (
                      <div key={idx} className="flex items-center gap-3 bg-gray-50/50 p-3 rounded-2xl border border-gray-100 group">
                        <input type="color" value={color.hex} onChange={(e) => updateProductColor(idx, 'hex', e.target.value)} className="w-10 h-10 rounded-lg overflow-hidden border-0 p-0 cursor-pointer bg-transparent" />
                        <input type="text" value={color.name} onChange={(e) => updateProductColor(idx, 'name', e.target.value)} placeholder="Color Name (e.g. Space Gray)" className="flex-grow bg-white border border-gray-200 rounded-xl px-4 py-2 text-[10px] font-bold outline-none focus:border-black" />
                        <button type="button" onClick={() => removeProductColor(idx)} className="p-2 text-gray-300 hover:text-red-500 transition-all"><Trash2 size={16} /></button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-8 pt-6 border-t border-gray-50">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 text-gray-900"><AlignLeft size={18} /><h4 className="text-[11px] font-black uppercase tracking-widest">Product Description</h4></div>
                    <textarea value={newProduct.description} onChange={(e) => setNewProduct({...newProduct, description: e.target.value})} placeholder="Detailed overview..." rows={4} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-xs font-bold outline-none focus:border-black transition-all resize-none" />
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 text-gray-900"><InfoIcon size={18} /><h4 className="text-[11px] font-black uppercase tracking-widest">Additional Information</h4></div>
                    <textarea value={newProduct.additional_info} onChange={(e) => setNewProduct({...newProduct, additional_info: e.target.value})} placeholder="Technical details..." rows={4} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-xs font-bold outline-none focus:border-black transition-all resize-none" />
                  </div>
                </div>

                  <div className="space-y-4">
                    <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1 block">Hero Showcase Image</label>
                    <div className="flex gap-4">
                      <div className="w-32 h-32 bg-gray-50 rounded-2xl border border-gray-100 overflow-hidden flex-shrink-0 flex items-center justify-center p-2 relative group">
                        {newProduct.image ? <img src={newProduct.image} className="w-full h-full object-contain mix-blend-multiply" alt="" /> : <ImageIcon size={32} className="text-gray-200" />}
                        {uploading === 'product' && <div className="absolute inset-0 bg-white/80 flex items-center justify-center"><Loader2 size={24} className="animate-spin text-[#C1272D]" /></div>}
                      </div>
                      <div className="flex-grow space-y-3">
                        <input type="text" value={newProduct.image} onChange={(e) => setNewProduct({...newProduct, image: e.target.value})} className="w-full bg-gray-50 border border-gray-100 rounded-xl px-5 py-4 text-xs font-bold outline-none focus:border-black transition-all" placeholder="Direct Image URL" />
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleProductImageUpload} />
                        <button type="button" onClick={() => fileInputRef.current?.click()} className="w-full py-4 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-3 transition-all"><Upload size={16} /> Choose From Computer</button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 pt-6 border-t border-gray-50">
                    <div className="flex items-center justify-between">
                      <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1 block">Product Gallery Images</label>
                      <button 
                        type="button" 
                        onClick={() => multiFileInputRef.current?.click()}
                        className="flex items-center gap-2 text-[9px] font-black text-[#C1272D] uppercase tracking-widest hover:bg-red-50 px-4 py-2 rounded-lg transition-all border border-red-100"
                      >
                        {uploading === 'gallery' ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />}
                        Add Gallery Images
                      </button>
                    </div>
                    
                    <input type="file" ref={multiFileInputRef} className="hidden" accept="image/*" multiple onChange={handleProductGalleryUpload} />
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {(newProduct.images || []).map((img, idx) => (
                        <div key={idx} className="relative group bg-gray-50 rounded-2xl border border-gray-100 overflow-hidden aspect-square p-2">
                          <img src={img} className="w-full h-full object-contain mix-blend-multiply" alt="" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <button 
                              type="button"
                              onClick={() => removeGalleryImage(idx)}
                              className="p-2 bg-red-600 text-white rounded-lg hover:scale-110 transition-transform"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                      {(newProduct.images || []).length === 0 && (
                        <div className="col-span-full py-8 text-center border-2 border-dashed border-gray-100 rounded-2xl">
                          <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest">No gallery images added yet.</p>
                        </div>
                      )}
                    </div>
                  </div>

                <div className="pt-6 border-t border-gray-100 flex gap-4 sticky bottom-0 bg-white py-4 shadow-[0_-10px_20px_rgba(0,0,0,0.02)]">
                  <button type="submit" disabled={loading} className="flex-grow gradient-red text-white py-5 rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-xl shadow-red-100 flex items-center justify-center gap-3 hover:opacity-90 transition-all">{loading ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}{editingProductId ? 'Save Product Changes' : 'Confirm New Product'}</button>
                  <button type="button" onClick={cancelProductEdit} className="px-10 bg-gray-100 text-gray-500 py-5 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-gray-200 transition-all">Discard</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
      <style>{`.custom-scrollbar::-webkit-scrollbar { width: 5px; } .custom-scrollbar::-webkit-scrollbar-track { background: #f8fafc; } .custom-scrollbar::-webkit-scrollbar-thumb { background: #C1272D; border-radius: 10px; }`}</style>
    </div>
  );
};

export default Admin;
