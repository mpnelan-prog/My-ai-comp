
import React, { useState, useMemo } from 'react';
import { Doctor, Pharmacy, Distributor, DeliverySchedule, VisitType, ItineraryItem, DayPlan, Area, SRI_LANKA_HOLIDAYS } from '../types';
import { 
  Plus, 
  Search, 
  Trash2, 
  MapPin, 
  CheckCircle2, 
  CalendarDays,
  Sparkles,
  Navigation,
  Pill,
  Users,
  ChevronUp,
  ChevronDown,
  Loader2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Edit2,
  Map as MapIcon,
  Truck,
  ShoppingCart,
  CalendarCheck,
  ArrowRight,
  X,
  Palmtree,
  Info
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface ItineraryProps {
  monthlyPlan: Record<string, DayPlan>;
  deliverySchedules: DeliverySchedule[];
  distributors: Distributor[];
  doctors: Doctor[];
  pharmacies: Pharmacy[];
  areas: Area[];
  onUpdateDayPlan: (plan: DayPlan) => void;
  onAddDeliverySchedule: (sched: DeliverySchedule) => void;
  onLogVisit: () => void;
}

export const Itinerary: React.FC<ItineraryProps> = ({ 
  monthlyPlan, 
  deliverySchedules, 
  distributors, 
  doctors, 
  pharmacies, 
  areas,
  onUpdateDayPlan, 
  onAddDeliverySchedule, 
  onLogVisit 
}) => {
  const [viewMode, setViewMode] = useState<'calendar' | 'day' | 'deliveries'>('calendar');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDayStr, setSelectedDayStr] = useState<string>(new Date().toISOString().split('T')[0]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [optimizing, setOptimizing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Delivery Form State
  const [deliveryForm, setDeliveryForm] = useState({
    distributorId: '',
    area: '',
    date: selectedDayStr
  });

  const daysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  const monthYearStr = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const activePlan = useMemo(() => 
    monthlyPlan[selectedDayStr] || { date: selectedDayStr, area: '', stops: [] }
  , [monthlyPlan, selectedDayStr]);

  const activeDeliveries = useMemo(() => 
    deliverySchedules.filter(d => d.date === selectedDayStr)
  , [deliverySchedules, selectedDayStr]);

  const holidayOnSelectedDay = SRI_LANKA_HOLIDAYS[selectedDayStr];

  const filteredEntities = useMemo(() => {
    const all = [
      ...doctors.map(d => ({ ...d, type: VisitType.DOCTOR })),
      ...pharmacies.map(p => ({ ...p, type: VisitType.PHARMACY }))
    ];
    return all.filter(e => 
      !activePlan.stops.find(item => item.entityId === e.id) &&
      e.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [doctors, pharmacies, activePlan, searchTerm]);

  const handleUpdateArea = (area: string) => {
    onUpdateDayPlan({ ...activePlan, area });
  };

  const handleAddDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliveryForm.distributorId || !deliveryForm.area) return;
    onAddDeliverySchedule({
      id: Math.random().toString(36).substr(2, 9),
      ...deliveryForm,
      date: selectedDayStr
    });
    setShowDeliveryModal(false);
    setDeliveryForm({ distributorId: '', area: '', date: selectedDayStr });
  };

  const addToItinerary = (entity: any) => {
    const newItem: ItineraryItem = {
      id: Math.random().toString(36).substr(2, 9),
      entityId: entity.id,
      type: entity.type,
      name: entity.name,
      area: entity.area,
      status: 'pending'
    };
    onUpdateDayPlan({ ...activePlan, stops: [...activePlan.stops, newItem] });
    setShowAddModal(false);
  };

  const removeItem = (id: string) => {
    onUpdateDayPlan({ ...activePlan, stops: activePlan.stops.filter(i => i.id !== id) });
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const newStops = [...activePlan.stops];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex >= 0 && targetIndex < newStops.length) {
      [newStops[index], newStops[targetIndex]] = [newStops[targetIndex], newStops[index]];
      onUpdateDayPlan({ ...activePlan, stops: newStops });
    }
  };

  const optimizeDay = async () => {
    if (activePlan.stops.length < 2) return;
    setOptimizing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const stopsText = activePlan.stops.filter(i => i.status === 'pending').map(i => `${i.name} in ${i.area}`).join(', ');
      
      const prompt = `Optimize visit route in Sri Lanka for: ${stopsText}. Return ONLY JSON array of names in best sequence. ["Name1", "Name2", ...]`;
      const result = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { 
          responseMimeType: "application/json",
          thinkingConfig: { thinkingBudget: 4000 }
        }
      });

      const newOrder = JSON.parse(result.text || "[]");
      if (Array.isArray(newOrder) && newOrder.length > 0) {
        const sorted = [...activePlan.stops].sort((a, b) => {
          const aI = newOrder.indexOf(a.name);
          const bI = newOrder.indexOf(b.name);
          return (aI === -1 ? 999 : aI) - (bI === -1 ? 999 : bI);
        });
        onUpdateDayPlan({ ...activePlan, stops: sorted });
      }
    } catch (e) { console.error(e); }
    setOptimizing(false);
  };

  const handleSyncVisitToDelivery = (sched: DeliverySchedule) => {
    setSelectedDayStr(sched.date);
    const plan = monthlyPlan[sched.date] || { date: sched.date, area: '', stops: [] };
    onUpdateDayPlan({ ...plan, area: sched.area });
    setViewMode('day');
  };

  const renderCalendar = () => {
    const totalDays = daysInMonth(currentDate);
    const offset = firstDayOfMonth(currentDate);
    const days = [];
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    for (let i = 0; i < offset; i++) {
      days.push(<div key={`empty-${i}`} className="h-24 md:h-32 bg-slate-50/50 border border-slate-100" />);
    }

    for (let d = 1; d <= totalDays; d++) {
      const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const plan = monthlyPlan[dateStr];
      const delivs = deliverySchedules.filter(ds => ds.date === dateStr);
      const holiday = SRI_LANKA_HOLIDAYS[dateStr];
      const isSelected = selectedDayStr === dateStr;
      const isToday = new Date().toISOString().split('T')[0] === dateStr;

      days.push(
        <button
          key={d}
          onClick={() => { setSelectedDayStr(dateStr); setViewMode('day'); }}
          className={`h-24 md:h-32 p-2 border border-slate-100 text-left transition-all hover:bg-blue-50/50 relative group ${
            isSelected ? 'bg-blue-50 ring-2 ring-blue-500 ring-inset z-10' : holiday ? 'bg-amber-50/50' : 'bg-white'
          }`}
        >
          <span className={`text-[10px] font-black ${isToday ? 'bg-blue-600 text-white px-2 py-0.5 rounded-full' : holiday ? 'text-amber-600' : 'text-slate-300'}`}>
            {d}
          </span>
          {holiday && (
            <div className="mt-1 text-[7px] font-black text-amber-700 leading-tight uppercase tracking-tighter">
              🌴 {holiday}
            </div>
          )}
          {plan && plan.area && (
            <div className="mt-1 text-[8px] font-black text-blue-700 bg-blue-100 px-1 py-0.5 rounded truncate uppercase tracking-tighter">
              {plan.area}
            </div>
          )}
          {delivs.length > 0 && (
            <div className="mt-1 text-[8px] font-black text-amber-700 bg-amber-100 px-1 py-0.5 rounded truncate uppercase tracking-tighter flex items-center">
              <Truck size={8} className="mr-0.5" /> DELIV ({delivs.length})
            </div>
          )}
          {plan && plan.stops.length > 0 && (
            <div className="mt-1 text-[8px] text-slate-400 font-bold uppercase">
              {plan.stops.length} Visits
            </div>
          )}
        </button>
      );
    }

    return (
      <div className="grid grid-cols-7 border-t border-l border-slate-200 shadow-xl shadow-slate-200/50 rounded-2xl overflow-hidden">
        {weekDays.map(w => (
          <div key={w} className="bg-slate-50 py-3 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest border-r border-b border-slate-200">
            {w}
          </div>
        ))}
        {days}
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Field Itinerary</h2>
          <p className="text-slate-500 text-sm font-medium">Coordinate with logistics and sync with Sri Lankan public holidays.</p>
        </div>
        <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <button onClick={() => setViewMode('calendar')} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${viewMode === 'calendar' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500'}`}>Calendar</button>
          <button onClick={() => setViewMode('day')} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${viewMode === 'day' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500'}`}>Day Planner</button>
          <button onClick={() => setViewMode('deliveries')} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${viewMode === 'deliveries' ? 'bg-amber-600 text-white shadow-lg' : 'text-slate-500'}`}>Deliveries</button>
        </div>
      </div>

      {viewMode === 'calendar' ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
            <h3 className="text-xl font-black text-slate-800">{monthYearStr}</h3>
            <div className="flex space-x-2">
              <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))} className="p-2 hover:bg-slate-100 rounded-xl border border-slate-200"><ChevronLeft size={20} /></button>
              <button onClick={() => setCurrentDate(new Date())} className="px-4 py-2 hover:bg-slate-100 rounded-xl text-xs font-black text-slate-600 border border-slate-200 uppercase tracking-wider">Today</button>
              <button onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))} className="p-2 hover:bg-slate-100 rounded-xl border border-slate-200"><ChevronRight size={20} /></button>
            </div>
          </div>
          {renderCalendar()}
        </div>
      ) : viewMode === 'day' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-2 text-blue-600">
                  <Calendar size={20} />
                  <span className="font-black text-sm uppercase tracking-wider">{new Date(selectedDayStr).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                </div>
                <button onClick={() => setViewMode('calendar')} className="text-[10px] font-black text-slate-400 hover:text-blue-600 uppercase tracking-widest">Pick Date</button>
              </div>

              {holidayOnSelectedDay && (
                <div className="mb-6 p-4 bg-amber-50 border-2 border-amber-200 rounded-2xl flex items-start space-x-3 animate-pulse">
                   <Palmtree className="text-amber-600 shrink-0" size={20} />
                   <div>
                     <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Public Holiday</p>
                     <p className="text-sm font-black text-amber-800 leading-tight">{holidayOnSelectedDay}</p>
                     <p className="text-[9px] text-amber-600/70 font-bold uppercase mt-1">Pharmacy retail closures possible</p>
                   </div>
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Planned Area</label>
                  <div className="relative">
                    <MapIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input 
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-black text-slate-800 placeholder:text-slate-300"
                      placeholder="e.g. Negombo"
                      value={activePlan.area}
                      onChange={e => handleUpdateArea(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            {activeDeliveries.length > 0 && (
              <div className="bg-emerald-50 p-8 rounded-3xl border-2 border-emerald-200 shadow-sm animate-in zoom-in-95">
                <div className="flex items-center space-x-3 mb-4">
                  <Truck className="text-emerald-600" size={24} />
                  <h4 className="font-black text-emerald-900 uppercase tracking-wider text-sm">Logistics Sync</h4>
                </div>
                <div className="space-y-3">
                  {activeDeliveries.map(del => {
                    const dist = distributors.find(d => d.id === del.distributorId);
                    return (
                      <div key={del.id} className="bg-white/80 p-3 rounded-2xl border border-emerald-100 flex items-center justify-between">
                        <div>
                          <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{dist?.name}</p>
                          <p className="text-xs font-bold text-emerald-800">Delivery in {del.area}</p>
                        </div>
                        <ShoppingCart size={14} className="text-emerald-400" />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="bg-slate-800 rounded-3xl p-8 text-white shadow-xl shadow-slate-200">
              <Sparkles size={32} className="mb-4 text-blue-400" />
              <h3 className="text-xl font-black mb-2 tracking-tight">Sequence Optimizer</h3>
              <p className="text-slate-400 text-xs mb-6 leading-relaxed font-medium">AI re-orders your visits based on location and SL traffic patterns.</p>
              <button 
                onClick={optimizeDay}
                disabled={optimizing || activePlan.stops.length < 2}
                className="w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-sm shadow-xl shadow-blue-900 active:scale-95 transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                {optimizing ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                <span>Run Optimization</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-black text-slate-800 flex items-center tracking-tight uppercase text-sm">
                  <CalendarCheck size={18} className="mr-2 text-blue-500" />
                  Planned Visits ({activePlan.stops.length})
                </h3>
                <button onClick={() => setShowAddModal(true)} className="px-6 py-3 bg-blue-600 text-white rounded-2xl font-black text-xs shadow-xl shadow-blue-100 flex items-center space-x-2 active:scale-95 transition-transform"><Plus size={16} /><span>Sync Stop</span></button>
              </div>
              <div className="p-6 space-y-4">
                {activePlan.stops.length > 0 ? activePlan.stops.map((item, index) => (
                    <div key={item.id} className="group flex items-center p-4 rounded-2xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50/50 transition-all">
                      <div className="mr-4 flex flex-col items-center">
                        <div className="w-8 h-8 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center text-[10px] font-black group-hover:bg-blue-600 group-hover:text-white transition-all">{index + 1}</div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-0.5">
                          <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase ${item.type === VisitType.DOCTOR ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'}`}>{item.type}</span>
                          <span className="text-[10px] text-slate-400 font-black uppercase truncate tracking-tighter">{item.area}</span>
                        </div>
                        <h4 className="font-black text-slate-800 truncate leading-tight">{item.name}</h4>
                      </div>
                      <div className="flex items-center space-x-1">
                        <button onClick={() => removeItem(item.id)} className="p-2 text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
                      </div>
                    </div>
                  )) : (
                  <div className="py-24 text-center text-slate-300">
                    <CalendarDays size={64} className="mx-auto mb-4 opacity-5" />
                    <p className="text-sm font-black uppercase tracking-widest">No stops for this date</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
           <div className="flex items-center justify-between"><h3 className="text-2xl font-black text-slate-800 uppercase tracking-tight">Logistics Master View</h3><button onClick={() => setShowDeliveryModal(true)} className="px-6 py-3 bg-amber-600 text-white rounded-2xl font-black text-xs shadow-xl shadow-amber-100 flex items-center space-x-2 active:scale-95 transition-transform"><Plus size={16} /><span>Log Delivery</span></button></div>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{deliverySchedules.length > 0 ? deliverySchedules.map(sched => <div key={sched.id} className="bg-white p-8 rounded-[2rem] border-2 border-slate-100 shadow-lg hover:shadow-xl hover:border-amber-200 transition-all group overflow-hidden relative"><div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform text-amber-600"><Truck size={100} /></div><div className="relative z-10"><div className="flex items-center justify-between mb-6"><div className="p-3 bg-amber-100 text-amber-600 rounded-2xl shadow-sm"><Truck size={28} /></div><div className="text-right"><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Schedule Date</p><span className="text-xs font-black text-amber-700 bg-amber-50 px-3 py-1.5 rounded-xl uppercase tracking-widest border border-amber-100">{sched.date}</span></div></div><div className="mb-6"><p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Logistics Partner</p><h4 className="font-black text-slate-800 text-2xl leading-tight mb-4 group-hover:text-amber-700 transition-colors">{distributors.find(d => d.id === sched.distributorId)?.name}</h4><div className="flex items-center space-x-2 text-amber-600"><MapPin size={16} /><span className="text-xs font-black uppercase tracking-widest">In {sched.area}</span></div></div><div className="pt-6 border-t border-slate-100"><button onClick={() => handleSyncVisitToDelivery(sched)} className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-100 flex items-center justify-center space-x-3 transition-all active:scale-95 uppercase tracking-widest text-[10px]"><ArrowRight size={16} /><span>Sync My Visit</span></button></div></div></div>) : <div className="col-span-full py-32 text-center text-slate-300"><Truck size={64} className="mx-auto mb-4 opacity-5" /><p className="text-sm font-black uppercase tracking-widest">No deliveries scheduled</p></div>}</div>
        </div>
      )}

      {/* Add Stop Modal (re-used) */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50"><h3 className="text-xl font-black text-slate-800 uppercase tracking-tight">Sync Stop</h3><button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 font-bold p-2">✕</button></div>
            <div className="p-8">
              <div className="relative mb-6"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} /><input className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-700" placeholder="Filter directory..." autoFocus value={searchTerm} onChange={e => setSearchTerm(e.target.value)} /></div>
              <div className="max-h-80 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                {filteredEntities.map(e => (
                  <button key={e.id} onClick={() => addToItinerary(e)} className="w-full text-left p-4 rounded-2xl border border-slate-100 hover:bg-blue-50 flex items-center group transition-all"><div className={`p-3 rounded-xl mr-4 ${e.type === VisitType.DOCTOR ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}`}>{e.type === VisitType.DOCTOR ? <Users size={20} /> : <Pill size={20} />}</div><div className="flex-1"><div className="font-black text-slate-800 leading-tight">{e.name}</div><div className="text-[10px] text-slate-400 font-black uppercase tracking-widest mt-0.5">{e.area}</div></div><Plus size={20} className="text-slate-200 group-hover:text-blue-600 transition-colors" /></button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
