
import React, { useState, useMemo } from 'react';
import { Pharmacy, Product, StockIssueType, InventoryAudit } from '../types';
import { Search, Package, Save, AlertTriangle, Calculator, Calendar, Tag, Trash2, Camera, Plus, History, ChevronRight, X, ArrowRightLeft, CheckCircle2 } from 'lucide-react';

interface InventoryAuditFormProps {
  pharmacies: Pharmacy[];
  products: Product[];
  onSave: (audit: InventoryAudit) => void;
  history: InventoryAudit[];
}

export const InventoryAuditForm: React.FC<InventoryAuditFormProps> = ({ pharmacies, products, onSave, history }) => {
  const [selectedPharmaId, setSelectedPharmaId] = useState('');
  const [pharmaSearch, setPharmaSearch] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  
  // Settlement states
  const [enableSettlement, setEnableSettlement] = useState(false);
  const [settlementProductId, setSettlementProductId] = useState('');
  const [settlementQty, setSettlementQty] = useState(0);

  const [formData, setFormData] = useState({
    issueType: StockIssueType.EXPIRED,
    batchNumber: '',
    expiryDate: '',
    damageType: '',
    damageDescription: '',
    quantityUnits: 1,
    photos: [] as string[]
  });

  const selectedPharma = pharmacies.find(p => p.id === selectedPharmaId);
  const selectedProduct = products.find(p => p.id === selectedProductId);
  const settlementProduct = products.find(p => p.id === settlementProductId);

  const filteredPharmacies = pharmacies.filter(p => 
    p.name.toLowerCase().includes(pharmaSearch.toLowerCase())
  );

  const unitCost = useMemo(() => {
    if (!selectedProduct) return 0;
    return selectedProduct.costPrice / selectedProduct.unitsPerPack;
  }, [selectedProduct]);

  const totalValue = useMemo(() => {
    return unitCost * formData.quantityUnits;
  }, [unitCost, formData.quantityUnits]);

  // Settlement Calculations
  // Fix: Calculate the correct unit cost for the settlement product from its own properties
  const settlementUnitCost = useMemo(() => {
    if (!settlementProduct) return 0;
    return settlementProduct.costPrice / settlementProduct.unitsPerPack;
  }, [settlementProduct]);

  const settlementTotalValue = useMemo(() => {
    return settlementUnitCost * settlementQty;
  }, [settlementUnitCost, settlementQty]);

  const settlementBalance = totalValue - settlementTotalValue;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      // Fix: Explicitly type 'file' as File to avoid 'unknown' type error in readAsDataURL
      Array.from(files).forEach((file: File) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFormData(prev => ({ ...prev, photos: [...prev.photos, reader.result as string] }));
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const autoSuggestSettlementQty = () => {
    if (!settlementProduct || totalValue <= 0 || settlementUnitCost === 0) return;
    const qty = Math.floor(totalValue / settlementUnitCost);
    setSettlementQty(qty);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPharmaId || !selectedProductId || !formData.batchNumber) {
      alert("Please complete pharmacy, product, and batch details.");
      return;
    }

    const audit: InventoryAudit = {
      id: Math.random().toString(36).substr(2, 9),
      pharmacyId: selectedPharmaId,
      productId: selectedProductId,
      issueType: formData.issueType,
      batchNumber: formData.batchNumber,
      expiryDate: formData.expiryDate,
      damageType: formData.damageType,
      damageDescription: formData.damageDescription,
      quantityUnits: formData.quantityUnits,
      unitCost: unitCost,
      totalValue: totalValue,
      photos: formData.photos,
      timestamp: Date.now(),
      // Settlement data
      settlementProductId: enableSettlement ? settlementProductId : undefined,
      settlementQuantityUnits: enableSettlement ? settlementQty : undefined,
      settlementValue: enableSettlement ? settlementTotalValue : undefined
    };

    onSave(audit);
    setFormData({
      issueType: StockIssueType.EXPIRED,
      batchNumber: '', expiryDate: '', damageType: '', damageDescription: '',
      quantityUnits: 1, photos: []
    });
    setSelectedProductId('');
    setSettlementProductId('');
    setSettlementQty(0);
    setEnableSettlement(false);
    alert("Stock issue and settlement recorded successfully.");
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Field Stock Audit</h2>
        <button 
          onClick={() => setShowHistory(!showHistory)}
          className="flex items-center space-x-2 text-sm font-bold text-blue-600 bg-blue-50 px-4 py-2 rounded-xl hover:bg-blue-100 transition-colors"
        >
          <History size={16} />
          <span>{showHistory ? 'Back to Form' : 'Audit History'}</span>
        </button>
      </div>

      {!showHistory ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Pharmacy Selection Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Select Pharmacy</h3>
              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/10"
                  placeholder="Search pharmacy..."
                  value={pharmaSearch}
                  onChange={e => setPharmaSearch(e.target.value)}
                />
              </div>
              <div className="max-h-64 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                {filteredPharmacies.map(p => (
                  <button 
                    key={p.id}
                    onClick={() => setSelectedPharmaId(p.id)}
                    className={`w-full text-left p-3 rounded-xl border transition-all text-sm font-bold ${
                      selectedPharmaId === p.id ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-100 hover:bg-slate-50'
                    }`}
                  >
                    {p.name}
                    <div className={`text-[10px] font-medium ${selectedPharmaId === p.id ? 'text-indigo-100' : 'text-slate-400'}`}>{p.area}</div>
                  </button>
                ))}
              </div>
            </div>

            {selectedPharma && (
              <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="text-amber-600 shrink-0" size={20} />
                  <div>
                    <h4 className="text-sm font-bold text-amber-800 uppercase tracking-wide">Reporting for:</h4>
                    <p className="text-xl font-extrabold text-amber-900 mt-1">{selectedPharma.name}</p>
                    <p className="text-xs text-amber-700 mt-1">{selectedPharma.area}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Issue Entry Form */}
          <div className="lg:col-span-8">
            <div className={`bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden transition-opacity ${!selectedPharmaId ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
              <div className="bg-slate-800 p-6 text-white flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-bold flex items-center">
                    <Plus size={20} className="mr-2 text-amber-400" />
                    Record Stock Issue
                  </h3>
                  <p className="text-slate-400 text-xs">Capture expired or damaged product details</p>
                </div>
                <Tag size={32} className="opacity-10" />
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Issue Type</label>
                    <div className="flex p-1 bg-slate-100 rounded-xl">
                      {Object.values(StockIssueType).map(type => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setFormData({ ...formData, issueType: type })}
                          className={`flex-1 py-2 text-[10px] font-bold rounded-lg transition-all uppercase ${
                            formData.issueType === type ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Select Product</label>
                    <select 
                      required
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/10 text-sm font-bold"
                      value={selectedProductId}
                      onChange={e => setSelectedProductId(e.target.value)}
                    >
                      <option value="">-- Choose Brand --</option>
                      {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.strength})</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Batch Number</label>
                    <input required className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl" placeholder="e.g. B24001" value={formData.batchNumber} onChange={e => setFormData({ ...formData, batchNumber: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Expiry Date</label>
                    <input type="date" required className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl" value={formData.expiryDate} onChange={e => setFormData({ ...formData, expiryDate: e.target.value })} />
                  </div>
                </div>

                {formData.issueType === StockIssueType.DAMAGED && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-top-2">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Damage Type</label>
                      <select className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl" value={formData.damageType} onChange={e => setFormData({ ...formData, damageType: e.target.value })}>
                        <option value="">-- Select Type --</option>
                        <option value="Broken Seal">Broken Seal</option>
                        <option value="Crushed Box">Crushed Box</option>
                        <option value="Leakage">Leakage</option>
                        <option value="Water Damage">Water Damage</option>
                        <option value="Manufacturing Defect">Manufacturing Defect</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Describe Damage</label>
                      <input className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl" placeholder="Brief explanation..." value={formData.damageDescription} onChange={e => setFormData({ ...formData, damageDescription: e.target.value })} />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end bg-slate-50 p-6 rounded-2xl border border-slate-100">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Quantity (Units/Loose)</label>
                    <div className="relative">
                      <input 
                        type="number" 
                        min="1" 
                        required 
                        className="w-full pl-4 pr-12 py-3 bg-white border border-slate-200 rounded-xl font-bold text-lg" 
                        value={formData.quantityUnits} 
                        onChange={e => setFormData({ ...formData, quantityUnits: parseInt(e.target.value) || 0 })} 
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">UNITS</span>
                    </div>
                  </div>
                  <div className="md:col-span-2 flex items-center justify-between space-x-4">
                    <div className="text-right flex-1">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Unit Price (LKR)</p>
                      <p className="text-xl font-bold text-slate-600">Rs. {unitCost.toFixed(2)}</p>
                    </div>
                    <div className="text-right flex-1 border-l border-slate-200 pl-4">
                      <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Total Credit Value</p>
                      <p className="text-3xl font-black text-indigo-600">Rs. {totalValue.toFixed(2)}</p>
                    </div>
                  </div>
                </div>

                {/* Settlement Section */}
                <div className="border-2 border-indigo-100 rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <ArrowRightLeft className="text-indigo-600" size={20} />
                      <h4 className="font-bold text-slate-800">Settlement Arrangement (LKR)</h4>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" checked={enableSettlement} onChange={e => setEnableSettlement(e.target.checked)} />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  {enableSettlement && (
                    <div className="space-y-4 animate-in fade-in zoom-in-95 duration-200">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Replacement Drug</label>
                          <select 
                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold"
                            value={settlementProductId}
                            onChange={e => setSettlementProductId(e.target.value)}
                          >
                            <option value="">-- Select Replacement --</option>
                            {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.strength})</option>)}
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Replacement Qty (Units)</label>
                          <div className="flex space-x-2">
                            <input 
                              type="number" 
                              className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl font-bold"
                              value={settlementQty}
                              onChange={e => setSettlementQty(parseInt(e.target.value) || 0)}
                            />
                            <button 
                              type="button" 
                              onClick={autoSuggestSettlementQty}
                              className="px-3 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-colors"
                              title="Tally units automatically"
                            >
                              <Calculator size={16} />
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                        <div>
                          <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Replacement Value</p>
                          <p className="text-xl font-bold text-indigo-700">Rs. {settlementTotalValue.toFixed(2)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Settlement Balance</p>
                          <p className={`text-xl font-black ${settlementBalance === 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                            {settlementBalance === 0 ? (
                              <span className="flex items-center justify-end">
                                <CheckCircle2 size={18} className="mr-1" /> Rs. 0.00
                              </span>
                            ) : `Rs. ${settlementBalance.toFixed(2)}`}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Evidence Photos</label>
                  <div className="flex items-center space-x-4">
                    <label className="cursor-pointer bg-slate-100 hover:bg-slate-200 p-6 rounded-2xl border-2 border-dashed border-slate-300 flex flex-col items-center group transition-all">
                      <Camera size={24} className="text-slate-400 group-hover:text-indigo-500 transition-colors" />
                      <span className="text-[9px] mt-1 font-bold text-slate-500 uppercase">Attach</span>
                      <input type="file" multiple accept="image/*" className="hidden" onChange={handlePhotoUpload} />
                    </label>
                    <div className="flex space-x-3 overflow-x-auto pb-2">
                      {formData.photos.map((p, i) => (
                        <div key={i} className="relative w-16 h-16 shrink-0 group">
                          <img src={p} className="w-full h-full object-cover rounded-xl shadow-sm border border-slate-200" />
                          <button 
                            type="button" 
                            onClick={() => setFormData(prev => ({ ...prev, photos: prev.photos.filter((_, idx) => idx !== i) }))} 
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X size={10} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl flex items-center justify-center space-x-3 transition-all shadow-xl shadow-indigo-100"
                >
                  <Save size={20} />
                  <span>Log Issue & Finalize Audit</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm animate-in fade-in duration-500">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Pharmacy / Product</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Issue & Settlement</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Batch/Expiry</th>
                  <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Financials (Rs.)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map(item => {
                  const p = products.find(prod => prod.id === item.productId);
                  const sP = products.find(prod => prod.id === item.settlementProductId);
                  const pharma = pharmacies.find(phi => phi.id === item.pharmacyId);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-xs font-bold text-slate-800">{new Date(item.timestamp).toLocaleDateString()}</div>
                        <div className="text-[10px] text-slate-400">{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-800 text-sm">{pharma?.name || 'Unknown'}</div>
                        <div className="text-xs text-indigo-600 font-medium">{p?.name || 'Unknown Product'}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center space-x-1">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                            item.issueType === StockIssueType.EXPIRED ? 'bg-red-100 text-red-700' :
                            item.issueType === StockIssueType.SHORT_EXPIRED ? 'bg-amber-100 text-amber-700' :
                            'bg-slate-100 text-slate-700'
                          }`}>
                            {item.issueType}
                          </span>
                        </div>
                        {item.settlementProductId && (
                          <div className="mt-2 p-2 bg-indigo-50 rounded-lg border border-indigo-100">
                            <p className="text-[9px] font-bold text-indigo-400 uppercase tracking-tighter">Settlement Drug</p>
                            <p className="text-[10px] font-bold text-indigo-700">{sP?.name} ({item.settlementQuantityUnits} units)</p>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-xs font-mono font-bold text-slate-700">BN: {item.batchNumber}</div>
                        <div className="text-[10px] text-red-500 font-bold uppercase mt-1">EXP: {item.expiryDate}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-xs text-slate-400 uppercase font-bold tracking-tighter">Issue Value</div>
                        <div className="text-sm font-bold text-slate-800">Rs. {item.totalValue.toFixed(2)}</div>
                        {item.settlementValue !== undefined && (
                          <div className="mt-1 border-t border-slate-100 pt-1">
                            <div className="text-[9px] text-indigo-400 uppercase font-bold tracking-tighter">Settled Value</div>
                            <div className="text-xs text-indigo-600 font-bold">Rs. {item.settlementValue.toFixed(2)}</div>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {history.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-20 text-center text-slate-400">
                      <History size={48} className="mx-auto mb-4 opacity-10" />
                      No audit history found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
