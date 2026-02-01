
import React, { useState } from 'react';
import { Visit, VisitType } from '../types';
import { Search, MapPin, ExternalLink, Filter, Calendar } from 'lucide-react';

interface VisitHistoryProps {
  visits: Visit[];
}

export const VisitHistory: React.FC<VisitHistoryProps> = ({ visits }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'ALL' | VisitType>('ALL');

  const filteredVisits = visits.filter(v => {
    const matchesSearch = v.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         v.area.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === 'ALL' || v.type === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-800">Visit Logs</h2>
        
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 w-full md:w-64"
              placeholder="Search area or name..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className="bg-white border border-slate-200 px-3 py-2 rounded-lg text-sm font-medium focus:outline-none"
            value={filter}
            onChange={e => setFilter(e.target.value as any)}
          >
            <option value="ALL">All Types</option>
            <option value={VisitType.DOCTOR}>Doctors</option>
            <option value={VisitType.PHARMACY}>Pharmacies</option>
          </select>
        </div>
      </div>

      <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date & Time</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Entity</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Location/Area</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Notes</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Mileage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredVisits.length > 0 ? (
                filteredVisits.map(visit => (
                  <tr key={visit.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-bold text-slate-800">
                        {new Date(visit.timestamp).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-slate-400">
                        {new Date(visit.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold text-slate-800">{visit.name}</div>
                      {visit.specialty && <div className="text-xs text-slate-400">{visit.specialty}</div>}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-[10px] font-bold rounded-full ${
                        visit.type === VisitType.DOCTOR 
                        ? 'bg-blue-100 text-blue-700' 
                        : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {visit.type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center text-sm text-slate-600">
                        <MapPin size={14} className="mr-1 text-slate-300" />
                        {visit.area}
                      </div>
                      <button 
                        onClick={() => window.open(`https://www.google.com/maps?q=${visit.location.latitude},${visit.location.longitude}`, '_blank')}
                        className="text-[10px] text-blue-500 font-bold flex items-center mt-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        VIEW GPS <ExternalLink size={8} className="ml-1" />
                      </button>
                    </td>
                    <td className="px-6 py-4 max-w-xs truncate text-sm text-slate-500">
                      {visit.notes}
                      {visit.aiInsights && (
                        <div className="mt-1 text-[10px] text-indigo-500 font-medium italic">
                          AI: {visit.aiInsights}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="text-sm font-bold text-slate-800">{visit.mileageAtVisit} km</div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    No visit logs found matching your criteria.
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
