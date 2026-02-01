
import React, { useState, useEffect, useMemo } from 'react';
import { Product, PharmaStatus, Manufacturer, MarketingCompany } from '../types';
import { Plus, Package, Database, Image as ImageIcon, X, Calculator, Gift, Stethoscope, Pill, Edit2, Download, Info } from 'lucide-react';

interface ProductManagerProps {
  products: Product[];
  manufacturers: Manufacturer[];
  marketingCompanies: MarketingCompany[];
  onAddProduct: (prod: Product) => void;
  onUpdateProduct: (prod: Product) => void;
}

const initialFormState = {
  name: '',
  category: '',
  strength: '',
  status: PharmaStatus.TABLET,
  manufacturerId: '',
  marketingCompanyId: '',
  retailPrice: 0,
  costPrice: 0,
  bonuses: '',
  pharmacyBonusThreshold: 10,
  pharmacyBonusFreeUnits: 1,
  doctorBonusThreshold: 10,
  doctorBonusFreeUnits: 1,
  packSize: '',
  unitsPerPack: 1,
  originCountry: '',
  qualityStandards: '',
  photos: [] as string[]
};

export const ProductManager: React.FC<ProductManagerProps> = ({ 
  products, 
  manufacturers, 
  marketingCompanies, 
  onAddProduct,
  onUpdateProduct
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [formData, setFormData] = useState(initialFormState);

  // Dynamic calculation for unit cost preview in the form
  const calculatedUnitCost = useMemo(() => {
    if (formData.unitsPerPack <= 0) return 0;
    return formData.costPrice / formData.unitsPerPack;
  }, [formData.costPrice, formData.unitsPerPack]);

  const handleEditClick = (prod: Product) => {
    setFormData({
      name: prod.name,
      category: prod.category,
      strength: prod.strength,
      status: prod.status,
      manufacturerId: prod.manufacturerId,
      marketingCompanyId: prod.marketingCompanyId,
      retailPrice: prod.retailPrice,
      costPrice: prod.costPrice,
      bonuses: prod.bonuses,
      pharmacyBonusThreshold: prod.pharmacyBonusThreshold || 10,
      pharmacyBonusFreeUnits: prod.pharmacyBonusFreeUnits || 1,
      doctorBonusThreshold: prod.doctorBonusThreshold || 10,
      doctorBonusFreeUnits: prod.doctorBonusFreeUnits || 1,
      packSize: prod.packSize,
      unitsPerPack: prod.unitsPerPack || 1,
      originCountry: prod.originCountry,
      qualityStandards: prod.qualityStandards,
      photos: prod.photos
    });
    setEditingProductId(prod.id);
    setShowAddForm(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFormData(prev => ({ ...prev, photos: [...prev.photos, reader.result as string] }));
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.unitsPerPack <= 0) {
      alert("Units per pack must be at least 1.");
      return;
    }

    if (editingProductId) {
      onUpdateProduct({
        id: editingProductId,
        ...formData
      });
    } else {
      onAddProduct({
        id: Math.random().toString(36).substr(2, 9),
        ...formData
      });
    }
    setFormData(initialFormState);
    setEditingProductId(null);
    setShowAddForm(false);
  };

  const handleCancel = () => {
    setFormData(initialFormState);
    setEditingProductId(null);
    setShowAddForm(false);
  };

  const exportToCSV = () => {
    if (products.length === 0) {
      alert("No products to export.");
      return;
    }

    const headers = [
      "ID", "Brand Name", "Category", "Strength", "Status", 
      "Manufacturer", "Marketing Company", "Retail Price (Rs)", 
      "Cost Price (Rs)", "Units/Pack", "Pack Size", 
      "Pharmacy Bonus Scheme", "Doctor Bonus Scheme", 
      "Origin Country", "Quality Standards"
    ];

    const rows = products.map(p => {
      const manufacturer = manufacturers.find(m => m.id === p.manufacturerId)?.name || 'Unknown';
      const marketingCompany = marketingCompanies.find(mc => mc.id === p.marketingCompanyId)?.name || 'Unknown';
      const phBonus = `${p.pharmacyBonusThreshold || 0}+${p.pharmacyBonusFreeUnits || 0}`;
      const drBonus = `${p.doctorBonusThreshold || 0}+${p.doctorBonusFreeUnits || 0}`;

      return [
        p.id,
        `"${p.name.replace(/"/g, '""')}"`,
        `"${p.category.replace(/"/g, '""')}"`,
        `"${p.strength.replace(/"/g, '""')}"`,
        p.status,
        `"${manufacturer.replace(/"/g, '""')}"`,
        `"${marketingCompany.replace(/"/g, '""')}"`,
        p.retailPrice,
        p.costPrice,
        p.unitsPerPack,
        `"${p.packSize.replace(/"/g, '""')}"`,
        phBonus,
        drBonus,
        `"${p.originCountry.replace(/"/g, '""')}"`,
        `"${p.qualityStandards.replace(/"/g, '""')}"`
      ];
    });

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `medtrack_products_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase">Product Portfolio</h2>
          <p className="text-slate-500 font-medium">Manage drug masters, units, and tiered bonus schemes.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={exportToCSV}
            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-4 py-2 rounded-xl font-bold flex items-center space-x-2 transition-all border border-emerald-200 uppercase tracking-widest text-[10px]"
          >
            <Download size={18} />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => { setShowAddForm(true); setEditingProductId(null); setFormData(initialFormState); }}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-black flex items-center space-x-2 transition-all shadow-lg shadow-indigo-100 uppercase tracking-widest text-[10px]"
          >
            <Plus size={18} />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {showAddForm && (
        <div className="bg-white p-10 rounded-[2.5rem] border border-indigo-100 shadow-2xl animate-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl font-black text-slate-800 uppercase tracking-tight">
              {editingProductId ? 'Update Product Record' : 'Create Master Product'}
            </h3>
            <button onClick={handleCancel} className="text-slate-400 hover:text-slate-600"><X size={24} /></button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Brand Name</label>
                <input required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Strength</label>
                <input required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold" value={formData.strength} onChange={e => setFormData({ ...formData, strength: e.target.value })} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Pharma Status</label>
                <select className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold appearance-none" value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value as PharmaStatus })}>
                  {Object.values(PharmaStatus).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100">
              <h4 className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.2em] mb-6 flex items-center">
                <Calculator size={14} className="mr-2" /> Financials & Pack Specifications
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Cost Price (Pack)</label>
                  <input type="number" step="0.01" className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl font-bold" value={formData.costPrice} onChange={e => setFormData({ ...formData, costPrice: parseFloat(e.target.value) || 0 })} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Units per Pack</label>
                  <div className="relative">
                    <input 
                      type="number" 
                      min="1" 
                      required 
                      className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl font-bold" 
                      value={formData.unitsPerPack} 
                      onChange={e => setFormData({ ...formData, unitsPerPack: parseInt(e.target.value) || 1 })} 
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[8px] font-black text-indigo-400 bg-indigo-50 px-2 py-1 rounded-lg uppercase">Editable</div>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Effective Unit Cost</label>
                  <div className="w-full px-4 py-3 bg-indigo-50 border border-indigo-100 rounded-2xl font-black text-indigo-700 flex items-center justify-between">
                    <span>Rs. {calculatedUnitCost.toFixed(2)}</span>
                    <Info size={12} className="opacity-40" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Retail Price (MRP)</label>
                  <input type="number" step="0.01" className="w-full px-4 py-3 bg-white border border-slate-200 rounded-2xl font-bold" value={formData.retailPrice} onChange={e => setFormData({ ...formData, retailPrice: parseFloat(e.target.value) || 0 })} />
                </div>
              </div>
              <p className="text-[9px] font-bold text-slate-400 mt-4 uppercase tracking-widest italic">
                * Unit cost is used for precise Inventory Audits and damaged stock settlement calculations.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Origin Country</label>
                <input required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold" placeholder="e.g. Sri Lanka" value={formData.originCountry} onChange={e => setFormData({ ...formData, originCountry: e.target.value })} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Quality Standards</label>
                <input required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold" placeholder="e.g. GMP, ISO" value={formData.qualityStandards} onChange={e => setFormData({ ...formData, qualityStandards: e.target.value })} />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Pack Visual Spec</label>
                <input className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold" placeholder="e.g. 10 x 10" value={formData.packSize} onChange={e => setFormData({ ...formData, packSize: e.target.value })} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100">
                <div className="flex items-center space-x-2 mb-4 text-emerald-700">
                  <Pill size={18} />
                  <h4 className="text-sm font-black uppercase tracking-wider">Pharmacy Bonus Scheme</h4>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-emerald-600 uppercase">Threshold (Pks)</label>
                    <input type="number" min="0" className="w-full px-3 py-2 bg-white border border-emerald-200 rounded-lg font-bold" value={formData.pharmacyBonusThreshold} onChange={e => setFormData({ ...formData, pharmacyBonusThreshold: parseInt(e.target.value) || 0 })} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-emerald-600 uppercase">Free Units (+)</label>
                    <input type="number" min="0" className="w-full px-3 py-2 bg-white border border-emerald-200 rounded-lg font-bold" value={formData.pharmacyBonusFreeUnits} onChange={e => setFormData({ ...formData, pharmacyBonusFreeUnits: parseInt(e.target.value) || 0 })} />
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                <div className="flex items-center space-x-2 mb-4 text-blue-700">
                  <Stethoscope size={18} />
                  <h4 className="text-sm font-black uppercase tracking-wider">Doctor Bonus Scheme</h4>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-blue-600 uppercase">Threshold (Pks)</label>
                    <input type="number" min="0" className="w-full px-3 py-2 bg-white border border-blue-200 rounded-lg font-bold" value={formData.doctorBonusThreshold} onChange={e => setFormData({ ...formData, doctorBonusThreshold: parseInt(e.target.value) || 0 })} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-blue-600 uppercase">Free Units (+)</label>
                    <input type="number" min="0" className="w-full px-3 py-2 bg-white border border-blue-200 rounded-lg font-bold" value={formData.doctorBonusFreeUnits} onChange={e => setFormData({ ...formData, doctorBonusFreeUnits: parseInt(e.target.value) || 0 })} />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Manufacturer</label>
                <select required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold appearance-none" value={formData.manufacturerId} onChange={e => setFormData({ ...formData, manufacturerId: e.target.value })}>
                  <option value="">Select Manufacturer</option>
                  {manufacturers.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Marketing Company</label>
                <select required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl font-bold appearance-none" value={formData.marketingCompanyId} onChange={e => setFormData({ ...formData, marketingCompanyId: e.target.value })}>
                  <option value="">Select Marketing Company</option>
                  {marketingCompanies.map(mc => <option key={mc.id} value={mc.id}>{mc.name}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Product Images</label>
              <div className="flex items-center space-x-4">
                <label className="cursor-pointer bg-slate-50 hover:bg-slate-100 p-8 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center group transition-all shrink-0">
                  <ImageIcon size={32} className="text-slate-400 group-hover:text-indigo-600 transition-colors" />
                  <span className="text-[9px] mt-2 font-black text-slate-500 uppercase tracking-widest">Attach Visual</span>
                  <input type="file" multiple accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                </label>
                <div className="flex space-x-4 overflow-x-auto pb-4 pt-2">
                  {formData.photos.map((p, i) => (
                    <div key={i} className="relative w-24 h-24 shrink-0 group">
                      <img src={p} className="w-full h-full object-cover rounded-2xl border border-slate-200 shadow-sm" />
                      <button 
                        type="button" 
                        onClick={() => setFormData(prev => ({ ...prev, photos: prev.photos.filter((_, idx) => idx !== i) }))} 
                        className="absolute -top-3 -right-3 bg-rose-500 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4 pt-6 border-t border-slate-50">
              <button type="submit" className="flex-1 bg-indigo-600 text-white font-black py-5 rounded-2xl shadow-xl shadow-indigo-100 active:scale-[0.98] transition-all uppercase tracking-widest text-xs">
                {editingProductId ? 'Save Product Changes' : 'Register Master Product'}
              </button>
              <button type="button" onClick={handleCancel} className="px-10 py-5 bg-slate-100 text-slate-500 font-bold rounded-2xl hover:bg-slate-200 transition-colors uppercase tracking-widest text-xs">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Product Entity</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Configuration</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Trade Bonus</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Doctor Bonus</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {products.map(prod => (
                <tr key={prod.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center">
                      <div className="w-14 h-14 rounded-2xl bg-slate-100 overflow-hidden mr-4 shrink-0 flex items-center justify-center border border-slate-200">
                        {prod.photos && prod.photos[0] ? (
                          <img src={prod.photos[0]} className="w-full h-full object-cover" />
                        ) : (
                          <Package size={24} className="text-slate-300" />
                        )}
                      </div>
                      <div>
                        <div className="font-black text-slate-800 text-base uppercase leading-tight tracking-tight">{prod.name}</div>
                        <div className="text-[10px] text-indigo-500 font-black uppercase tracking-widest mt-1">{prod.category}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="text-xs font-black text-slate-600 uppercase">{prod.strength} • {prod.status}</div>
                    <div className="text-[10px] text-slate-400 font-bold mt-1 uppercase tracking-tighter">
                      {prod.unitsPerPack} Units/Pk • {prod.packSize}
                    </div>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <div className="bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl text-[10px] font-black inline-flex items-center uppercase tracking-widest border border-emerald-100">
                      <Gift size={12} className="mr-1.5" />
                      {prod.pharmacyBonusThreshold} + {prod.pharmacyBonusFreeUnits}
                    </div>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-xl text-[10px] font-black inline-flex items-center uppercase tracking-widest border border-blue-100">
                      <Gift size={12} className="mr-1.5" />
                      {prod.doctorBonusThreshold} + {prod.doctorBonusFreeUnits}
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button 
                      onClick={() => handleEditClick(prod)}
                      className="p-3 bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all shadow-sm active:scale-90"
                      title="Edit Product Master"
                    >
                      <Edit2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-8 py-32 text-center">
                    <Database size={64} className="mx-auto mb-4 opacity-5 text-slate-400" />
                    <p className="text-xs font-black text-slate-300 uppercase tracking-widest italic">The product catalog is currently empty</p>
                    <button onClick={() => setShowAddForm(true)} className="mt-4 text-indigo-500 font-black text-[10px] uppercase border-b border-indigo-500 pb-0.5">Start adding portfolio</button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
