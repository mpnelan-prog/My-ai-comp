
import React, { useState, useMemo } from 'react';
import { Doctor, Pharmacy, Distributor, VisitType, Product, GeoLocation, Area, Specialty, UserProfile } from '../types';
import { Plus, Users, Pill, Search, MapPin, Stethoscope, Phone, Cake, Book, Filter, Check, Tag, Truck, UserCircle, Navigation, Loader2, Edit2, X, Globe, Settings, Map as MapIcon, Trash2, AlertCircle, ChevronDown, Package, Sparkles, Send, MessageSquare, Copy } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface DirectoryProps {
  doctors: Doctor[];
  pharmacies: Pharmacy[];
  distributors: Distributor[];
  products: Product[];
  areas: Area[];
  specialties: Specialty[];
  onAddDoctor: (doc: Doctor) => void;
  onUpdateDoctor: (doc: Doctor) => void;
  onAddPharmacy: (pharma: Pharmacy) => void;
  onUpdatePharmacy: (pharma: Pharmacy) => void;
  onAddDistributor: (dist: Distributor) => void;
  onUpdateDistributor: (dist: Distributor) => void;
  onAddArea: (area: Area) => void;
  onDeleteArea: (id: string) => void;
  onAddSpecialty: (spec: Specialty) => void;
  userProfile: UserProfile;
}

const initialFormData = {
  name: '',
  specialty: '',
  contact: '',
  area: '',
  birthday: '',
  notes: '',
  selectedProducts: [] as string[],
  contactNumber: '',
  areasCovered: '',
  location: undefined as GeoLocation | undefined
};

