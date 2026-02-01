
import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  ClipboardList, 
  History, 
  BarChart3, 
  Stethoscope,
  Users,
  Package,
  BookOpen,
  Settings,
  ClipboardCheck,
  AlertTriangle,
  Map as MapIcon,
  CalendarDays,
  ShoppingCart,
  Edit2,
  X,
  Phone,
  UserCircle
} from 'lucide-react';
import { UserProfile } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: any) => void;
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange, userProfile, onUpdateProfile }) => {
  const [showProfileEdit, setShowProfileEdit] = useState(false);
  const [editData, setEditData] = useState(userProfile);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(editData);
    setShowProfileEdit(false);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      {/* Mobile Header */}
      <header className="md:hidden bg-blue-700 text-white p-4 flex items-center justify-between shadow-lg sticky top-0 z-50">
        <div className="flex items-center space-x-2">
          <Stethoscope className="w-6 h-6" />
          <h1 className="text-xl font-bold tracking-tight">MedTrack Pro</h1>
        </div>
      </header>

      {/* Sidebar Navigation */}
      <nav className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 h-screen sticky top-0 overflow-y-auto">
        <div className="p-6 border-b border-slate-100 flex items-center space-x-2 shrink-0">
          <Stethoscope className="w-8 h-8 text-blue-600" />
          <h1 className="text-xl font-bold text-slate-800">MedTrack Pro</h1>
        </div>
        
        <div className="flex-1 py-6 px-4 space-y-1">
          <NavItem 
            icon={<LayoutDashboard size={20} />} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => onTabChange('dashboard')} 
          />
          <NavItem 
            icon={<CalendarDays size={20} />} 
            label="Daily Itinerary" 
            active={activeTab === 'itinerary'} 
            onClick={() => onTabChange('itinerary')} 
          />
          <NavItem 
            icon={<ClipboardList size={20} />} 
            label="Log Visit" 
            active={activeTab === 'log'} 
            onClick={() => onTabChange('log')} 
          />
          <NavItem 
            icon={<MapIcon size={20} />} 
            label="Territory Map" 
            active={activeTab === 'map'} 
            onClick={() => onTabChange('map')} 
          />
          <NavItem 
            icon={<ShoppingCart size={20} />} 
            label="Collect Orders" 
            active={activeTab === 'orders'} 
            onClick={() => onTabChange('orders')} 
          />
          <NavItem 
            icon={<ClipboardCheck size={20} />} 
            label="Product Survey" 
            active={activeTab === 'surveys'} 
            onClick={() => onTabChange('surveys')} 
          />
          <NavItem 
            icon={<AlertTriangle size={20} />} 
            label="Stock Audit" 
            active={activeTab === 'audits'} 
            onClick={() => onTabChange('audits')} 
          />
          <NavItem 
            icon={<History size={20} />} 
            label="Visit History" 
            active={activeTab === 'history'} 
            onClick={() => onTabChange('history')} 
          />
          <NavItem 
            icon={<BarChart3 size={20} />} 
            label="Analytics" 
            active={activeTab === 'analytics'} 
            onClick={() => onTabChange('analytics')} 
          />
          
          <div className="pt-4 pb-2 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Management</div>
          <NavItem 
            icon={<BookOpen size={20} />} 
            label="Directory" 
            active={activeTab === 'directory'} 
            onClick={() => onTabChange('directory')} 
          />
          <NavItem 
            icon={<Package size={20} />} 
            label="Products" 
            active={activeTab === 'products'} 
            onClick={() => onTabChange('products')} 
          />
          <NavItem 
            icon={<Settings size={20} />} 
            label="Masters" 
            active={activeTab === 'masters'} 
            onClick={() => onTabChange('masters')} 
          />
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-100 mt-auto">
          {showProfileEdit ? (
            <form onSubmit={handleSaveProfile} className="space-y-3 bg-white p-4 rounded-xl border border-blue-200 shadow-xl animate-in zoom-in-95">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Edit Profile</span>
                <button type="button" onClick={() => setShowProfileEdit(false)} className="text-slate-300 hover:text-slate-500"><X size={14} /></button>
              </div>
              <input 
                className="w-full px-3 py-2 text-xs font-bold border rounded-lg"
                placeholder="Name"
                value={editData.name}
                onChange={e => setEditData({...editData, name: e.target.value})}
              />
              <input 
                className="w-full px-3 py-2 text-xs font-bold border rounded-lg"
                placeholder="Phone No"
                value={editData.contactNumber}
                onChange={e => setEditData({...editData, contactNumber: e.target.value})}
              />
              <button type="submit" className="w-full bg-blue-600 text-white text-[10px] font-black py-2 rounded-lg uppercase tracking-widest">Save Identity</button>
            </form>
          ) : (
            <div className="flex items-center justify-between group">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold uppercase">
                  {userProfile.name.charAt(0)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-700 truncate">{userProfile.name}</p>
                  <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">{userProfile.repCode}</p>
                </div>
              </div>
              <button 
                onClick={() => setShowProfileEdit(true)} 
                className="p-2 text-slate-300 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-all"
              >
                <Edit2 size={14} />
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto pb-24 md:pb-8">
        {children}
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around p-3 z-50 shadow-[0_-4px_10px_rgba(0,0,0,0.05)] overflow-x-auto">
        <MobileNavItem 
          icon={<LayoutDashboard size={20} />} 
          label="Home" 
          active={activeTab === 'dashboard'} 
          onClick={() => onTabChange('dashboard')} 
        />
        <MobileNavItem 
          icon={<MapIcon size={20} />} 
          label="Map" 
          active={activeTab === 'map'} 
          onClick={() => onTabChange('map')} 
        />
        <MobileNavItem 
          icon={<ShoppingCart size={20} />} 
          label="Order" 
          active={activeTab === 'orders'} 
          onClick={() => onTabChange('orders')} 
        />
        <MobileNavItem 
          icon={<CalendarDays size={20} />} 
          label="Plan" 
          active={activeTab === 'itinerary'} 
          onClick={() => onTabChange('itinerary')} 
        />
        <MobileNavItem 
          icon={<BookOpen size={20} />} 
          label="Dir" 
          active={activeTab === 'directory'} 
          onClick={() => onTabChange('directory')} 
        />
      </nav>
    </div>
  );
};

const NavItem = ({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg transition-all duration-200 ${
      active 
        ? 'bg-blue-600 text-white shadow-md shadow-blue-200' 
        : 'text-slate-600 hover:bg-slate-50 hover:text-blue-600'
    }`}
  >
    {icon}
    <span className="font-medium text-sm">{label}</span>
  </button>
);

const MobileNavItem = ({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`flex flex-col items-center space-y-1 min-w-[60px] ${active ? 'text-blue-600' : 'text-slate-400'}`}
  >
    {icon}
    <span className="text-[9px] font-bold uppercase tracking-wider">{label}</span>
  </button>
);
