
import React, { useState, useEffect, useMemo } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { VisitForm } from './components/VisitForm';
import { VisitHistory } from './components/VisitHistory';
import { Analytics } from './components/Analytics';
import { Directory } from './components/Directory';
import { ProductManager } from './components/ProductManager';
import { MasterManagers } from './components/MasterManagers';
import { SurveyForm } from './components/SurveyForm';
import { InventoryAuditForm } from './components/InventoryAuditForm';
import { Itinerary } from './components/Itinerary';
import { OrderForm } from './components/OrderForm';
import { TerritoryMap } from './components/TerritoryMap';
import { AppState, Visit, DailyStats, VisitType, Doctor, Pharmacy, Area, Specialty, Distributor, DeliverySchedule, Product, Manufacturer, MarketingCompany, ProductSurvey, InventoryAudit, DayPlan, Order, GeoLocation, DashboardSettings, UserProfile } from './types';

const STORAGE_KEY = 'medtrack_pro_data_v10';

const initialStats: DailyStats = {
  date: new Date().toISOString().split('T')[0],
  totalMileage: 0,
  visitsCount: 0,
  doctorVisits: 0,
  pharmacyVisits: 0,
  isDayStarted: false,
  isDayEnded: false
};

const defaultSettings: DashboardSettings = {
  birthdayThreshold: 1,
  showSpecialtyInAlert: false
};

const defaultProfile: UserProfile = {
  name: 'John Doe',
  contactNumber: '+94771234567',
  repCode: 'MR-442'
};