export const Directory: React.FC<DirectoryProps> = ({ 
  doctors, pharmacies, distributors, products, 
  areas, specialties,
  onAddDoctor, onUpdateDoctor, 
  onAddPharmacy, onUpdatePharmacy, 
  onAddDistributor, onUpdateDistributor,
  onAddArea, onDeleteArea, onAddSpecialty,
  userProfile
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'doctors' | 'pharmacies' | 'distributors' | 'areas'>('doctors');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [locating, setLocating] = useState(false);
  
  // Greeting Suite State
  const [activeGreetingTarget, setActiveGreetingTarget] = useState<{name: string, number: string, type: string, extra?: string} | null>(null);
  const [generatedGreeting, setGeneratedGreeting] = useState('');
  const [generating, setGenerating] = useState(false);

  // Quick-Add States
  const [showAreaPrompt, setShowAreaPrompt] = useState(false);
  const [newAreaName, setNewAreaName] = useState('');
  const [showSpecialtyPrompt, setShowSpecialtyPrompt] = useState(false);
  const [newSpecialtyName, setNewSpecialtyName] = useState('');

  // Dedicated Area Management State
  const [standaloneAreaName, setStandaloneAreaName] = useState('');

  // Categorization Filters
  const [filterArea, setFilterArea] = useState('');
  const [filterSpecialty, setFilterSpecialty] = useState('');
  const [filterProduct, setFilterProduct] = useState('');

  const [formData, setFormData] = useState(initialFormData);

  // Helper to check if current specialty is a GP type
  const isGPSpecialty = useMemo(() => {
    const s = formData.specialty.toLowerCase();
    return s.includes('gp') || s.includes('general practitioner') || s.includes('general physician');
  }, [formData.specialty]);

  const handleGetCurrentLocation = () => {
    setLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        setFormData(prev => ({
          ...prev,
          location: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            timestamp: Date.now()
          }
        }));
        setLocating(false);
      }, (error) => {
        console.error("Error getting location", error);
        alert("Unable to fetch location. Please ensure GPS is enabled in your device settings.");
        setLocating(false);
      });
    } else {
      alert("Geolocation is not supported by this browser.");
      setLocating(false);
    }
  };

  const handleAddQuickArea = () => {
    if (!newAreaName.trim()) return;
    const newArea = { id: Math.random().toString(36).substr(2, 9), name: newAreaName.trim() };
    onAddArea(newArea);
    setFormData({ ...formData, area: newArea.name });
    setNewAreaName('');
    setShowAreaPrompt(false);
  };

  const handleAddStandaloneArea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!standaloneAreaName.trim()) return;
    const newArea = { id: Math.random().toString(36).substr(2, 9), name: standaloneAreaName.trim() };
    onAddArea(newArea);
    setStandaloneAreaName('');
    alert(`Area '${newArea.name}' added to territories.`);
  };

  const handleAddQuickSpecialty = () => {
    if (!newSpecialtyName.trim()) return;
    const newSpec = { id: Math.random().toString(36).substr(2, 9), name: newSpecialtyName.trim() };
    onAddSpecialty(newSpec);
    setFormData({ ...formData, specialty: newSpec.name });
    setNewSpecialtyName('');
    setShowSpecialtyPrompt(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name) {
      alert("Please enter a name.");
      return;
    }

    if (activeSubTab !== 'distributors' && activeSubTab !== 'areas' && !formData.area) {
      alert("Please select a territory area.");
      return;
    }

    if (activeSubTab === 'doctors' && isGPSpecialty && !formData.location) {
      alert("GPS location capture is MANDATORY for General Practitioners. Please capture location now.");
      handleGetCurrentLocation();
      return;
    }

    const id = editingId || Math.random().toString(36).substr(2, 9);
    
    if (activeSubTab === 'doctors') {
      const payload: Doctor = {
        id,
        name: formData.name,
        specialty: formData.specialty,
        area: formData.area,
        contactNumber: formData.contactNumber,
        birthday: formData.birthday,
        notes: formData.notes,
        promotedProducts: formData.selectedProducts,
        location: formData.location,
        assignedRepCode: userProfile.repCode
      };
      editingId ? onUpdateDoctor(payload) : onAddDoctor(payload);
    } else if (activeSubTab === 'pharmacies') {
      const payload: Pharmacy = {
        id,
        name: formData.name,
        contactPerson: formData.contact,
        contactNumber: formData.contactNumber,
        area: formData.area,
        location: formData.location,
        assignedRepCode: userProfile.repCode
      };
      editingId ? onUpdatePharmacy(payload) : onAddPharmacy(payload);
    } else {
      const payload: Distributor = {
        id,
        name: formData.name,
        contactPerson: formData.contact,
        contactNumber: formData.contactNumber,
        areasCovered: formData.areasCovered.split(',').map(a => a.trim())
      };
      editingId ? onUpdateDistributor(payload) : onAddDistributor(payload);
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setEditingId(null);
    setShowAddForm(false);
  };

  const handleEditDoctor = (doc: Doctor) => {
    setActiveSubTab('doctors');
    setEditingId(doc.id);
    setFormData({
      ...initialFormData,
      name: doc.name,
      specialty: doc.specialty,
      area: doc.area,
      contactNumber: doc.contactNumber,
      birthday: doc.birthday,
      notes: doc.notes,
      selectedProducts: doc.promotedProducts,
      location: doc.location
    });
    setShowAddForm(true);
  };

  const handleEditPharmacy = (p: Pharmacy) => {
    setActiveSubTab('pharmacies');
    setEditingId(p.id);
    setFormData({
      ...initialFormData,
      name: p.name,
      contact: p.contactPerson,
      contactNumber: p.contactNumber || '',
      area: p.area,
      location: p.location
    });
    setShowAddForm(true);
  };

  const handleEditDistributor = (d: Distributor) => {
    setActiveSubTab('distributors');
    setEditingId(d.id);
    setFormData({
      ...initialFormData,
      name: d.name,
      contact: d.contactPerson,
      contactNumber: d.contactNumber,
      areasCovered: d.areasCovered.join(', ')
    });
    setShowAddForm(true);
  };

  const addProductToSelection = (productName: string) => {
    if (!productName) return;
    if (formData.selectedProducts.includes(productName)) return;
    
    setFormData(prev => ({
      ...prev,
      selectedProducts: [...prev.selectedProducts, productName]
    }));
  };

  const removeProductFromSelection = (productName: string) => {
    setFormData(prev => ({
      ...prev,
      selectedProducts: prev.selectedProducts.filter(name => name !== productName)
    }));
  };

  const handleGenerateGreeting = async () => {
    if (!activeGreetingTarget) return;
    setGenerating(true);
    setGeneratedGreeting('');
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Generate a warm, professional seasonal greeting message (e.g. for a holiday, New Year, or local Sri Lankan festival) from a Medical Representative named ${userProfile.name} to a ${activeGreetingTarget.type} named ${activeGreetingTarget.name}. ${activeGreetingTarget.extra ? `Doctor specialty: ${activeGreetingTarget.extra}.` : ''} Keep it elegant and respectful. Mention the representative's contact: ${userProfile.contactNumber}. Maximum 3 sentences. No placeholders.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });
      
      setGeneratedGreeting(response.text || "Best wishes for a prosperous season ahead!");
    } catch (e) {
      setGeneratedGreeting(`Warm seasonal greetings to you! Wishing you success and happiness. Best, ${userProfile.name}`);
    } finally {
      setGenerating(false);
    }
  };

  const handleSendGreeting = () => {
    if (!generatedGreeting || !activeGreetingTarget?.number) return;
    const cleanNumber = activeGreetingTarget.number.replace(/\D/g, '');
    const encodedText = encodeURIComponent(generatedGreeting);
    window.open(`https://wa.me/${cleanNumber}?text=${encodedText}`, '_blank');
    setActiveGreetingTarget(null);
  };

  const formatBirthday = (dateStr: string) => {
    if (!dateStr) return 'Not set';
    try {
      const [year, month, day] = dateStr.split('-');
      const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });
    } catch (e) {
      return dateStr;
    }
  };

  const filteredDoctors = useMemo(() => {
    return doctors.filter(doc => {
      const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesArea = !filterArea || doc.area === filterArea;
      const matchesSpecialty = !filterSpecialty || doc.specialty === filterSpecialty;
      const matchesProduct = !filterProduct || doc.promotedProducts.includes(filterProduct);
      return matchesSearch && matchesArea && matchesSpecialty && matchesProduct;
    });
  }, [doctors, searchTerm, filterArea, filterSpecialty, filterProduct]);

  const filteredPharmacies = useMemo(() => {
    return pharmacies.filter(pharma => {
      const matchesSearch = pharma.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesArea = !filterArea || pharma.area === filterArea;
      return matchesSearch && matchesArea;
    });
  }, [pharmacies, searchTerm, filterArea]);

  const filteredDistributors = useMemo(() => {
    return distributors.filter(dist => {
      const matchesSearch = dist.name.toLowerCase().includes(searchTerm.toLowerCase()) || dist.contactPerson.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesArea = !filterArea || dist.areasCovered.includes(filterArea);
      return matchesSearch && matchesArea;
    });
  }, [distributors, searchTerm, filterArea]);

  const filteredAreas = useMemo(() => {
    return areas.filter(a => a.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [areas, searchTerm]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight uppercase">Field Directory</h2>
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 w-full md:w-64"
              placeholder="Quick search..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          {activeSubTab !== 'areas' && (
            <button
              onClick={() => { resetForm(); setShowAddForm(true); }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-bold flex items-center space-x-2 transition-all shadow-lg active:scale-95 uppercase tracking-widest text-[10px]"
            >
              <Plus size={18} />
              <span>Add New Record</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm flex-1 overflow-x-auto">
          <button onClick={() => setActiveSubTab('doctors')} className={`flex-1 px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all whitespace-nowrap ${activeSubTab === 'doctors' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>Doctors ({filteredDoctors.length})</button>
          <button onClick={() => setActiveSubTab('pharmacies')} className={`flex-1 px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all whitespace-nowrap ${activeSubTab === 'pharmacies' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>Pharmacies ({filteredPharmacies.length})</button>
          <button onClick={() => setActiveSubTab('distributors')} className={`flex-1 px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all whitespace-nowrap ${activeSubTab === 'distributors' ? 'bg-amber-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>Distributors ({filteredDistributors.length})</button>
          <button onClick={() => setActiveSubTab('areas')} className={`flex-1 px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all whitespace-nowrap ${activeSubTab === 'areas' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}>Territories ({filteredAreas.length})</button>
        </div>
      </div>

      {/* Greeting Modal */}
      {activeGreetingTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border-4 border-indigo-100">
            <div className="bg-gradient-to-r from-indigo-700 to-blue-800 p-8 text-white relative">
              <Sparkles className="absolute top-4 right-4 text-white/20" size={48} />
              <h3 className="text-xl font-black uppercase tracking-tight flex items-center">
                <MessageSquare className="mr-3" />
                Seasonal Greeting Engine
              </h3>
              <p className="text-indigo-100/70 text-[10px] font-bold uppercase tracking-widest mt-1">Generating message for {activeGreetingTarget.name}</p>
            </div>
            
            <div className="p-8 space-y-6">
              <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 relative min-h-[120px] flex items-center justify-center italic text-slate-600 text-sm">
                {generating ? (
                  <div className="flex flex-col items-center space-y-2">
                    <Loader2 size={24} className="animate-spin text-indigo-500" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Gemini crafting message...</span>
                  </div>
                ) : (
                  <p className="font-medium leading-relaxed">{generatedGreeting || "Awaiting generation..."}</p>
                )}
                {generatedGreeting && (
                  <button 
                    onClick={() => navigator.clipboard.writeText(generatedGreeting)} 
                    className="absolute bottom-3 right-3 p-2 bg-white text-slate-400 hover:text-indigo-600 rounded-lg border shadow-sm transition-all"
                  >
                    <Copy size={14} />
                  </button>
                )}
              </div>

              {!generatedGreeting && !generating && (
                <button 
                  onClick={handleGenerateGreeting}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-2xl flex items-center justify-center space-x-2 transition-all active:scale-95 uppercase tracking-widest text-xs"
                >
                  <Sparkles size={16} />
                  <span>Generate AI Greeting</span>
                </button>
              )}

              {generatedGreeting && (
                <div className="flex space-x-3">
                  <button 
                    onClick={handleSendGreeting}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-black py-4 rounded-2xl flex items-center justify-center space-x-2 transition-all active:scale-95 uppercase tracking-widest text-xs"
                  >
                    <Send size={16} />
                    <span>Send via WhatsApp</span>
                  </button>
                  <button 
                    onClick={() => setActiveGreetingTarget(null)}
                    className="px-6 py-4 bg-slate-100 text-slate-500 font-bold rounded-2xl uppercase tracking-widest text-xs"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showAddForm && (
        <div className="bg-white p-8 rounded-3xl border border-blue-100 shadow-2xl animate-in zoom-in-95 duration-200 relative">
          <button onClick={resetForm} className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 p-2"><X size={20} /></button>
          <h3 className="text-xl font-black text-slate-800 mb-6 uppercase tracking-tight">{editingId ? `Update ${activeSubTab.slice(0, -1)}` : `Register New ${activeSubTab.slice(0, -1)}`}</h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Name / Firm</label>
                <input required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
              </div>

              {activeSubTab === 'doctors' && (
                <>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Master Specialty</label>
                    <div className="flex space-x-2">
                       <select required className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold appearance-none" value={formData.specialty} onChange={e => setFormData({ ...formData, specialty: e.target.value })}>
                        <option value="">-- Select --</option>
                        {specialties.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                      </select>
                      <button type="button" onClick={() => setShowSpecialtyPrompt(!showSpecialtyPrompt)} className="px-4 bg-blue-50 text-blue-600 rounded-2xl border border-blue-100 hover:bg-blue-100 transition-colors"><Plus size={18} /></button>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Contact No</label>
                    <input className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold" value={formData.contactNumber} onChange={e => setFormData({ ...formData, contactNumber: e.target.value })} />
                  </div>
                </>
              )}

              {activeSubTab === 'pharmacies' && (
                <>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Contact Person</label>
                    <input required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold" value={formData.contact} onChange={e => setFormData({ ...formData, contact: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Contact No</label>
                    <input required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold" value={formData.contactNumber} onChange={e => setFormData({ ...formData, contactNumber: e.target.value })} />
                  </div>
                </>
              )}

              {activeSubTab !== 'distributors' && activeSubTab !== 'areas' && (
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Master Territory Area</label>
                  <select required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold appearance-none" value={formData.area} onChange={e => setFormData({ ...formData, area: e.target.value })}>
                    <option value="">-- Select Area --</option>
                    {areas.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}
                  </select>
                </div>
              )}
            </div>
            <div className="flex items-center space-x-3 pt-6 border-t border-slate-50">
              <button type="submit" className="flex-1 bg-blue-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-100 active:scale-[0.98] transition-all uppercase tracking-widest text-xs">{editingId ? 'Save Changes' : 'Save Directory Entry'}</button>
              <button type="button" onClick={resetForm} className="px-8 py-4 bg-slate-100 text-slate-500 font-bold rounded-2xl uppercase tracking-widest text-xs">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Directory Grid View */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {activeSubTab === 'doctors' && (
          filteredDoctors.map(doc => (
            <div key={doc.id} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group relative">
              <div className="flex items-start justify-between mb-6">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl shadow-sm"><Stethoscope size={28} /></div>
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-full uppercase tracking-widest mb-1">{doc.area}</span>
                  <div className="flex items-center space-x-2">
                    <button 
                      onClick={() => setActiveGreetingTarget({name: doc.name, number: doc.contactNumber, type: 'Doctor', extra: doc.specialty})}
                      className="text-[8px] font-black text-indigo-500 bg-indigo-50 px-2 py-1 rounded uppercase flex items-center shadow-sm"
                    >
                      <Sparkles size={8} className="mr-1" /> Greet
                    </button>
                  </div>
                </div>
              </div>
              <h4 className="font-black text-slate-800 text-xl leading-tight mb-1 uppercase tracking-tight">{doc.name}</h4>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">{doc.specialty}</p>
              
              <div className="space-y-3 mb-6 text-xs font-bold text-slate-600">
                <div className="flex items-center"><Phone size={14} className="mr-2 text-slate-300" /> {doc.contactNumber || 'No Contact'}</div>
                <div className="flex items-center text-rose-500 bg-rose-50 w-fit px-2 py-1 rounded-lg"><Cake size={12} className="mr-2" />{formatBirthday(doc.birthday)}</div>
              </div>
              
              <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                <button onClick={() => handleEditDoctor(doc)} className="text-[10px] font-black text-blue-600 hover:text-blue-800 uppercase tracking-widest flex items-center"><Edit2 size={12} className="mr-1.5" /> Edit Record</button>
                <div className="text-[8px] font-black text-slate-300 uppercase">Rep: {userProfile.name}</div>
              </div>
            </div>
          ))
        )}

        {activeSubTab === 'pharmacies' && (
          filteredPharmacies.map(pharma => (
            <div key={pharma.id} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group relative">
              <div className="flex items-start justify-between mb-6">
                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl shadow-sm"><Pill size={28} /></div>
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-widest mb-1">{pharma.area}</span>
                  <button 
                    onClick={() => setActiveGreetingTarget({name: pharma.name, number: pharma.contactNumber, type: 'Pharmacy'})}
                    className="text-[8px] font-black text-indigo-500 bg-indigo-50 px-2 py-1 rounded uppercase flex items-center shadow-sm"
                  >
                    <Sparkles size={8} className="mr-1" /> Greet
                  </button>
                </div>
              </div>
              <h4 className="font-black text-slate-800 text-xl leading-tight mb-4 uppercase tracking-tight">{pharma.name}</h4>
              
              <div className="space-y-2 mb-8 text-xs font-bold text-slate-600">
                <div className="flex items-center text-slate-400"><UserCircle size={14} className="mr-2" />Contact: {pharma.contactPerson}</div>
                <div className="flex items-center text-slate-400"><Phone size={14} className="mr-2" />{pharma.contactNumber || 'No Contact'}</div>
              </div>

              <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
                <button onClick={() => handleEditPharmacy(pharma)} className="text-[10px] font-black text-emerald-600 hover:text-emerald-800 uppercase tracking-widest flex items-center"><Edit2 size={12} className="mr-1.5" /> Edit Record</button>
                <div className="text-[8px] font-black text-slate-300 uppercase">Rep: {userProfile.name}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
