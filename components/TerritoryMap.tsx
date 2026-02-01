
import React, { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import { Doctor, Pharmacy, Product, GeoLocation, VisitType, Visit, Area, Specialty } from '../types';
import { Filter, Map as MapIcon, Stethoscope, Pill, X, Search, Info, Maximize, Navigation, Layers, Globe } from 'lucide-react';

interface TerritoryMapProps {
  doctors: Doctor[];
  pharmacies: Pharmacy[];
  products: Product[];
  areas: Area[];
  specialties: Specialty[];
  todayVisits?: Visit[];
  startLocation?: GeoLocation;
  endLocation?: GeoLocation;
}

export const TerritoryMap: React.FC<TerritoryMapProps> = ({ 
  doctors, 
  pharmacies, 
  products, 
  areas,
  specialties,
  todayVisits = [], 
  startLocation, 
  endLocation 
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.Polyline | null>(null);

  const [filterArea, setFilterArea] = useState('');
  const [filterSpecialty, setFilterSpecialty] = useState('');
  const [filterProduct, setFilterProduct] = useState('');
  const [showFilters, setShowFilters] = useState(true);
  const [showRoute, setShowRoute] = useState(true);
  const [visibleTypes, setVisibleTypes] = useState<Set<VisitType>>(new Set([VisitType.DOCTOR, VisitType.PHARMACY]));

  const filteredData = useMemo(() => {
    const filteredDoctors = doctors.filter(doc => {
      if (!visibleTypes.has(VisitType.DOCTOR)) return false;
      const matchesArea = !filterArea || doc.area === filterArea;
      const matchesSpecialty = !filterSpecialty || doc.specialty === filterSpecialty;
      const matchesProduct = !filterProduct || doc.promotedProducts.includes(filterProduct);
      return matchesArea && matchesSpecialty && matchesProduct && doc.location;
    });

    const filteredPharmacies = pharmacies.filter(p => {
      if (!visibleTypes.has(VisitType.PHARMACY)) return false;
      const matchesArea = !filterArea || p.area === filterArea;
      return matchesArea && !filterSpecialty && !filterProduct && p.location;
    });

    return { doctors: filteredDoctors, pharmacies: filteredPharmacies };
  }, [doctors, pharmacies, filterArea, filterSpecialty, filterProduct, visibleTypes]);

  const handleFitBounds = () => {
    if (!mapRef.current || !markersLayerRef.current) return;
    const bounds = L.latLngBounds([]);
    
    markersLayerRef.current.getLayers().forEach((layer: any) => {
      if (layer.getLatLng) bounds.extend(layer.getLatLng());
    });
    
    if (showRoute && routeLayerRef.current) {
      bounds.extend(routeLayerRef.current.getBounds());
    }

    if (bounds.isValid()) {
      mapRef.current.fitBounds(bounds, { padding: [50, 50] });
    }
  };

  const toggleType = (type: VisitType) => {
    const newTypes = new Set(visibleTypes);
    if (newTypes.has(type)) {
      newTypes.delete(type);
    } else {
      newTypes.add(type);
    }
    setVisibleTypes(newTypes);
  };

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapRef.current) {
      mapRef.current = L.map(mapContainerRef.current, {
        zoomControl: false,
        attributionControl: false
      }).setView([7.8731, 80.7718], 8);
      
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 20
      }).addTo(mapRef.current);

      L.control.zoom({ position: 'bottomright' }).addTo(mapRef.current);
      markersLayerRef.current = L.layerGroup().addTo(mapRef.current);
    }

    const markersLayer = markersLayerRef.current;
    if (!markersLayer || !mapRef.current) return;

    markersLayer.clearLayers();

    // Custom Icon Definitions
    const doctorIcon = L.divIcon({
      html: `<div class="bg-blue-600 p-2.5 rounded-full border-2 border-white shadow-xl text-white"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg></div>`,
      className: '', iconSize: [36, 36], iconAnchor: [18, 18]
    });

    const pharmacyIcon = L.divIcon({
      html: `<div class="bg-emerald-600 p-2.5 rounded-full border-2 border-white shadow-xl text-white"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg></div>`,
      className: '', iconSize: [36, 36], iconAnchor: [18, 18]
    });

    const routePointIcon = (color: string) => L.divIcon({
      html: `<div class="bg-${color}-500 w-3 h-3 rounded-full border border-white shadow-sm ring-4 ring-${color}-500/20"></div>`,
      className: '', iconSize: [12, 12], iconAnchor: [6, 6]
    });

    // Markers
    filteredData.doctors.forEach(doc => {
      if (doc.location) {
        L.marker([doc.location.latitude, doc.location.longitude], { icon: doctorIcon })
          .bindPopup(`
            <div class="p-5 w-72 rounded-3xl overflow-hidden bg-white">
              <h4 class="font-black text-slate-800 text-base uppercase leading-tight tracking-tight mb-1">${doc.name}</h4>
              <p class="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-4">${doc.specialty}</p>
              <div class="pt-3 border-t border-slate-50">
                <p class="text-[10px] font-mono font-bold text-slate-700 bg-slate-50 px-2 py-0.5 rounded border border-slate-100 mb-3">${doc.location.latitude.toFixed(6)}, ${doc.location.longitude.toFixed(6)}</p>
                <a href="https://www.google.com/maps?q=${doc.location.latitude},${doc.location.longitude}" target="_blank" class="w-full bg-blue-600 text-white py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center space-x-2 no-underline shadow-lg active:scale-95">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
                  <span>Navigate Now</span>
                </a>
              </div>
            </div>
          `, { className: 'custom-leaflet-popup' }).addTo(markersLayer);
      }
    });

    filteredData.pharmacies.forEach(p => {
      if (p.location) {
        L.marker([p.location.latitude, p.location.longitude], { icon: pharmacyIcon })
          .bindPopup(`
            <div class="p-5 w-72 rounded-3xl overflow-hidden bg-white">
              <h4 class="font-black text-slate-800 text-base uppercase leading-tight mb-1">${p.name}</h4>
              <p class="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-4">Pharmacy Partner</p>
              <div class="pt-3 border-t border-slate-50">
                <p class="text-[10px] font-mono font-bold text-slate-700 bg-slate-50 px-2 py-0.5 rounded border border-slate-100 mb-3">${p.location.latitude.toFixed(6)}, ${p.location.longitude.toFixed(6)}</p>
                <a href="https://www.google.com/maps?q=${p.location.latitude},${p.location.longitude}" target="_blank" class="w-full bg-emerald-600 text-white py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center space-x-2 no-underline shadow-lg active:scale-95">
                   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>
                   <span>Navigate Now</span>
                </a>
              </div>
            </div>
          `, { className: 'custom-leaflet-popup' }).addTo(markersLayer);
      }
    });

    if (routeLayerRef.current) {
      mapRef.current.removeLayer(routeLayerRef.current);
    }

    if (showRoute && startLocation) {
      const routeCoords: L.LatLngExpression[] = [[startLocation.latitude, startLocation.longitude]];
      const sortedVisits = [...todayVisits].sort((a, b) => a.timestamp - b.timestamp);
      sortedVisits.forEach(v => routeCoords.push([v.location.latitude, v.location.longitude]));
      if (endLocation) routeCoords.push([endLocation.latitude, endLocation.longitude]);

      if (routeCoords.length > 1) {
        routeLayerRef.current = L.polyline(routeCoords, {
          color: '#2563eb',
          weight: 4,
          opacity: 0.6,
          dashArray: '8, 12',
          lineJoin: 'round'
        }).addTo(mapRef.current);
      }
    }
  }, [filteredData, todayVisits, startLocation, endLocation, showRoute]);

  return (
    <div className="h-[calc(100vh-8rem)] relative flex flex-col space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0 bg-white/50 backdrop-blur-sm p-4 rounded-[2rem] border border-white/50 shadow-sm">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase flex items-center">
            <Globe size={24} className="mr-3 text-blue-600" />
            Territory Intelligence Map
          </h2>
          <p className="text-slate-500 font-medium text-xs">Visualizing field coverage and master segments.</p>
        </div>
        <div className="flex items-center space-x-2">
          <button 
            onClick={() => setShowRoute(!showRoute)}
            className={`px-4 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 flex items-center space-x-2 ${showRoute ? 'bg-blue-600 text-white shadow-lg' : 'bg-white border border-slate-200 text-slate-600'}`}
          >
             <Navigation size={16} />
             <span>{showRoute ? 'Hide Trip' : 'Show Trip'}</span>
          </button>
          <button 
            onClick={handleFitBounds}
            className="p-3 bg-white border border-slate-200 text-slate-700 rounded-2xl hover:bg-slate-50 shadow-sm transition-all active:scale-95"
            title="Focus All"
          >
            <Maximize size={18} />
          </button>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className={`px-6 py-3 rounded-2xl font-black text-xs shadow-xl transition-all flex items-center space-x-2 active:scale-95 ${showFilters ? 'bg-slate-800 text-white shadow-slate-200' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm'}`}
          >
            <Filter size={16} />
            <span>Explorer</span>
          </button>
        </div>
      </div>

      <div className="flex-1 relative bg-white rounded-[2.5rem] border border-slate-100 shadow-2xl overflow-hidden">
        <div ref={mapContainerRef} className="absolute inset-0 z-0" />
        
        {showFilters && (
          <div className="absolute top-6 left-6 z-[1000] w-80 bg-white/90 backdrop-blur-xl p-6 rounded-[2rem] shadow-2xl border border-white/50 animate-in slide-in-from-left-4 duration-500 flex flex-col max-h-[90%]">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-widest flex items-center">
                <Search size={14} className="mr-2 text-blue-500" /> Map Explorer
              </h3>
              <button onClick={() => setShowFilters(false)} className="text-slate-400 hover:text-slate-600 transition-colors p-1"><X size={18} /></button>
            </div>
            
            <div className="space-y-6 overflow-y-auto pr-1 custom-scrollbar">
              <div className="space-y-2">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Entity Filters</label>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => toggleType(VisitType.DOCTOR)} className={`flex items-center justify-center space-x-2 py-3 rounded-2xl border font-black text-[10px] uppercase transition-all ${visibleTypes.has(VisitType.DOCTOR) ? 'bg-blue-600 border-blue-600 text-white shadow-lg' : 'bg-white border-slate-200 text-slate-400 hover:border-blue-200'}`}>
                    <Stethoscope size={14} /> <span>Doctors</span>
                  </button>
                  <button onClick={() => toggleType(VisitType.PHARMACY)} className={`flex items-center justify-center space-x-2 py-3 rounded-2xl border font-black text-[10px] uppercase transition-all ${visibleTypes.has(VisitType.PHARMACY) ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg' : 'bg-white border-slate-200 text-slate-400 hover:border-emerald-200'}`}>
                    <Pill size={14} /> <span>Pharma</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Master Territory</label>
                <select className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-[11px] font-bold text-slate-700 outline-none appearance-none" value={filterArea} onChange={e => setFilterArea(e.target.value)}>
                    <option value="">Global View</option>
                    {areas.map(a => <option key={a.id} value={a.name}>{a.name}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Master Specialty</label>
                <select className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-[11px] font-bold text-slate-700 outline-none appearance-none" value={filterSpecialty} onChange={e => setFilterSpecialty(e.target.value)}>
                    <option value="">All Specialties</option>
                    {specialties.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                </select>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{filteredData.doctors.length + filteredData.pharmacies.length} Mapped Results</div>
                <button onClick={() => { setFilterArea(''); setFilterSpecialty(''); setFilterProduct(''); setVisibleTypes(new Set([VisitType.DOCTOR, VisitType.PHARMACY])); }} className="text-[10px] font-black text-blue-600 hover:text-blue-800 uppercase tracking-widest transition-colors">Clear All</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