// Helper to calculate distance between two coordinates in KM (Haversine Formula)
function calculateGPSDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'itinerary' | 'log' | 'map' | 'orders' | 'history' | 'analytics' | 'directory' | 'products' | 'masters' | 'surveys' | 'audits'>('dashboard');
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...parsed,
        areas: parsed.areas || [],
        specialties: parsed.specialties || [],
        dashboardSettings: parsed.dashboardSettings || defaultSettings,
        userProfile: parsed.userProfile || defaultProfile
      };
    }
    return { 
      visits: [], 
      stats: initialStats,
      doctors: [],
      pharmacies: [],
      areas: [],
      specialties: [],
      distributors: [],
      deliverySchedules: [],
      products: [],
      manufacturers: [],
      marketingCompanies: [],
      surveys: [],
      inventoryAudits: [],
      orders: [],
      monthlyPlan: {},
      dashboardSettings: defaultSettings,
      userProfile: defaultProfile
    };
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  
  // Check if it's a new day and reset stats if necessary
  useEffect(() => {
    if (state.stats.date !== todayStr) {
      setState(prev => ({
        ...prev,
        stats: { ...initialStats, date: todayStr }
      }));
    }
  }, [todayStr]);

  const todayPlan = useMemo(() => state.monthlyPlan[todayStr] || { date: todayStr, area: '', stops: [] }, [state.monthlyPlan, todayStr]);
  
  const todayDeliveries = useMemo(() => 
    state.deliverySchedules.filter(d => d.date === todayStr)
  , [state.deliverySchedules, todayStr]);

  const todayVisits = useMemo(() => 
    state.visits.filter(v => new Date(v.timestamp).toISOString().split('T')[0] === todayStr)
      .sort((a, b) => a.timestamp - b.timestamp)
  , [state.visits, todayStr]);

  const handleStartDay = (location: GeoLocation) => {
    setState(prev => ({
      ...prev,
      stats: {
        ...prev.stats,
        isDayStarted: true,
        isDayEnded: false,
        startLocation: location,
        date: todayStr,
        totalMileage: 0
      }
    }));
  };

  const handleEndDay = (location: GeoLocation) => {
    setState(prev => {
      const lastVisit = [...prev.visits]
        .filter(v => new Date(v.timestamp).toISOString().split('T')[0] === todayStr)
        .sort((a, b) => b.timestamp - a.timestamp)[0];
        
      const prevLocation = lastVisit ? lastVisit.location : prev.stats.startLocation;
      let lastLeg = 0;
      if (prevLocation) {
        lastLeg = calculateGPSDistance(
          prevLocation.latitude,
          prevLocation.longitude,
          location.latitude,
          location.longitude
        );
      }

      return {
        ...prev,
        stats: {
          ...prev.stats,
          isDayEnded: true,
          endLocation: location,
          totalMileage: parseFloat((prev.stats.totalMileage + lastLeg).toFixed(2))
        }
      };
    });
    setActiveTab('dashboard');
  };

  const handleAddVisit = (visit: Visit) => {
    setState(prev => {
      const isDoctor = visit.type === VisitType.DOCTOR;
      const currentDayPlan = prev.monthlyPlan[todayStr];
      let updatedMonthlyPlan = { ...prev.monthlyPlan };
      
      if (currentDayPlan) {
        const updatedStops = currentDayPlan.stops.map(item => {
          if (item.entityId === visit.entityId && item.status === 'pending') {
            return { ...item, status: 'completed' as const };
          }
          return item;
        });
        updatedMonthlyPlan[todayStr] = { ...currentDayPlan, stops: updatedStops };
      }

      const visitsToday = prev.visits.filter(v => new Date(v.timestamp).toISOString().split('T')[0] === todayStr)
        .sort((a, b) => b.timestamp - a.timestamp);
      
      const lastVisit = visitsToday[0];
      const startLocation = prev.stats.startLocation;
      const prevLocation = lastVisit ? lastVisit.location : startLocation;

      let distanceIncrement = 0;
      if (prevLocation) {
        distanceIncrement = calculateGPSDistance(
          prevLocation.latitude,
          prevLocation.longitude,
          visit.location.latitude,
          visit.location.longitude
        );
      }

      const updatedMileage = prev.stats.totalMileage + distanceIncrement;
      const updatedVisit = { ...visit, mileageAtVisit: parseFloat(updatedMileage.toFixed(2)) };

      return {
        ...prev,
        visits: [updatedVisit, ...prev.visits],
        monthlyPlan: updatedMonthlyPlan,
        stats: {
          ...prev.stats,
          visitsCount: prev.stats.visitsCount + 1,
          doctorVisits: isDoctor ? prev.stats.doctorVisits + 1 : prev.stats.doctorVisits,
          pharmacyVisits: !isDoctor ? prev.stats.pharmacyVisits + 1 : prev.stats.pharmacyVisits,
          totalMileage: parseFloat(updatedMileage.toFixed(2))
        }
      };
    });
    setActiveTab('dashboard');
  };

  const updateDashboardSettings = (settings: DashboardSettings) => {
    setState(prev => ({
      ...prev,
      dashboardSettings: settings
    }));
  };

  const updateUserProfile = (profile: UserProfile) => {
    setState(prev => ({
      ...prev,
      userProfile: profile
    }));
  };

  const addOrder = (order: Order) => {
    setState(prev => ({ ...prev, orders: [order, ...prev.orders] }));
    setActiveTab('dashboard');
  };

  const addDoctor = (doc: Doctor) => setState(prev => ({ ...prev, doctors: [...prev.doctors, { ...doc, assignedRepCode: prev.userProfile.repCode }] }));
  const updateDoctor = (doc: Doctor) => setState(prev => ({ ...prev, doctors: prev.doctors.map(d => d.id === doc.id ? doc : d) }));
  
  const addPharmacy = (pharma: Pharmacy) => setState(prev => ({ ...prev, pharmacies: [...prev.pharmacies, { ...pharma, assignedRepCode: prev.userProfile.repCode }] }));
  const updatePharmacy = (pharma: Pharmacy) => setState(prev => ({ ...prev, pharmacies: prev.pharmacies.map(p => p.id === pharma.id ? pharma : p) }));
  
  const addDistributor = (dist: Distributor) => setState(prev => ({ ...prev, distributors: [...prev.distributors, dist] }));
  const updateDistributor = (dist: Distributor) => setState(prev => ({ ...prev, distributors: prev.distributors.map(d => d.id === dist.id ? dist : d) }));
  
  const addDeliverySchedule = (sched: DeliverySchedule) => setState(prev => ({ ...prev, deliverySchedules: [...prev.deliverySchedules, sched] }));
  const addProduct = (prod: Product) => setState(prev => ({ ...prev, products: [...prev.products, prod] }));
  const updateProduct = (prod: Product) => setState(prev => ({
    ...prev,
    products: prev.products.map(p => p.id === prod.id ? prod : p)
  }));
  const addManufacturer = (m: Manufacturer) => setState(prev => ({ ...prev, manufacturers: [...prev.manufacturers, m] }));
  const addMarketingCompany = (mc: MarketingCompany) => setState(prev => ({ ...prev, marketingCompanies: [...prev.marketingCompanies, mc] }));
  
  const addArea = (area: Area) => setState(prev => ({ ...prev, areas: [...prev.areas, area] }));
  const deleteArea = (id: string) => setState(prev => ({ ...prev, areas: prev.areas.filter(a => a.id !== id) }));
  
  const addSpecialty = (spec: Specialty) => setState(prev => ({ ...prev, specialties: [...prev.specialties, spec] }));
  const deleteSpecialty = (id: string) => setState(prev => ({ ...prev, specialties: prev.specialties.filter(s => s.id !== id) }));

  const addSurvey = (s: ProductSurvey) => setState(prev => ({ ...prev, surveys: [s, ...prev.surveys] }));
  const addInventoryAudit = (a: InventoryAudit) => setState(prev => ({ ...prev, inventoryAudits: [a, ...prev.inventoryAudits] }));
  
  const updateMonthlyPlan = (dayPlan: DayPlan) => {
    setState(prev => ({
      ...prev,
      monthlyPlan: {
        ...prev.monthlyPlan,
        [dayPlan.date]: dayPlan
      }
    }));
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab} userProfile={state.userProfile} onUpdateProfile={updateUserProfile}>
      {activeTab === 'dashboard' && (
        <Dashboard 
          stats={state.stats} 
          settings={state.dashboardSettings}
          onUpdateSettings={updateDashboardSettings}
          onStartDay={handleStartDay} 
          onEndDay={handleEndDay}
          recentVisits={todayVisits}
          doctors={state.doctors}
          itinerary={todayPlan.stops}
          todayArea={todayPlan.area}
          todayDeliveries={todayDeliveries}
          distributors={state.distributors}
          onLogVisitFromItinerary={() => setActiveTab('log')}
          onNavigate={setActiveTab}
          userProfile={state.userProfile}
        />
      )}
      {activeTab === 'itinerary' && (
        <Itinerary 
          monthlyPlan={state.monthlyPlan}
          deliverySchedules={state.deliverySchedules}
          distributors={state.distributors}
          doctors={state.doctors}
          pharmacies={state.pharmacies}
          areas={state.areas}
          onUpdateDayPlan={updateMonthlyPlan}
          onAddDeliverySchedule={addDeliverySchedule}
          onLogVisit={() => setActiveTab('log')}
        />
      )}
      {activeTab === 'log' && (
        <VisitForm 
          onSave={handleAddVisit} 
          isDayStarted={state.stats.isDayStarted && !state.stats.isDayEnded} 
          currentMileage={state.stats.totalMileage}
          doctors={state.doctors}
          pharmacies={state.pharmacies}
          products={state.products}
          areas={state.areas}
          pendingItineraryItem={todayPlan.stops.find(i => i.status === 'pending')}
          suggestedArea={todayPlan.area}
        />
      )}
      {activeTab === 'map' && (
        <TerritoryMap 
          doctors={state.doctors}
          pharmacies={state.pharmacies}
          products={state.products}
          areas={state.areas}
          specialties={state.specialties}
          todayVisits={todayVisits}
          startLocation={state.stats.startLocation}
          endLocation={state.stats.endLocation}
        />
      )}
      {activeTab === 'orders' && (
        <OrderForm 
          pharmacies={state.pharmacies}
          doctors={state.doctors}
          products={state.products}
          deliverySchedules={state.deliverySchedules}
          distributors={state.distributors}
          onAddOrder={addOrder}
          currentArea={todayPlan.area}
        />
      )}
      {activeTab === 'history' && <VisitHistory visits={state.visits} />}
      {activeTab === 'analytics' && (
        <Analytics 
          visits={state.visits} 
          stats={state.stats} 
          surveys={state.surveys} 
          products={state.products} 
          manufacturers={state.manufacturers}
          marketingCompanies={state.marketingCompanies}
        />
      )}
      {activeTab === 'directory' && (
        <Directory 
          doctors={state.doctors} 
          pharmacies={state.pharmacies} 
          distributors={state.distributors}
          products={state.products} 
          areas={state.areas}
          specialties={state.specialties}
          onAddDoctor={addDoctor} 
          onUpdateDoctor={updateDoctor}
          onAddPharmacy={addPharmacy} 
          onUpdatePharmacy={updatePharmacy}
          onAddDistributor={addDistributor}
          onUpdateDistributor={updateDistributor}
          onAddArea={addArea}
          onDeleteArea={deleteArea}
          onAddSpecialty={addSpecialty}
          userProfile={state.userProfile}
        />
      )}
      {activeTab === 'products' && (
        <ProductManager 
          products={state.products} 
          manufacturers={state.manufacturers}
          marketingCompanies={state.marketingCompanies}
          onAddProduct={addProduct}
          onUpdateProduct={updateProduct}
        />
      )}
      {activeTab === 'masters' && (
        <MasterManagers 
          manufacturers={state.manufacturers}
          marketingCompanies={state.marketingCompanies}
          areas={state.areas}
          specialties={state.specialties}
          onAddManufacturer={addManufacturer}
          onAddMarketingCompany={addMarketingCompany}
          onAddArea={addArea}
          onDeleteArea={deleteArea}
          onAddSpecialty={addSpecialty}
          onDeleteSpecialty={deleteSpecialty}
        />
      )}
      {activeTab === 'surveys' && (
        <SurveyForm 
          pharmacies={state.pharmacies}
          products={state.products}
          doctors={state.doctors}
          manufacturers={state.manufacturers}
          marketingCompanies={state.marketingCompanies}
          onSave={addSurvey}
        />
      )}
      {activeTab === 'audits' && (
        <InventoryAuditForm 
          pharmacies={state.pharmacies}
          products={state.products}
          onSave={addInventoryAudit}
          history={state.inventoryAudits}
        />
      )}
    </Layout>
  );
};

export default App;
