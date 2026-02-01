
import React, { useState } from 'react';
import { Visit, DailyStats, VisitType, ProductSurvey, Product, Manufacturer, MarketingCompany } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  TrendingUp, 
  Map, 
  Award, 
  Calendar, 
  Sparkles, 
  BrainCircuit, 
  Loader2, 
  BarChart3, 
  Target, 
  Lightbulb, 
  Globe, 
  ExternalLink, 
  FileText, 
  Download, 
  Copy,
  Check,
  X
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface AnalyticsProps {
  visits: Visit[];
  stats: DailyStats;
  surveys: ProductSurvey[];
  products: Product[];
  manufacturers: Manufacturer[];
  marketingCompanies: MarketingCompany[];
}

export const Analytics: React.FC<AnalyticsProps> = ({ 
  visits, 
  stats, 
  surveys, 
  products, 
  manufacturers, 
  marketingCompanies 
}) => {
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [groundingSources, setGroundingSources] = useState<any[]>([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [copied, setCopied] = useState(false);

  // Prep data for charts
  const areaDataMap = visits.reduce((acc: any, visit) => {
    acc[visit.area] = (acc[visit.area] || 0) + 1;
    return acc;
  }, {});

  const areaChartData = Object.keys(areaDataMap).map(key => ({
    name: key,
    visits: areaDataMap[key]
  })).sort((a, b) => b.visits - a.visits).slice(0, 5);

  const brandShareMap = surveys.reduce((acc: any, s) => {
    acc[s.competitorBrandName] = (acc[s.competitorBrandName] || 0) + 1;
    return acc;
  }, {});
  
  const brandShareData = Object.keys(brandShareMap).map(key => ({
    name: key,
    value: brandShareMap[key]
  }));

  const COLORS = ['#3b82f6', '#10b981', '#6366f1', '#f59e0b', '#ef4444', '#8b5cf6'];

  const generateAIIntelligenceReport = async () => {
    setAnalyzing(true);
    setAiReport(null);
    setGroundingSources([]);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const prompt = `
        System: You are a high-level Pharmaceutical Market Strategy Consultant specialized in the Sri Lankan market.
        Task: Analyze the provided internal field data and synthesize it with current market trends in Sri Lanka to generate a strategic market report. All prices are in Sri Lankan Rupees (Rs.).
        
        INTERNAL FIELD DATA:
        - Total Products in Portfolio: ${products.length}
        - Recent Competitive Surveys Logged: ${surveys.length}
        - Top 3 Areas Visited: ${areaChartData.map(a => a.name).join(', ')}
        
        OUR CORE PRODUCTS:
        ${products.slice(0, 10).map(p => `- ${p.name} (${p.strength} ${p.status}): Retail Rs. ${p.retailPrice}, Cost Rs. ${p.costPrice}`).join('\n')}
        
        COMPETITIVE FEEDBACK (SURVEYS):
        ${surveys.slice(0, 15).map(s => `- Competitor: ${s.competitorBrandName} vs our ${products.find(p => p.id === s.ourProductId)?.name}. Comp Price: Rs. ${s.competitorRetailPrice}, Comp Bonus: ${s.competitorBonuses || 'None'}`).join('\n')}
        
        REPORT REQUIREMENTS (Strictly follow this structure):
        1. Market Share & Presence Insights: Based on survey frequency, evaluate which competitors are dominating and where we stand.
        2. Pricing & Bonus Strategy Analysis: A deep dive into whether our LKR pricing and bonus schemes are competitive vs current market trends in Sri Lanka.
        3. Comprehensive SWOT Analysis: Specific to the rep's territory and portfolio.
        4. Strategic Recommendations: Provide 3-5 high-impact, actionable field strategies to increase detailing success and trade orders.
        
        Format the output in professional Markdown with clear headings and bullet points. Focus on being practical for a field representative.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          thinkingConfig: { thinkingBudget: 16000 } // Enable deep reasoning for strategic insights
        }
      });

      const text = response.text;
      setAiReport(text || "Strategic report could not be generated at this time.");

      // Extract grounding sources if available
      if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
        setGroundingSources(response.candidates[0].groundingMetadata.groundingChunks);
      }

    } catch (err) {
      console.error("AI Report Error:", err);
      setAiReport("Analysis error. Please ensure you have sufficient survey data and a valid network connection.");
    } finally {
      setAnalyzing(false);
    }
  };

  const copyToClipboard = () => {
    if (aiReport) {
      navigator.clipboard.writeText(aiReport);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight uppercase">Strategic Intelligence</h2>
          <p className="text-slate-500 font-medium">Data-driven performance insights & market roadmaps.</p>
        </div>
        <div className="flex items-center space-x-2 text-[10px] font-black text-slate-400 bg-white px-4 py-2 rounded-2xl border border-slate-100 shadow-sm uppercase tracking-widest">
          <Calendar size={14} className="mr-2 text-blue-500" />
          Updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
        </div>
      </div>

      {/* AI Market Intelligence Section */}
      <div className="bg-gradient-to-br from-blue-700 via-indigo-800 to-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group border border-white/10">
        <div className="absolute top-0 right-0 p-12 opacity-10 group-hover:scale-110 transition-transform text-blue-400 pointer-events-none">
          <Globe size={180} />
        </div>
        
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/20 mb-6">
                <Sparkles size={16} className="text-blue-300" />
                <span className="text-[10px] font-black uppercase tracking-widest">Powered by Gemini 3 Pro Intelligence</span>
              </div>
              <h3 className="text-4xl font-black mb-4 tracking-tighter leading-tight uppercase">
                Market Strategy <span className="text-blue-400">Blueprint</span>
              </h3>
              <p className="text-indigo-100/80 mb-8 leading-relaxed font-medium">
                Our AI engine synthesizes internal field data with live market grounding to build a 
                comprehensive SWOT and Pricing strategy for the Sri Lankan pharma sector.
              </p>
              
              <button 
                onClick={generateAIIntelligenceReport}
                disabled={analyzing || surveys.length === 0}
                className="group bg-white text-indigo-900 px-10 py-5 rounded-[2rem] font-black flex items-center space-x-4 hover:bg-blue-50 transition-all shadow-2xl shadow-indigo-500/30 active:scale-95 disabled:opacity-50 text-xs uppercase tracking-widest"
              >
                {analyzing ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    <span>Deep Reasoning in Progress...</span>
                  </>
                ) : (
                  <>
                    <BrainCircuit size={20} className="group-hover:rotate-12 transition-transform" />
                    <span>Generate AI Strategy Report</span>
                  </>
                )}
              </button>
              
              {surveys.length === 0 && (
                <div className="flex items-center space-x-2 mt-6 text-indigo-300">
                  <Lightbulb size={14} />
                  <p className="text-[10px] uppercase font-black tracking-widest">
                    Log at least one competitor survey to activate report generation
                  </p>
                </div>
              )}
            </div>

            {/* Micro Stats Visual */}
            <div className="hidden lg:grid grid-cols-2 gap-4">
              <div className="bg-white/5 backdrop-blur-xl p-6 rounded-3xl border border-white/10 flex flex-col items-center justify-center text-center">
                <Target size={24} className="mb-3 text-blue-400" />
                <p className="text-2xl font-black leading-none">{surveys.length}</p>
                <p className="text-[8px] font-black uppercase tracking-widest text-indigo-300 mt-2">Competitors Tracked</p>
              </div>
              <div className="bg-white/5 backdrop-blur-xl p-6 rounded-3xl border border-white/10 flex flex-col items-center justify-center text-center">
                <Award size={24} className="mb-3 text-emerald-400" />
                <p className="text-2xl font-black leading-none">{products.length}</p>
                <p className="text-[8px] font-black uppercase tracking-widest text-indigo-300 mt-2">Master Portfolio</p>
              </div>
            </div>
          </div>
          
          {aiReport && (
            <div className="mt-12 bg-white rounded-[2.5rem] text-slate-800 shadow-2xl animate-in slide-in-from-top-6 duration-700 overflow-hidden">
              <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/50">
                <div className="flex items-center space-x-3">
                  <div className="p-3 bg-blue-600 rounded-2xl text-white shadow-lg shadow-blue-200">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h4 className="font-black text-slate-800 text-lg uppercase tracking-tight">Market Intelligence Report</h4>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Generated: {new Date().toLocaleTimeString()}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={copyToClipboard}
                    className="p-3 hover:bg-slate-100 rounded-2xl border border-slate-200 text-slate-600 transition-all flex items-center space-x-2"
                  >
                    {copied ? <Check size={18} className="text-emerald-500" /> : <Copy size={18} />}
                    <span className="text-[10px] font-black uppercase tracking-widest">{copied ? 'Copied' : 'Copy Text'}</span>
                  </button>
                  <button 
                    onClick={() => setAiReport(null)}
                    className="p-3 hover:bg-slate-100 rounded-2xl border border-slate-200 text-slate-400 transition-all"
                    title="Close Report"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

              <div className="p-10 custom-scrollbar overflow-y-auto max-h-[60vh]">
                <div className="prose prose-slate max-w-none text-slate-700 leading-relaxed font-medium">
                  {aiReport.split('\n').map((line, i) => {
                    if (line.startsWith('# ')) return <h1 key={i} className="text-3xl font-black text-slate-800 mb-6 uppercase tracking-tight border-b-2 border-slate-100 pb-2">{line.replace('# ', '')}</h1>;
                    if (line.startsWith('## ')) return <h2 key={i} className="text-xl font-black text-slate-800 mt-10 mb-4 uppercase tracking-wider flex items-center"><Target size={20} className="mr-2 text-blue-600" /> {line.replace('## ', '')}</h2>;
                    if (line.startsWith('### ')) return <h3 key={i} className="text-lg font-black text-slate-700 mt-6 mb-2 uppercase tracking-wide">{line.replace('### ', '')}</h3>;
                    if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) return <li key={i} className="ml-4 mb-2 list-none flex items-start space-x-3"><div className="mt-2 w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" /> <span>{line.replace(/^[-*]\s/, '')}</span></li>;
                    if (line.trim() === '') return <div key={i} className="h-4" />;
                    return <p key={i} className="mb-4 text-sm">{line}</p>;
                  })}
                </div>

                {groundingSources.length > 0 && (
                  <div className="mt-12 pt-8 border-t border-slate-100">
                    <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center">
                      <Globe size={14} className="mr-2" /> 
                      Market Grounding Sources
                    </h5>
                    <div className="flex flex-wrap gap-2">
                      {groundingSources.map((source, idx) => {
                        const uri = source.web?.uri;
                        const title = source.web?.title || 'External Reference';
                        if (!uri) return null;
                        return (
                          <a 
                            key={idx} 
                            href={uri} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="bg-slate-50 border border-slate-200 px-4 py-2 rounded-xl text-[10px] font-bold text-slate-600 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600 transition-all flex items-center space-x-2"
                          >
                            <ExternalLink size={10} />
                            <span className="truncate max-w-[200px]">{title}</span>
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="bg-indigo-600 p-8 flex flex-col md:flex-row md:items-center justify-between text-white gap-4">
                <div className="flex items-center space-x-3">
                  <div className="bg-white/20 p-2 rounded-xl"><Lightbulb size={24} /></div>
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-indigo-100">Action Plan Ready</p>
                    <h5 className="font-bold text-lg">Distribute Findings to Regional Team</h5>
                  </div>
                </div>
                <button className="bg-white text-indigo-600 px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center space-x-2 shadow-lg active:scale-95 transition-all">
                  <Download size={16} />
                  <span>Export Strategic PDF</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100 relative overflow-hidden group">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-black text-slate-800 flex items-center uppercase text-sm tracking-tight">
              <BarChart3 size={18} className="mr-2 text-blue-500" />
              Competitor Brand Share
            </h3>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              {surveys.length > 0 ? (
                <PieChart>
                  <Pie
                    data={brandShareData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={95}
                    fill="#8884d8"
                    paddingAngle={8}
                    dataKey="value"
                    label={({ name }) => name}
                  >
                    {brandShareData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="white" strokeWidth={4} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '1.5rem', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontWeight: 'bold' }}
                  />
                </PieChart>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-300">
                  <PieChart className="opacity-10 mb-4" size={64} />
                  <p className="text-[10px] font-black uppercase tracking-widest">Awaiting Survey Data</p>
                </div>
              )}
            </ResponsiveContainer>
          </div>
          <p className="text-center text-[9px] text-slate-400 mt-6 uppercase font-black tracking-widest">
            Frequency of competitor mentions in logged surveys
          </p>
        </div>

        <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100 relative overflow-hidden group">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-black text-slate-800 flex items-center uppercase text-sm tracking-tight">
              <Map size={18} className="mr-2 text-purple-500" />
              Territory Penetration
            </h3>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={areaChartData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="0" horizontal={false} vertical={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={10} fontWeight="900" tickLine={false} axisLine={false} width={80} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '1rem' }} />
                <Bar dataKey="visits" radius={[0, 10, 10, 0]} barSize={24}>
                  {areaChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-center text-[9px] text-slate-400 mt-6 uppercase font-black tracking-widest">
            Top 5 performing areas by detachment frequency
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricBox 
          icon={<Lightbulb size={24} className="text-amber-500" />} 
          title="Market Mindshare" 
          value={surveys.length > 5 ? "High" : surveys.length > 0 ? "Developing" : "Limited"} 
          description="Competitive presence in territory"
        />
        <MetricBox 
          icon={<Award size={24} className="text-blue-500" />} 
          title="Portfolio Strength" 
          value={products.length.toString()} 
          description="Master detailing assets"
        />
        <MetricBox 
          icon={<TrendingUp size={24} className="text-emerald-500" />} 
          title="Field Efficiency" 
          value={`${Math.min(100, (visits.length / (stats.totalMileage || 1) * 20)).toFixed(0)}%`} 
          description="Visit-to-Distance ratio"
        />
      </div>
    </div>
  );
};

const MetricBox = ({ icon, title, value, description }: { icon: any, title: string, value: string, description: string }) => (
  <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 text-center hover:border-blue-200 transition-all group">
    <div className="mx-auto p-4 bg-slate-50 w-fit rounded-[1.5rem] mb-6 group-hover:scale-110 transition-transform">{icon}</div>
    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">{title}</h4>
    <p className="text-3xl font-black text-slate-800 mb-3 tracking-tighter uppercase">{value}</p>
    <p className="text-[10px] font-bold text-slate-400 leading-relaxed uppercase tracking-widest">{description}</p>
  </div>
);
