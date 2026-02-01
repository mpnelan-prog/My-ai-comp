
import React, { useState } from 'react';
import { Manufacturer, MarketingCompany, Area, Specialty } from '../types';
import { Plus, Building2, Trash2, MapPin, Stethoscope, ChevronRight, X } from 'lucide-react';

interface MasterManagersProps {
  manufacturers: Manufacturer[];
  marketingCompanies: MarketingCompany[];
  areas: Area[];
  specialties: Specialty[];
  onAddManufacturer: (m: Manufacturer) => void;
  onAddMarketingCompany: (mc: MarketingCompany) => void;
  onAddArea: (a: Area) => void;
  onDeleteArea: (id: string) => void;
  onAddSpecialty: (s: Specialty) => void;
  onDeleteSpecialty: (id: string) => void;
}

export const MasterManagers: React.FC<MasterManagersProps> = ({ 
  manufacturers, 
  marketingCompanies, 
  areas,
  specialties,
  onAddManufacturer, 
  onAddMarketingCompany,
  onAddArea,
  onDeleteArea,
  onAddSpecialty,
  onDeleteSpecialty
}) => {
  const [mName, setMName] = useState('');
  const [mcName, setMcName] = useState('');
  const [areaName, setAreaName] = useState('');
  const [specName, setSpecName] = useState('');

  const handleAddM = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mName.trim()) return;
    onAddManufacturer({ id: Math.random().toString(36).substr(2, 9), name: mName });
    setMName('');
  };

  const handleAddMc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mcName.trim()) return;
    onAddMarketingCompany({ id: Math.random().toString(36).substr(2, 9), name: mcName });
    setMcName('');
  };

  const handleAddArea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!areaName.trim()) return;
    onAddArea({ id: Math.random().toString(36).substr(2, 9), name: areaName });
    setAreaName('');
  };

  const handleAddSpec = (e: React.FormEvent) => {
    e.preventDefault();
    if (!specName.trim()) return;
    onAddSpecialty({ id: Math.random().toString(36).substr(2, 9), name: specName });
    setSpecName('');
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div>
        <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase">Master Data Management</h2>
        <p className="text-slate-500 font-medium mt-1">Define centralized values to ensure reporting accuracy across the platform.</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Territory Areas */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
          <div className="flex items-center space-x-3 mb-8">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
              <MapPin size={24} />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Territory Areas</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Working zones & districts</p>
            </div>
          </div>
          <form onSubmit={handleAddArea} className="flex space-x-2 mb-8">
            <input 
              className="flex-1 px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold focus:ring-2 focus:ring-emerald-500/20"
              placeholder="e.g. Colombo South"
              value={areaName}
              onChange={e => setAreaName(e.target.value)}
            />
            <button className="bg-emerald-600 text-white px-5 rounded-2xl hover:bg-emerald-700 transition-all active:scale-95 shadow-lg shadow-emerald-100">
              <Plus size={24} />
            </button>
          </form>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1 custom-scrollbar">
            {areas.map(a => (
              <div key={a.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl group border border-transparent hover:border-emerald-200 transition-all">
                <span className="text-sm font-black text-slate-700 uppercase">{a.name}</span>
                <button onClick={() => onDeleteArea(a.id)} className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-all p-1">
                  <X size={16} />
                </button>
              </div>
            ))}
            {areas.length === 0 && (
              <div className="text-center py-10">
                <MapPin size={32} className="mx-auto mb-2 text-slate-200 opacity-20" />
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic">No areas defined</p>
              </div>
            )}
          </div>
        </div>

        {/* Physician Specialties */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
          <div className="flex items-center space-x-3 mb-8">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
              <Stethoscope size={24} />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Physician Specialties</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Medical categories</p>
            </div>
          </div>
          <form onSubmit={handleAddSpec} className="flex space-x-2 mb-8">
            <input 
              className="flex-1 px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold focus:ring-2 focus:ring-blue-500/20"
              placeholder="e.g. General Physician"
              value={specName}
              onChange={e => setSpecName(e.target.value)}
            />
            <button className="bg-blue-600 text-white px-5 rounded-2xl hover:bg-blue-700 transition-all active:scale-95 shadow-lg shadow-blue-100">
              <Plus size={24} />
            </button>
          </form>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1 custom-scrollbar">
            {specialties.map(s => (
              <div key={s.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl group border border-transparent hover:border-blue-200 transition-all">
                <span className="text-sm font-black text-slate-700 uppercase">{s.name}</span>
                <button onClick={() => onDeleteSpecialty(s.id)} className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-all p-1">
                  <X size={16} />
                </button>
              </div>
            ))}
            {specialties.length === 0 && (
              <div className="text-center py-10">
                <Stethoscope size={32} className="mx-auto mb-2 text-slate-200 opacity-20" />
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic">No specialties defined</p>
              </div>
            )}
          </div>
        </div>

        {/* Manufacturers */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
          <div className="flex items-center space-x-3 mb-8">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
              <Building2 size={24} />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Manufacturers</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Drug producers</p>
            </div>
          </div>
          <form onSubmit={handleAddM} className="flex space-x-2 mb-8">
            <input 
              className="flex-1 px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold focus:ring-2 focus:ring-indigo-500/20"
              placeholder="e.g. GSK"
              value={mName}
              onChange={e => setMName(e.target.value)}
            />
            <button className="bg-indigo-600 text-white px-5 rounded-2xl hover:bg-indigo-700 transition-all active:scale-95 shadow-lg shadow-indigo-100">
              <Plus size={24} />
            </button>
          </form>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1 custom-scrollbar">
            {manufacturers.map(m => (
              <div key={m.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-transparent hover:border-indigo-200">
                <span className="text-sm font-black text-slate-700 uppercase">{m.name}</span>
                <span className="text-[8px] text-slate-400 font-mono tracking-tighter">#{m.id}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Marketing Companies */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
          <div className="flex items-center space-x-3 mb-8">
            <div className="p-3 bg-slate-100 text-slate-600 rounded-2xl">
              <ChevronRight size={24} />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Marketing Agencies</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Strategic partners</p>
            </div>
          </div>
          <form onSubmit={handleAddMc} className="flex space-x-2 mb-8">
            <input 
              className="flex-1 px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold focus:ring-2 focus:ring-slate-500/20"
              placeholder="e.g. HealthBridge"
              value={mcName}
              onChange={e => setMcName(e.target.value)}
            />
            <button className="bg-slate-800 text-white px-5 rounded-2xl hover:bg-black transition-all active:scale-95 shadow-lg">
              <Plus size={24} />
            </button>
          </form>
          <div className="space-y-3 max-h-72 overflow-y-auto pr-1 custom-scrollbar">
            {marketingCompanies.map(mc => (
              <div key={mc.id} className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-transparent hover:border-slate-300">
                <span className="text-sm font-black text-slate-700 uppercase">{mc.name}</span>
                <span className="text-[8px] text-slate-400 font-mono tracking-tighter">#{mc.id}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
