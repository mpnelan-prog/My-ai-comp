
import React, { useState, useMemo, useEffect } from 'react';
import { Visit, VisitType, Doctor, Pharmacy, Product, ItineraryItem, Area } from '../types';
import { MapPin, Users, Pill, Save, Loader2, Sparkles, Check, Plus, Search, Map as MapIcon, ChevronRight, UserPlus, Calendar, Route } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface VisitFormProps {
  onSave: (visit: Visit) => void;
  isDayStarted: boolean;
  currentMileage: number;
  doctors: Doctor[];
  pharmacies: Pharmacy[];
  products: Product[];
  areas: Area[];
  pendingItineraryItem?: ItineraryItem;
  suggestedArea?: string;
}

export const VisitForm: React.FC<VisitFormProps> = ({ 
  onSave, 
  isDayStarted, 
  currentMileage, 
  doctors, 
  pharmacies, 
  products, 
  areas,
  pendingItineraryItem, 
  suggestedArea 
}) => {
  const [loading, setLoading] = useState(false);
  const [isManualEntry, setIsManualEntry] = useState(false);
  const [selectedArea, setSelectedArea] = useState(suggestedArea || '');
  const [searchTerm, setSearchTerm] = useState('');
  
  const [formData, setFormData] = useState({
    type: VisitType.DOCTOR,
    entityId: '',
    name: '', 
    area: suggestedArea || '',
    notes: '',
    selectedProducts: [] as string[]
  });

  // Auto-fill from itinerary if available
  useEffect(() => {
    if (pendingItineraryItem) {
      setFormData(prev => ({
        ...prev,
        type: pendingItineraryItem.type,
        entityId: pendingItineraryItem.entityId,
        name: pendingItineraryItem.name,
        area: pendingItineraryItem.area
      }));
    } else if (suggestedArea && !formData.area) {
       setFormData(prev => ({...prev, area: suggestedArea}));
       setSelectedArea(suggestedArea);
    }
  }, [pendingItineraryItem, suggestedArea]);

  const filteredEntities = useMemo(() => {
    const all = [
      ...doctors.map(d => ({ ...d, type: VisitType.DOCTOR })),
      ...pharmacies.map(p => ({ ...p, type: VisitType.PHARMACY }))
    ];
    
    return all.filter(e => {
      const matchesArea = !selectedArea || e.area === selectedArea;
      const matchesSearch = !searchTerm || e.name.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesArea && matchesSearch;
    });
  }, [doctors, pharmacies, selectedArea, searchTerm]);

  if (!isDayStarted) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4 text-center">
        <div className="p-12 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm max-w-md">
          <Calendar size={48} className="mx-auto text-slate-200 mb-6" />
          <h3 className="text-xl font-black mb-2 text-slate-800 uppercase tracking-tight">Trip Not Initiated</h3>
          <p className="text-slate-500 font-medium">You must start your field day from the dashboard before you can log visits.</p>
        </div>
      </div>
    );
  }

  const handleSelectEntity = (entity: any) => {
    setFormData({
      ...formData,
      type: entity.type,
      entityId: entity.id,
      name: entity.name,
      area: entity.area
    });
    setIsManualEntry(false);
  };

  const handleManualToggle = () => {
    setIsManualEntry(!isManualEntry);
    setFormData({
      ...formData,
      entityId: '',
      name: '',
      area: selectedArea || suggestedArea || '',
    });
  };

  const toggleProduct = (name: string) => {
    setFormData(prev => ({
      ...prev,
      selectedProducts: prev.selectedProducts.includes(name)
        ? prev.selectedProducts.filter(p => p !== name)
        : [...prev.selectedProducts, name]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.area) {
      alert("Please select a target or enter details manually.");
      return;
    }
    
    setLoading(true);

    if (!navigator.geolocation) {
      alert("Geolocation required for field logging.");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(async (pos) => {
      const visit: Visit = {
        id: Math.random().toString(36).substr(2, 9),
        type: formData.type,
        entityId: formData.entityId,
        name: formData.name,
        area: formData.area,
        location: {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          timestamp: Date.now()
        },
        timestamp: Date.now(),
        notes: formData.notes,
        samplesDistributed: formData.selectedProducts,
        mileageAtVisit: currentMileage
      };

      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = `Provide a 1-sentence sales strategic insight for a rep visiting ${visit.name} in ${visit.area}. Context: Promoting ${visit.samplesDistributed.join(', ')}. Focus on ROI.`;
        
        const result = await ai.models.generateContent({
          model: 'gemini-3-flash-preview',
          contents: prompt
        });
        visit.aiInsights = result.text;
      } catch (err) {
        visit.aiInsights = "Continue regular detailing schedule.";
      }

      onSave(visit);
      setLoading(false);
    }, (error) => {
      console.error(error);
      alert("Unable to capture GPS location. Logging visit requires active location services.");
      setLoading(false);
    }, { enableHighAccuracy: true });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase">Log Detailing Visit</h2>
        <div className="flex items-center space-x-2 text-[10px] text-slate-500 bg-white px-4 py-2 rounded-full border border-slate-100 shadow-sm font-black uppercase tracking-widest">
          <MapPin size={14} className="text-blue-500" />
          <span>Active GPS Sync</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 p-8">
            <div className="flex items-center justify-between mb-8">
              <h3 className="font-black text-slate-800 flex items-center text-base uppercase tracking-tight">
                <MapIcon size={24} className="mr-2 text-blue-600" />
                Select Target
              </h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Assigned Area</label>
                <select 
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500/20 font-black text-slate-700 text-sm appearance-none"
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                >
                  <option value="">Global View</option>
                  {areas.map(area => (
                    <option key={area.id} value={area.name}>{area.name}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Quick Search</label>
                <div className="relative">
                  <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500/20 font-bold"
                    placeholder="Search name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
              {filteredEntities.length > 0 ? (
                filteredEntities.map((entity: any) => (
                  <button
                    key={entity.id}
                    onClick={() => handleSelectEntity(entity)}
                    className={`w-full text-left p-5 rounded-2xl border transition-all flex items-center group ${
                      formData.entityId === entity.id 
                        ? 'bg-blue-600 border-blue-600 text-white shadow-xl scale-[1.02]' 
                        : 'bg-white border-slate-100 hover:border-blue-200 hover:bg-blue-50 text-slate-700'
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl mr-4 ${
                      formData.entityId === entity.id 
                        ? 'bg-white/20' 
                        : (entity.type === VisitType.DOCTOR ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600')
                    }`}>
                      {entity.type === VisitType.DOCTOR ? <Users size={20} /> : <Pill size={20} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-black truncate text-sm uppercase">{entity.name}</div>
                      <div className={`text-[9px] uppercase font-black tracking-[0.1em] ${formData.entityId === entity.id ? 'text-blue-100' : 'text-slate-400'}`}>
                        {entity.area} • {entity.specialty || 'Retail'}
                      </div>
                    </div>
                    {formData.entityId === entity.id && <Check size={20} />}
                  </button>
                ))
              ) : (
                <div className="text-center py-20 bg-slate-50 rounded-[2rem] border border-dashed border-slate-200 text-slate-400">
                  <Search size={32} className="mx-auto mb-2 opacity-10" />
                  <p className="text-[10px] font-black uppercase tracking-widest">No matching directory records</p>
                </div>
              )}
            </div>

            <div className="mt-8 pt-8 border-t border-slate-100">
              <button
                type="button"
                onClick={handleManualToggle}
                className={`w-full p-5 rounded-2xl border-2 border-dashed flex items-center justify-center space-x-3 transition-all ${
                  isManualEntry 
                    ? 'border-blue-500 bg-blue-50 text-blue-600' 
                    : 'border-slate-200 text-slate-400 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <UserPlus size={20} />
                <span className="font-black text-xs uppercase tracking-widest">Manual Entry Mode</span>
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <form onSubmit={handleSubmit} className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden sticky top-8">
            <div className="bg-slate-900 p-8 text-white">
              <h3 className="text-lg font-black flex items-center uppercase tracking-tight">
                <Save size={20} className="mr-2 text-blue-400" />
                Snapshot Data
              </h3>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-2">
                {formData.name ? `Logging visit to: ${formData.name}` : 'Awaiting target selection...'}
              </p>
            </div>

            <div className="p-8 space-y-6">
              {isManualEntry && (
                <div className="space-y-4 animate-in slide-in-from-top-2">
                  <div className="flex p-1 bg-slate-100 rounded-2xl">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, type: VisitType.DOCTOR })}
                      className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl transition-all font-black text-[10px] uppercase ${
                        formData.type === VisitType.DOCTOR ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'
                      }`}
                    >
                      <Users size={14} />
                      <span>Physician</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, type: VisitType.PHARMACY })}
                      className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl transition-all font-black text-[10px] uppercase ${
                        formData.type === VisitType.PHARMACY ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'
                      }`}
                    >
                      <Pill size={14} />
                      <span>Retail</span>
                    </button>
                  </div>
                  <input
                    required={isManualEntry}
                    className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold placeholder:text-slate-300"
                    placeholder="Entity Name"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                  />
                  <select 
                    required={isManualEntry}
                    className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold appearance-none"
                    value={formData.area}
                    onChange={e => setFormData({ ...formData, area: e.target.value })}
                  >
                    <option value="">-- Manual Area Select --</option>
                    {areas.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}
                  </select>
                </div>
              )}

              <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
                <div className="flex items-center space-x-2 mb-4 text-blue-600">
                  <Route size={18} />
                  <label className="text-[10px] font-black uppercase tracking-[0.2em]">Distance Tracker</label>
                </div>
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Genuine Mileage</p>
                    <p className="text-3xl font-black text-slate-800 tracking-tighter">{currentMileage.toFixed(2)} <span className="text-sm font-bold text-slate-400">KM</span></p>
                  </div>
                  <div className="text-right">
                    <div className="bg-blue-100 text-blue-700 px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest flex items-center border border-blue-200">
                      <MapPin size={10} className="mr-1.5" />
                      GPS Locked
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Strategic Detailing</label>
                <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto pr-1 custom-scrollbar">
                  {products.map(prod => (
                    <button
                      key={prod.id}
                      type="button"
                      onClick={() => toggleProduct(prod.name)}
                      className={`px-3 py-2 rounded-xl text-[9px] font-black flex items-center border transition-all uppercase tracking-widest ${
                        formData.selectedProducts.includes(prod.name)
                          ? 'bg-blue-600 border-blue-600 text-white shadow-lg'
                          : 'bg-white border-slate-200 text-slate-400 hover:border-blue-300'
                      }`}
                    >
                      {prod.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Rep Notes</label>
                <textarea
                  rows={3}
                  className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-[1.5rem] text-sm font-medium focus:ring-2 focus:ring-blue-500/10 transition-all outline-none"
                  placeholder="Capture specific prescribing habits or competitor gaps..."
                  value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>

              <button
                type="submit"
                disabled={loading || !formData.name}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-5 rounded-[1.5rem] shadow-xl shadow-blue-100 flex items-center justify-center space-x-3 transition-all active:scale-[0.98] disabled:opacity-50 uppercase tracking-widest text-xs"
              >
                {loading ? <Loader2 className="animate-spin" /> : <Check size={20} />}
                <span>{loading ? 'Validating Route...' : 'Finalize Detailing Log'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
