
import React, { useState, useMemo } from 'react';
import { Pharmacy, Product, Doctor, PharmaStatus, ProductSurvey, Manufacturer, MarketingCompany } from '../types';
import { Search, Package, Plus, Sparkles, Check, Image as ImageIcon, X, ChevronRight, ClipboardCheck, ArrowLeftRight } from 'lucide-react';

interface SurveyFormProps {
  pharmacies: Pharmacy[];
  products: Product[];
  doctors: Doctor[];
  manufacturers: Manufacturer[];
  marketingCompanies: MarketingCompany[];
  onSave: (s: ProductSurvey) => void;
}

export const SurveyForm: React.FC<SurveyFormProps> = ({ 
  pharmacies, 
  products, 
  doctors, 
  manufacturers, 
  marketingCompanies, 
  onSave 
}) => {
  const [selectedPharmaId, setSelectedPharmaId] = useState('');
  const [pharmaSearch, setPharmaSearch] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  
  const [compData, setCompData] = useState({
    competitorBrandName: '',
    competitorStrength: '',
    competitorStatus: PharmaStatus.TABLET,
    competitorManufacturer: '',
    competitorMarketingCompany: '',
    competitorRetailPrice: 0,
    competitorCostPrice: 0,
    competitorBonuses: '',
    competitorPackSize: '',
    competitorOriginCountry: '',
    competitorQualityStandards: '',
    prescribingDoctorIds: [] as string[],
    photos: [] as string[]
  });

  const selectedPharma = pharmacies.find(p => p.id === selectedPharmaId);
  const selectedProduct = products.find(p => p.id === selectedProductId);

  const filteredPharmacies = pharmacies.filter(p => 
    p.name.toLowerCase().includes(pharmaSearch.toLowerCase())
  );

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      // Fix: Explicitly type 'file' as File to avoid 'unknown' type error in readAsDataURL
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setCompData(prev => ({ ...prev, photos: [...prev.photos, reader.result as string] }));
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const toggleDoctor = (id: string) => {
    setCompData(prev => ({
      ...prev,
      prescribingDoctorIds: prev.prescribingDoctorIds.includes(id)
        ? prev.prescribingDoctorIds.filter(d => d !== id)
        : [...prev.prescribingDoctorIds, id]
    }));
  };

  const handleSave = () => {
    if (!selectedPharmaId || !selectedProductId || !compData.competitorBrandName) {
      alert("Please fill in basic pharmacy, our product, and competitor brand details.");
      return;
    }

    const survey: ProductSurvey = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      pharmacyId: selectedPharmaId,
      ourProductId: selectedProductId,
      ...compData
    };

    onSave(survey);
    setSelectedPharmaId('');
    setSelectedProductId('');
    setCompData({
      competitorBrandName: '', competitorStrength: '', competitorStatus: PharmaStatus.TABLET,
      competitorManufacturer: '', competitorMarketingCompany: '',
      competitorRetailPrice: 0, competitorCostPrice: 0,
      competitorBonuses: '', competitorPackSize: '', competitorOriginCountry: '',
      competitorQualityStandards: '', prescribingDoctorIds: [], photos: []
    });
    alert("Survey saved successfully!");
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Product Market Survey</h2>
        <div className="bg-white px-4 py-1.5 rounded-full border border-slate-100 shadow-sm text-sm font-bold text-blue-600">
          Capture Competitive Intelligence
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Step 1 & 2: Pharmacy & Product Selection */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">1. Visit Location</h3>
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/10"
                placeholder="Search pharmacy..."
                value={pharmaSearch}
                onChange={e => setPharmaSearch(e.target.value)}
              />
            </div>
            <div className="max-h-48 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
              {filteredPharmacies.map(p => (
                <button 
                  key={p.id}
                  onClick={() => setSelectedPharmaId(p.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-all text-sm font-bold ${
                    selectedPharmaId === p.id ? 'bg-blue-600 border-blue-600 text-white' : 'bg-white border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  {p.name}
                  <div className={`text-[10px] font-medium ${selectedPharmaId === p.id ? 'text-blue-100' : 'text-slate-400'}`}>{p.area}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">2. Our Product</h3>
            <select 
              className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/10 text-sm font-bold"
              value={selectedProductId}
              onChange={e => setSelectedProductId(e.target.value)}
            >
              <option value="">-- Choose Product --</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            {selectedProduct && (
              <div className="mt-4 p-4 bg-blue-50 rounded-xl border border-blue-100">
                <div className="flex items-center space-x-3 mb-2">
                  {selectedProduct.photos[0] ? (
                    <img src={selectedProduct.photos[0]} className="w-12 h-12 rounded-lg object-cover" />
                  ) : (
                    <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center text-blue-600"><Package size={20} /></div>
                  )}
                  <div>
                    <div className="font-bold text-blue-800 text-sm">{selectedProduct.name}</div>
                    <div className="text-[10px] text-blue-400 font-bold uppercase">{selectedProduct.status} • {selectedProduct.strength}</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[10px] text-blue-600 font-medium">
                  <div>R-Price: Rs. {selectedProduct.retailPrice}</div>
                  <div>C-Price: Rs. {selectedProduct.costPrice}</div>
                  <div>Pack: {selectedProduct.packSize}</div>
                  <div>Origin: {selectedProduct.originCountry}</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Step 3: Comparison Entry */}
        <div className="lg:col-span-8">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
            <div className="bg-slate-800 p-6 text-white flex justify-between items-center">
              <div>
                <h3 className="text-lg font-bold flex items-center">
                  <ArrowLeftRight size={20} className="mr-2 text-indigo-400" />
                  3. Competitive Detail
                </h3>
                <p className="text-slate-400 text-xs">Enter competitor product details in LKR</p>
              </div>
              {selectedProduct && <ClipboardCheck size={32} className="opacity-20" />}
            </div>

            <div className="p-8 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Competitor Brand Name</label>
                  <input className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl" placeholder="e.g. Panadol" value={compData.competitorBrandName} onChange={e => setCompData({ ...compData, competitorBrandName: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Competitor Strength</label>
                  <input className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl" placeholder="e.g. 500mg" value={compData.competitorStrength} onChange={e => setCompData({ ...compData, competitorStrength: e.target.value })} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Status</label>
                  <select className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl" value={compData.competitorStatus} onChange={e => setCompData({ ...compData, competitorStatus: e.target.value as PharmaStatus })}>
                    {Object.values(PharmaStatus).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Manufacturer</label>
                  <input className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl" placeholder="Comp Mfr" value={compData.competitorManufacturer} onChange={e => setCompData({ ...compData, competitorManufacturer: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Marketing Co.</label>
                  <input className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl" placeholder="Comp Marketing" value={compData.competitorMarketingCompany} onChange={e => setCompData({ ...compData, competitorMarketingCompany: e.target.value })} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Retail Price (Rs.)</label>
                  <input type="number" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl" value={compData.competitorRetailPrice} onChange={e => setCompData({ ...compData, competitorRetailPrice: parseFloat(e.target.value) })} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Cost Price (Rs.)</label>
                  <input type="number" className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl" value={compData.competitorCostPrice} onChange={e => setCompData({ ...compData, competitorCostPrice: parseFloat(e.target.value) })} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Pack Size</label>
                  <input className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl" value={compData.competitorPackSize} onChange={e => setCompData({ ...compData, competitorPackSize: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Standards</label>
                  <input className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl" placeholder="e.g. GMP" value={compData.competitorQualityStandards} onChange={e => setCompData({ ...compData, competitorQualityStandards: e.target.value })} />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Prescribing Doctors (Selection)</label>
                <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto p-3 bg-slate-50 rounded-xl border border-slate-100">
                  {doctors.map(doc => (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => toggleDoctor(doc.id)}
                      className={`px-3 py-1 rounded-full text-[10px] font-bold flex items-center transition-all ${
                        compData.prescribingDoctorIds.includes(doc.id)
                          ? 'bg-indigo-600 text-white shadow-md'
                          : 'bg-white border border-slate-200 text-slate-500'
                      }`}
                    >
                      {compData.prescribingDoctorIds.includes(doc.id) && <Check size={10} className="mr-1" />}
                      {doc.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Competitor Photos</label>
                <div className="flex items-center space-x-4">
                  <label className="cursor-pointer bg-slate-50 hover:bg-slate-100 p-4 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center">
                    <ImageIcon size={20} className="text-slate-400" />
                    <input type="file" multiple accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                  </label>
                  <div className="flex space-x-2">
                    {compData.photos.map((p, i) => (
                      <div key={i} className="relative w-12 h-12">
                        <img src={p} className="w-full h-full object-cover rounded-lg" />
                        <button onClick={() => setCompData(prev => ({ ...prev, photos: prev.photos.filter((_, idx) => idx !== i) }))} className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5"><X size={8} /></button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100">
                <button 
                  onClick={handleSave}
                  className="w-full bg-slate-800 hover:bg-black text-white font-bold py-4 rounded-xl flex items-center justify-center space-x-3 transition-all shadow-lg"
                >
                  <SaveIcon size={20} className="text-emerald-400" />
                  <span>Finalize & Sync Survey</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SaveIcon = ({ size, className }: { size: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
    <polyline points="17 21 17 13 7 13 7 21" />
    <polyline points="7 3 7 8 15 8" />
  </svg>
);
