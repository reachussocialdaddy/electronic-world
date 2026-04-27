
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Package, Heart, Settings, LogOut, ChevronRight } from 'lucide-react';

const Account: React.FC = () => {
  const [activeTab, setActiveTab] = useState('profile');

  const menuItems = [
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'orders', label: 'Order History', icon: Package },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pt-32 pb-20">
      <div className="max-w-[1440px] mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row gap-12">
          {/* Sidebar */}
          <aside className="w-full md:w-80">
            <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100">
              <div className="flex items-center gap-4 mb-10">
                <div className="w-16 h-16 gradient-red rounded-full flex items-center justify-center text-white font-black text-xl">
                  JD
                </div>
                <div>
                  <h2 className="text-lg font-black text-gray-900 leading-tight">John Doe</h2>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Premium Member</p>
                </div>
              </div>

              <nav className="space-y-2">
                {menuItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center justify-between px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                      activeTab === item.id 
                        ? 'bg-gray-900 text-white shadow-lg' 
                        : 'text-gray-400 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <item.icon size={18} />
                      {item.label}
                    </div>
                    <ChevronRight size={14} className={activeTab === item.id ? 'opacity-100' : 'opacity-0'} />
                  </button>
                ))}
                <button className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest text-red-400 hover:bg-red-50 transition-all mt-8">
                  <LogOut size={18} />
                  Sign Out
                </button>
              </nav>
            </div>
          </aside>

          {/* Content */}
          <main className="flex-grow">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[2.5rem] p-10 md:p-16 shadow-sm border border-gray-100 min-h-[600px]"
            >
              {activeTab === 'profile' && (
                <div className="space-y-12">
                  <div>
                    <h1 className="text-4xl font-[900] uppercase tracking-tighter text-gray-900 mb-2">Profile Information</h1>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Manage your personal details</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">First Name</label>
                      <input type="text" defaultValue="John" className="w-full bg-gray-50 border border-gray-100 rounded-xl px-6 py-4 text-sm font-bold outline-none focus:border-black transition-all" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Last Name</label>
                      <input type="text" defaultValue="Doe" className="w-full bg-gray-50 border border-gray-100 rounded-xl px-6 py-4 text-sm font-bold outline-none focus:border-black transition-all" />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-[9px] font-black uppercase tracking-widest text-gray-400 ml-1">Email Address</label>
                      <input type="email" defaultValue="john.doe@example.com" className="w-full bg-gray-50 border border-gray-100 rounded-xl px-6 py-4 text-sm font-bold outline-none focus:border-black transition-all" />
                    </div>
                  </div>

                  <button className="gradient-red text-white px-10 py-5 rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-red-100 hover:scale-[1.02] transition-transform">
                    Save Changes
                  </button>
                </div>
              )}

              {activeTab === 'orders' && (
                <div className="space-y-12">
                  <div>
                    <h1 className="text-4xl font-[900] uppercase tracking-tighter text-gray-900 mb-2">Order History</h1>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Track and manage your orders</p>
                  </div>

                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center text-gray-200 mb-6">
                      <Package size={40} />
                    </div>
                    <p className="text-sm font-black text-gray-900 uppercase">No orders yet</p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-2">When you buy something, it will appear here.</p>
                  </div>
                </div>
              )}

              {activeTab === 'wishlist' && (
                <div className="space-y-12">
                  <div>
                    <h1 className="text-4xl font-[900] uppercase tracking-tighter text-gray-900 mb-2">My Wishlist</h1>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Items you've saved for later</p>
                  </div>

                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center text-gray-200 mb-6">
                      <Heart size={40} />
                    </div>
                    <p className="text-sm font-black text-gray-900 uppercase">Your wishlist is empty</p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-2">Save items you like to track their price and availability.</p>
                  </div>
                </div>
              )}

              {activeTab === 'settings' && (
                <div className="space-y-12">
                  <div>
                    <h1 className="text-4xl font-[900] uppercase tracking-tighter text-gray-900 mb-2">Account Settings</h1>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Manage your account preferences</p>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-center justify-between p-6 bg-gray-50 rounded-2xl">
                      <div>
                        <p className="text-sm font-black text-gray-900 uppercase">Email Notifications</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Receive updates about your orders</p>
                      </div>
                      <div className="w-12 h-6 bg-[#C1272D] rounded-full relative">
                        <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-6 bg-gray-50 rounded-2xl">
                      <div>
                        <p className="text-sm font-black text-gray-900 uppercase">Two-Factor Authentication</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Add an extra layer of security</p>
                      </div>
                      <div className="w-12 h-6 bg-gray-200 rounded-full relative">
                        <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full" />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default Account;
