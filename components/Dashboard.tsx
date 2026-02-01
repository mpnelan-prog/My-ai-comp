
import React, { useState, useMemo } from 'react';
import { DailyStats, Visit, VisitType, Doctor, ItineraryItem, DeliverySchedule, Distributor, GeoLocation, DashboardSettings, UserProfile, SRI_LANKA_HOLIDAYS } from '../types';
import { 
  Play, 
  CheckCircle2, 
  MapPin, 
  Users, 
  Pill, 
  Route, 
  Clock, 
  Cake, 
  ChevronRight, 
  Map as MapIcon, 
  ArrowRight, 
  Navigation, 
  Truck, 
  ShoppingCart, 
  Loader2, 
  Power, 
  Flag, 
  Settings, 
  X, 
  ChevronDown,
  ClipboardCheck,
  AlertTriangle,
  Settings2,
  Box,
  LayoutGrid,
  BookOpen,
  Sparkles,
  Send,
  MessageSquare,
  Copy,
  ClipboardList,
  History,
  BarChart3,
  Package,
  CalendarDays,
  ShieldCheck,
  Palmtree,
  Tent
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface DashboardProps {
  stats: DailyStats;
  settings: DashboardSettings;
  onUpdateSettings: (settings: DashboardSettings) => void;
  onStartDay: (loc: GeoLocation) => void;
  onEndDay: (loc: GeoLocation) => void;
  recentVisits: Visit[];
  doctors: Doctor[];
  itinerary: ItineraryItem[];
  todayArea?: string;
  todayDeliveries: DeliverySchedule[];
  distributors: Distributor[];
  onLogVisitFromItinerary: () => void;
  onNavigate?: (tab: any) => void;
  userProfile: UserProfile;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  stats, 
  settings, 
  onUpdateSettings, 
  onStartDay, 
  onEndDay, 
  recentVisits, 
  doctors, 
  itinerary, 
  todayArea, 
  todayDeliveries, 
  distributors, 
  onLogVisitFromItinerary,
  onNavigate,
  userProfile
}) => {
  const [locating, setLocating] = useState(false);
  
  // Greeting state for birthday/holiday alerts
  const [activeGreetingTarget, setActiveGreetingTarget] = useState<{name: string, number: string, context: string} | null>(null);
  const [generating, setGenerating] = useState(false);
  const [generatedGreeting, setGeneratedGreeting] = useState('');

  const nextStop = useMemo(() => itinerary.find(i => i.status === 'pending'), [itinerary]);

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const holidayToday = SRI_LANKA_HOLIDAYS[todayStr];

  const nextHoliday = useMemo(() => {
    const today = new Date();
    const futureHolidays = Object.entries(SRI_LANKA_HOLIDAYS)
      .filter(([date]) => new Date(date) >= today)
      .sort(([dateA], [dateB]) => new Date(dateA).getTime() - new Date(dateB).getTime());
    return futureHolidays[0];
  }, []);

  const birthdayAlerts = useMemo(() => {
    const today = new Date();
    const alerts = [];
    for (let i = 0; i <= settings.birthdayThreshold; i++) {
      const checkDate = new Date();
      checkDate.setDate(today.getDate() + i);
      const m = checkDate.getMonth() + 1;
      const d = checkDate.getDate();
      const matches = doctors.filter(doc => {
        if (!doc.birthday) return false;
        const [_, bMonth, bDay] = doc.birthday.split('-').map(Number);
        return bMonth === m && bDay === d;
      }).map(doc => ({
        ...doc,
        isToday: i === 0,
        daysAway: i,
        formattedDate: checkDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      }));
      alerts.push(...matches);
    }
    return alerts;
  }, [doctors, settings.birthdayThreshold]);

  const handleStart = () => {
    setLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        onStartDay({ latitude: position.coords.latitude, longitude: position.coords.longitude, timestamp: Date.now() });
        setLocating(false);
      }, () => setLocating(false));
    }
  };

  const handleEnd = () => {
    if (!window.confirm("End field day? This captures final GPS.")) return;
    setLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        onEndDay({ latitude: position.coords.latitude, longitude: position.coords.longitude, timestamp: Date.now() });
        setLocating(false);
      });
    }
  };

  const handleGenerateGreeting = async (name: string, context: string) => {
    setGenerating(true);
    setGeneratedGreeting('');
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Generate a warm, professional ${context} greeting message from a Medical Rep named ${userProfile.name} to a healthcare professional named ${name}. Specifically acknowledge the Sri Lankan cultural context if it's a festival. Max 2 sentences. Mention rep contact: ${userProfile.contactNumber}.`;
      const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
      setGeneratedGreeting(response.text || `Wishing you a wonderful ${context}!`);
    } catch (e) {
      setGeneratedGreeting(`Warm greetings for the ${context}. Best wishes, ${userProfile.name}`);
    } finally {
      setGenerating(false);
    }
  };

  const handleSendGreeting = (number: string) => {
    const cleanNumber = number.replace(/\D/g, '');
    window.open(`https://wa.me/${cleanNumber}?text=${encodeURIComponent(generatedGreeting)}`, '_blank');
    setActiveGreetingTarget(null);
  };

  const quickActions = [
    { id: 'itinerary', icon: <CalendarDays />, label: 'Planner', desc: 'Route Schedule', color: 'bg-blue-50 text-blue-600' },
    { id: 'log', icon: <ClipboardList />, label: 'Visit', desc: 'Detailing Log', color: 'bg-indigo-50 text-indigo-600' },
    { id: 'map', icon: <MapIcon />, label: 'Map', desc: 'Territory View', color: 'bg-purple-50 text-purple-600' },
    { id: 'orders', icon: <ShoppingCart />, label: 'Order', desc: 'Collect Trade', color: 'bg-emerald-50 text-emerald-600' },
    { id: 'surveys', icon: <ClipboardCheck />, label: 'Survey', desc: 'Market Intel', color: 'bg-amber-50 text-amber-600' },
    { id: 'audits', icon: <AlertTriangle />, label: 'Audit', desc: 'Stock Review', color: 'bg-rose-50 text-rose-600' },
    { id: 'directory', icon: <BookOpen />, label: 'Directory', desc: 'Field Master', color: 'bg-slate-50 text-slate-600' },
    { id: 'analytics', icon: <BarChart3 />, label: 'Insights', desc: 'Performance', color: 'bg-sky-50 text-sky-600' },
    { id: 'products', icon: <Package />, label: 'Portfolio', desc: 'Product Master', color: 'bg-cyan-50 text-cyan-600' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12 relative">
      {activeGreetingTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden border-4 border-indigo-100">
            <div className="bg-indigo-600 p-8 text-white relative">
              <Sparkles className="absolute top-4 right-4 text-white/20" size={48} />
              <h3 className="text-xl font-black uppercase tracking-tight">{activeGreetingTarget.context}</h3>
              <p className="text-indigo-100 text-[10px] font-bold uppercase tracking-widest mt-1">Personalizing for {activeGreetingTarget.name}</p>
            </div>
            <div className="p-8 space-y-6">
              <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100 italic text-slate-700 text-sm min-h-[100px] flex items-center justify-center">
                {generating ? <Loader2 className="animate-spin text-indigo-500" /> : <p>{generatedGreeting || "Click to generate..."}</p>}
              </div>
              {!generatedGreeting && !generating && (
                <button onClick={() => handleGenerateGreeting(activeGreetingTarget.name, activeGreetingTarget.context)} className="w-full bg-indigo-600 text-white font-black py-4 rounded-2xl uppercase tracking-widest text-xs shadow-xl shadow-indigo-100">Generate Greeting</button>
              )}
              {generatedGreeting && (
                <button onClick={() => handleSendGreeting(activeGreetingTarget.number)} className="w-full bg-emerald-600 text-white font-black py-4 rounded-2xl uppercase tracking-widest text-xs flex items-center justify-center space-x-2 shadow-xl shadow-emerald-100">
                  <Send size={16} />
                  <span>Send WhatsApp</span>
                </button>
              )}
              <button onClick={() => setActiveGreetingTarget(null)} className="w-full text-slate-400 font-bold uppercase text-[10px] tracking-widest">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Holiday Alert Ribbon */}
      {holidayToday && (
        <div className="bg-amber-500 text-white p-4 rounded-3xl shadow-lg flex items-center justify-between px-8 animate-bounce mt-2">
          <div className="flex items-center space-x-4">
            <div className="bg-white/20 p-2 rounded-xl"><Palmtree size={24} /></div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest opacity-80">National Holiday Active</p>
              <h4 className="text-lg font-black uppercase tracking-tight">{holidayToday}</h4>
            </div>
          </div>
          <span className="bg-white/10 px-4 py-2 rounded-xl text-[10px] font-black uppercase border border-white/20">Retail Closures Likely</span>
        </div>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase">Field Performance</h2>
          <p className="text-slate-500 font-medium">Rep ID: {userProfile.repCode} | {userProfile.name}</p>
        </div>
        <div className="flex items-center space-x-3">
          {!stats.isDayStarted ? (
            <button onClick={handleStart} disabled={locating} className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black shadow-xl shadow-blue-100 flex items-center justify-center space-x-2 transition-all active:scale-95 disabled:opacity-50 uppercase tracking-widest text-xs">
              {locating ? <Loader2 className="animate-spin" size={20} /> : <Play size={18} fill="currentColor" />}
              <span>Start Trip</span>
            </button>
          ) : !stats.isDayEnded ? (
            <button onClick={handleEnd} disabled={locating} className="bg-slate-800 text-white px-6 py-3 rounded-2xl font-black shadow-xl flex items-center space-x-2 transition-all active:scale-95 disabled:opacity-50 uppercase tracking-widest text-[10px]">
              <Power size={18} />
              <span>End Day</span>
            </button>
          ) : (
            <div className="bg-slate-100 text-slate-500 px-6 py-3 rounded-2xl font-black flex items-center space-x-2 border border-slate-200 uppercase tracking-widest text-[10px]">
              <Flag size={18} />
              <span>Day Finalized</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-3xl p-8 border border-slate-100 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform text-blue-600 pointer-events-none"><MapIcon size={120} /></div>
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center space-x-2 text-blue-600 font-black text-[10px] uppercase tracking-widest mb-4">
                <Navigation size={16} />
                <span>Primary Rep Identity Active</span>
              </div>
              {nextStop ? (
                <>
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1">Upcoming Targeted Visit</p>
                  <h3 className="text-4xl font-black text-slate-800 mb-2 tracking-tight">{nextStop.name}</h3>
                  <p className="text-slate-500 font-black flex items-center text-xs uppercase tracking-widest"><MapPin size={16} className="mr-1.5 text-blue-400" />{nextStop.area} • {nextStop.type}</p>
                </>
              ) : (
                <div className="py-4">
                  <h3 className="text-xl font-black text-slate-300 uppercase italic tracking-widest">No pending visits scheduled</h3>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Holiday Card */}
        <div className="bg-gradient-to-br from-amber-500 to-orange-700 rounded-3xl p-8 text-white flex flex-col justify-between shadow-xl relative overflow-hidden">
          <Palmtree className="absolute bottom-0 right-0 -mr-4 -mb-4 opacity-20" size={100} />
          <div>
            <p className="text-amber-100 text-[10px] font-black uppercase tracking-widest mb-4">Upcoming SL Holiday</p>
            {nextHoliday ? (
              <>
                <h4 className="text-xl font-black uppercase tracking-tight leading-tight">{nextHoliday[1]}</h4>
                <p className="text-amber-100/70 text-[10px] font-black uppercase mt-2">{new Date(nextHoliday[0]).toLocaleDateString('en-US', { month: 'long', day: 'numeric', weekday: 'long' })}</p>
              </>
            ) : <p className="text-sm font-bold">No upcoming holidays tracked</p>}
          </div>
          <div className="mt-4 pt-4 border-t border-white/10">
            <p className="text-[9px] font-black uppercase tracking-widest">Prepare Seasonal Detailing Packs</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-[0.2em] flex items-center"><LayoutGrid size={18} className="mr-2 text-blue-600" />Control Center</h3>
          <span className="text-[9px] font-black text-slate-400 uppercase bg-slate-50 px-3 py-1 rounded-full border border-slate-100">Quick Access Portal</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-9 gap-4">
          {quickActions.map((action) => (
            <button key={action.id} onClick={() => onNavigate?.(action.id)} className="flex flex-col items-center group transition-all"><div className={`w-full aspect-square rounded-[1.5rem] ${action.color} flex items-center justify-center mb-3 shadow-sm border border-transparent group-hover:shadow-md group-hover:scale-105 group-hover:border-white transition-all`}>{React.cloneElement(action.icon as React.ReactElement, { size: 24, strokeWidth: 2.5 })}</div><span className="text-[10px] font-black text-slate-800 uppercase tracking-tight">{action.label}</span></button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center mb-8"><Route size={18} className="mr-2 text-blue-600" />Trip Timeline</h3>
          <div className="space-y-6 relative">
             <div className="absolute left-[21px] top-2 bottom-2 w-0.5 bg-slate-100 border-dashed border-l border-slate-200" />
             {recentVisits.length > 0 ? recentVisits.map((v, i) => (
               <div key={i} className="relative flex items-center space-x-4 pl-12">
                  <div className="absolute left-0 w-11 h-11 bg-white border-2 border-slate-100 rounded-2xl flex items-center justify-center text-slate-400 shadow-sm transition-transform hover:scale-110"><MapPin size={18} /></div>
                  <div className="flex-1">
                    <p className="text-xs font-black text-slate-800 uppercase tracking-tight">{v.name}</p>
                    <p className="text-[9px] font-black text-blue-600 uppercase tracking-widest">{v.mileageAtVisit} KM Marker • {new Date(v.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                  <ChevronRight size={14} className="text-slate-200" />
               </div>
             )) : <div className="text-center py-10"><History size={48} className="mx-auto mb-4 text-slate-200 opacity-20" /><p className="uppercase text-[10px] font-black text-slate-300 tracking-widest">Waiting for field activity</p></div>}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="bg-rose-50 border-2 border-rose-200 rounded-[2rem] p-6 shadow-sm">
            <h3 className="text-xs font-black text-rose-900 tracking-widest uppercase mb-6 flex items-center"><Cake className="mr-2" />Upcoming Birthdays</h3>
            <div className="space-y-3">
              {birthdayAlerts.length > 0 ? birthdayAlerts.map(doc => (
                <div key={doc.id} className="bg-white p-4 rounded-2xl border border-rose-100 shadow-sm flex items-center justify-between group hover:border-rose-300 transition-all">
                  <div className="flex-1 min-w-0">
                    <p className="font-black text-slate-800 text-sm uppercase truncate">{doc.name}</p>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">{doc.area} • {doc.formattedDate}</p>
                  </div>
                  <button onClick={() => { setActiveGreetingTarget({name: doc.name, number: doc.contactNumber, context: 'Birthday'}); handleGenerateGreeting(doc.name, 'Birthday'); }} className="p-2 bg-rose-500 text-white rounded-xl shadow-lg hover:bg-rose-600 transition-all active:scale-90"><Sparkles size={16} /></button>
                </div>
              )) : <div className="text-center py-8"><p className="text-[9px] font-black uppercase tracking-widest text-rose-300 mb-2">No celebrations today</p><div className="bg-white/50 inline-block p-4 rounded-full border border-rose-100 shadow-inner"><Cake size={32} className="text-rose-100" /></div></div>}
            </div>
          </div>

          <div className="bg-indigo-600 rounded-[2rem] p-8 text-white shadow-xl relative overflow-hidden group">
             <Tent className="absolute top-0 right-0 p-8 text-white opacity-5 -mr-10 -mt-10 group-hover:scale-110 transition-transform" size={160} />
             <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-4 text-indigo-200">Holiday Outreach</p>
             <h4 className="text-xl font-black uppercase tracking-tight mb-4 leading-tight">Send Festive <br/>Greetings</h4>
             <button onClick={() => onNavigate?.('directory')} className="bg-white text-indigo-600 px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center space-x-2 shadow-lg active:scale-95 transition-all">
                <Sparkles size={14} />
                <span>Open Directory</span>
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};
