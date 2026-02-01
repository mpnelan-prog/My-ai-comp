
import React, { useState, useMemo } from 'react';
import { Pharmacy, Doctor, Product, Order, OrderItem, DeliverySchedule, Distributor, VisitType } from '../types';
import { Search, ShoppingCart, Plus, Trash2, Calendar, Gift, Truck, CheckCircle2, Package, Calculator, Info, Stethoscope, Pill, MapPin, Sparkles } from 'lucide-react';

interface OrderFormProps {
  pharmacies: Pharmacy[];
  doctors: Doctor[];
  products: Product[];
  deliverySchedules: DeliverySchedule[];
  distributors: Distributor[];
  onAddOrder: (order: Order) => void;
  currentArea?: string;
}

export const OrderForm: React.FC<OrderFormProps> = ({ pharmacies, doctors, products, deliverySchedules, distributors, onAddOrder, currentArea }) => {
  const [activeTab, setActiveTab] = useState<VisitType>(VisitType.PHARMACY);
  const [selectedEntityId, setSelectedEntityId] = useState('');
  const [entitySearch, setEntitySearch] = useState('');
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [deliveryDate, setDeliveryDate] = useState<string>('');
  
  const filteredEntities = useMemo(() => {
    const list = activeTab === VisitType.PHARMACY ? pharmacies : doctors;
    return list.filter(e => 
      e.name.toLowerCase().includes(entitySearch.toLowerCase()) ||
      e.area.toLowerCase().includes(entitySearch.toLowerCase())
    );
  }, [activeTab, pharmacies, doctors, entitySearch]);

  const selectedEntity = useMemo(() => {
    return activeTab === VisitType.PHARMACY 
      ? pharmacies.find(p => p.id === selectedEntityId) 
      : doctors.find(d => d.id === selectedEntityId);
  }, [selectedEntityId, activeTab, pharmacies, doctors]);

  const localDeliveries = useMemo(() => {
    if (!selectedEntity) return [];
    return deliverySchedules.filter(d => d.area === selectedEntity.area);
  }, [deliverySchedules, selectedEntity]);

  const handleAddItem = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    if (orderItems.find(i => i.productId === productId)) {
      alert("Item already in order bucket.");
      return;
    }

    const newItem: OrderItem = {
      productId: product.id,
      productName: product.name,
      quantity: 1,
      bonusQuantity: 0,
      unitPrice: product.costPrice,
      totalPrice: product.costPrice
    };

    // Calculate initial bonus
    const threshold = activeTab === VisitType.PHARMACY ? product.pharmacyBonusThreshold : product.doctorBonusThreshold;
    const free = activeTab === VisitType.PHARMACY ? product.pharmacyBonusFreeUnits : product.doctorBonusFreeUnits;
    if (threshold && threshold > 0 && newItem.quantity >= threshold) {
      newItem.bonusQuantity = Math.floor(newItem.quantity / threshold) * (free || 0);
    }

    setOrderItems([...orderItems, newItem]);
  };

  const updateQuantity = (productId: string, quantity: number) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const threshold = activeTab === VisitType.PHARMACY ? product.pharmacyBonusThreshold : product.doctorBonusThreshold;
    const free = activeTab === VisitType.PHARMACY ? product.pharmacyBonusFreeUnits : product.doctorBonusFreeUnits;

    const newItems = orderItems.map(item => {
      if (item.productId === productId) {
        const bonusSets = threshold && threshold > 0 ? Math.floor(quantity / threshold) : 0;
        const bonusUnits = bonusSets * (free || 0);

        return {
          ...item,
          quantity,
          bonusQuantity: bonusUnits,
          totalPrice: quantity * item.unitPrice
        };
      }
      return item;
    });
    setOrderItems(newItems);
  };

  const removeItem = (productId: string) => {
    setOrderItems(orderItems.filter(i => i.productId !== productId));
  };

  const totalAmount = orderItems.reduce((sum, item) => sum + item.totalPrice, 0);
  const totalBonusUnits = orderItems.reduce((sum, item) => sum + item.bonusQuantity, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEntityId || orderItems.length === 0 || !deliveryDate) {
      alert("Selection incomplete. Required: Customer, Items, and Delivery Date.");
      return;
    }

    const order: Order = {
      id: Math.random().toString(36).substr(2, 9),
      customerId: selectedEntityId,
      customerName: selectedEntity?.name || 'Unknown',
      customerType: activeTab,
      items: orderItems,
      totalAmount,
      orderDate: Date.now(),
      deliveryDate,
      status: 'pending'
    };

    onAddOrder(order);
    setSelectedEntityId('');
    setOrderItems([]);
    setDeliveryDate('');
    alert("Field Order Processed Successfully!");
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase">Order Processing</h2>
          <p className="text-slate-500 font-medium">Smart tiered bonuses for Doctors and Pharmacies.</p>
        </div>
        <div className="flex p-1 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <button 
            onClick={() => { setActiveTab(VisitType.PHARMACY); setSelectedEntityId(''); setOrderItems([]); }}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all flex items-center space-x-2 ${activeTab === VisitType.PHARMACY ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <Pill size={14} />
            <span>Pharmacy Order</span>
          </button>
          <button 
            onClick={() => { setActiveTab(VisitType.DOCTOR); setSelectedEntityId(''); setOrderItems([]); }}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all flex items-center space-x-2 ${activeTab === VisitType.DOCTOR ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <Stethoscope size={14} />
            <span>Doctor Order</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Customer Selection */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Target {activeTab === VisitType.PHARMACY ? 'Pharmacy' : 'Physician'}</h3>
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500/10 font-bold"
                placeholder={`Search ${activeTab.toLowerCase()}...`}
                value={entitySearch}
                onChange={e => setEntitySearch(e.target.value)}
              />
            </div>
            <div className="max-h-64 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
              {filteredEntities.map(e => (
                <button 
                  key={e.id}
                  onClick={() => { setSelectedEntityId(e.id); setOrderItems([]); }}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                    selectedEntityId === e.id 
                    ? (activeTab === VisitType.PHARMACY ? 'bg-emerald-600 border-emerald-600 text-white shadow-xl' : 'bg-blue-600 border-blue-600 text-white shadow-xl')
                    : 'bg-white border-slate-100 hover:bg-slate-50'
                  }`}
                >
                  <div className="font-black text-sm">{e.name}</div>
                  <div className={`text-[10px] font-bold uppercase tracking-tighter flex items-center mt-1 ${selectedEntityId === e.id ? 'text-white/80' : 'text-slate-400'}`}>
                    <MapPin size={10} className="mr-1" /> {e.area}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {selectedEntity && (
            <div className={`rounded-3xl p-6 text-white shadow-xl animate-in zoom-in-95 ${activeTab === VisitType.PHARMACY ? 'bg-emerald-700' : 'bg-blue-700'}`}>
              <div className="flex items-center space-x-3 mb-4">
                <Truck size={24} className="text-white/50" />
                <h4 className="font-black uppercase tracking-widest text-xs">Delivery Schedule</h4>
              </div>
              <div className="space-y-4">
                {localDeliveries.length > 0 ? (
                  localDeliveries.map(del => (
                    <button 
                      key={del.id}
                      onClick={() => setDeliveryDate(del.date)}
                      className={`w-full text-left p-3 rounded-xl border transition-all text-xs font-black flex items-center justify-between ${
                        deliveryDate === del.date ? 'bg-white text-slate-800 border-white' : 'bg-black/10 border-white/20 text-white hover:bg-black/20'
                      }`}
                    >
                      <span>{del.date}</span>
                      <CheckCircle2 size={14} className={deliveryDate === del.date ? 'opacity-100' : 'opacity-20'} />
                    </button>
                  ))
                ) : (
                  <p className="text-[10px] text-white/60 italic leading-relaxed uppercase font-bold">No planned deliveries in {selectedEntity.area}. Pick a date below.</p>
                )}
                
                <div className="pt-2 border-t border-white/10">
                  <label className="text-[9px] font-black uppercase tracking-widest text-white/50 ml-1">Manual Delivery Date</label>
                  <input 
                    type="date"
                    className="w-full mt-1 px-3 py-2 bg-black/10 border border-white/20 rounded-xl text-white font-bold text-xs focus:bg-white focus:text-slate-800 transition-all outline-none"
                    value={deliveryDate}
                    onChange={e => setDeliveryDate(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Order Builder */}
        <div className="lg:col-span-8">
          <div className={`bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden transition-all ${!selectedEntityId ? 'opacity-40 grayscale pointer-events-none' : 'opacity-100'}`}>
            <div className="bg-slate-800 p-8 text-white flex justify-between items-center">
              <div>
                <h3 className="text-xl font-black flex items-center tracking-tight uppercase">
                  <ShoppingCart size={24} className="mr-3 text-blue-400" />
                  Order Composition
                </h3>
                <p className="text-slate-400 text-xs mt-1 font-black uppercase tracking-widest">{selectedEntity?.name || 'Awaiting Customer...'}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Gross Total</p>
                <p className="text-3xl font-black text-blue-400">Rs. {totalAmount.toFixed(2)}</p>
              </div>
            </div>

            <div className="p-8">
              {/* Product Selection */}
              <div className="mb-8">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-3 block">Catalog Quick-Add</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-h-56 overflow-y-auto p-4 bg-slate-50 rounded-2xl border border-slate-200">
                  {products.map(p => (
                    <button
                      key={p.id}
                      onClick={() => handleAddItem(p.id)}
                      className="flex flex-col items-center justify-center p-3 bg-white border border-slate-200 rounded-2xl hover:border-blue-500 hover:shadow-md transition-all group"
                    >
                      <div className="p-2 bg-slate-50 rounded-xl text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors mb-2">
                        <Package size={20} />
                      </div>
                      <span className="text-[10px] font-black text-slate-800 text-center uppercase tracking-tighter leading-tight">{p.name}</span>
                      <div className="mt-1 flex items-center space-x-1 text-[8px] font-bold text-indigo-500">
                         <Gift size={8} />
                         <span>{activeTab === VisitType.PHARMACY ? `${p.pharmacyBonusThreshold}+${p.pharmacyBonusFreeUnits}` : `${p.doctorBonusThreshold}+${p.doctorBonusFreeUnits}`}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Items Table */}
              <div className="overflow-x-auto mb-8">
                <table className="w-full">
                  <thead>
                    <tr className="text-left border-b border-slate-100">
                      <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Brand</th>
                      <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Qty (Pks)</th>
                      <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Automatic Bonus</th>
                      <th className="pb-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Value</th>
                      <th className="pb-4"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {orderItems.map(item => {
                      const prod = products.find(p => p.id === item.productId);
                      const threshold = activeTab === VisitType.PHARMACY ? prod?.pharmacyBonusThreshold : prod?.doctorBonusThreshold;
                      const free = activeTab === VisitType.PHARMACY ? prod?.pharmacyBonusFreeUnits : prod?.doctorBonusFreeUnits;
                      
                      const progress = threshold && threshold > 0 ? (item.quantity % threshold) / threshold * 100 : 0;
                      const unitsToNext = threshold && threshold > 0 ? threshold - (item.quantity % threshold) : 0;

                      return (
                        <tr key={item.productId} className="group transition-colors hover:bg-slate-50/50">
                          <td className="py-6">
                            <div className="font-black text-slate-800 text-sm uppercase leading-tight">{item.productName}</div>
                            <div className="text-[9px] text-slate-400 font-bold uppercase">Rate: Rs. {item.unitPrice.toFixed(2)}</div>
                          </td>
                          <td className="py-6">
                            <div className="flex justify-center">
                              <input 
                                type="number" 
                                min="1"
                                className="w-20 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-black text-center text-sm focus:ring-2 focus:ring-blue-500/20"
                                value={item.quantity}
                                onChange={e => updateQuantity(item.productId, parseInt(e.target.value) || 0)}
                              />
                            </div>
                          </td>
                          <td className="py-6">
                            <div className="flex flex-col items-center">
                              <div className={`flex items-center px-3 py-1.5 rounded-xl text-[10px] font-black uppercase transition-all shadow-sm ${item.bonusQuantity > 0 ? 'bg-amber-500 text-white animate-pulse' : 'bg-slate-100 text-slate-400'}`}>
                                <Gift size={12} className="mr-1.5" />
                                {item.bonusQuantity > 0 ? `${item.bonusQuantity} UNITS FREE` : 'NO BONUS'}
                              </div>
                              
                              {threshold && threshold > 0 && (
                                <div className="mt-3 w-32 space-y-1">
                                  <div className="flex justify-between text-[8px] font-black uppercase tracking-widest">
                                    <span className="text-slate-400">Bonus Tier: {threshold}+{free}</span>
                                    {unitsToNext > 0 && <span className="text-blue-500">+{unitsToNext} for Free</span>}
                                  </div>
                                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                    <div 
                                      className={`h-full transition-all duration-500 ease-out ${item.bonusQuantity > 0 ? 'bg-amber-400' : 'bg-blue-500'}`}
                                      style={{ width: `${item.bonusQuantity > 0 && item.quantity % threshold === 0 ? 100 : progress}%` }}
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="py-6 text-right">
                            <div className="font-black text-slate-800 text-sm">Rs. {item.totalPrice.toFixed(2)}</div>
                          </td>
                          <td className="py-6 text-right">
                            <button onClick={() => removeItem(item.productId)} className="p-2 text-slate-300 hover:text-red-500 transition-colors">
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {orderItems.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-16 text-center">
                          <ShoppingCart size={48} className="mx-auto mb-2 text-slate-100" />
                          <p className="text-xs font-black text-slate-300 uppercase tracking-widest italic">Order bucket is empty</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Order Footer */}
              <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 space-y-4">
                <div className="flex items-center justify-between border-b border-dashed border-slate-200 pb-4">
                  <div className="flex items-center space-x-2 text-slate-500">
                    <Info size={14} />
                    <span className="text-[9px] font-black uppercase tracking-widest">Order Recap</span>
                  </div>
                  <div className="flex space-x-6">
                    <div className="text-right">
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Total SKUs</p>
                      <p className="text-sm font-black text-slate-700">{orderItems.length}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Billing Units</p>
                      <p className="text-sm font-black text-slate-700">{orderItems.reduce((s, i) => s + i.quantity, 0)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[8px] font-black text-amber-500 uppercase tracking-widest flex items-center justify-end">
                        <Gift size={8} className="mr-1" /> Bonus Units
                      </p>
                      <p className="text-sm font-black text-amber-600">{totalBonusUnits}</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Target Delivery</p>
                    <div className="flex items-center text-indigo-600 font-black text-sm">
                      <Calendar size={16} className="mr-2" />
                      {deliveryDate || 'Not Selected'}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-1">Net Payable Amount</p>
                    <p className="text-4xl font-black text-slate-800">Rs. {totalAmount.toFixed(2)}</p>
                  </div>
                </div>

                <div className="relative group">
                  {totalBonusUnits > 0 && (
                    <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-amber-500 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg flex items-center space-x-2 animate-bounce">
                      <Sparkles size={12} />
                      <span>{totalBonusUnits} Bonus Items Added!</span>
                    </div>
                  )}
                  <button 
                    onClick={handleSubmit}
                    disabled={orderItems.length === 0 || !deliveryDate}
                    className={`w-full font-black py-5 rounded-2xl shadow-xl active:scale-95 transition-all flex items-center justify-center space-x-3 disabled:opacity-50 text-white mt-4 ${activeTab === VisitType.PHARMACY ? 'bg-emerald-600 shadow-emerald-200 hover:bg-emerald-700' : 'bg-blue-600 shadow-blue-200 hover:bg-blue-700'}`}
                  >
                    <CheckCircle2 size={24} />
                    <span className="text-lg uppercase tracking-wide">Finalize Field Order</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
