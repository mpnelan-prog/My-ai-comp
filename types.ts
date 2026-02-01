
export enum VisitType {
  DOCTOR = 'DOCTOR',
  PHARMACY = 'PHARMACY'
}

export enum PharmaStatus {
  TABLET = 'Tablet',
  LIQUID = 'Liquid',
  SYRUP = 'Syrup',
  OINTMENT = 'Ointment',
  IV = 'IV',
  SUPPOSITORY = 'Suppository',
  CAPSULE = 'Capsule',
  INHALER = 'Inhaler'
}

export enum StockIssueType {
  EXPIRED = 'Expired',
  SHORT_EXPIRED = 'Short Expired',
  DAMAGED = 'Damaged'
}

export interface GeoLocation {
  latitude: number;
  longitude: number;
  timestamp: number;
}

export interface Area {
  id: string;
  name: string;
}

export interface Specialty {
  id: string;
  name: string;
}

export interface UserProfile {
  name: string;
  contactNumber: string;
  repCode: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  area: string;
  contactNumber: string;
  birthday: string;
  notes: string;
  promotedProducts: string[];
  location?: GeoLocation;
  assignedRepCode?: string;
}

export interface Pharmacy {
  id: string;
  name: string;
  contactPerson: string;
  contactNumber: string;
  area: string;
  location?: GeoLocation;
  assignedRepCode?: string;
}

export interface Distributor {
  id: string;
  name: string;
  contactPerson: string;
  contactNumber: string;
  areasCovered: string[];
}

export interface DeliverySchedule {
  id: string;
  distributorId: string;
  date: string; // YYYY-MM-DD
  area: string;
  notes?: string;
}

export interface Manufacturer {
  id: string;
  name: string;
}

export interface MarketingCompany {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  strength: string;
  status: PharmaStatus;
  manufacturerId: string;
  marketingCompanyId: string;
  retailPrice: number;
  costPrice: number;
  bonuses: string; 
  // Pharmacy specific bonus
  pharmacyBonusThreshold?: number; 
  pharmacyBonusFreeUnits?: number; 
  // Doctor specific bonus
  doctorBonusThreshold?: number;
  doctorBonusFreeUnits?: number;
  packSize: string;
  unitsPerPack: number;
  originCountry: string;
  qualityStandards: string;
  photos: string[];
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  bonusQuantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerType: VisitType;
  items: OrderItem[];
  totalAmount: number;
  orderDate: number;
  deliveryDate: string; // YYYY-MM-DD
  status: 'pending' | 'delivered' | 'cancelled';
  notes?: string;
}

export interface InventoryAudit {
  id: string;
  pharmacyId: string;
  productId: string;
  issueType: StockIssueType;
  batchNumber: string;
  expiryDate: string;
  damageType?: string;
  damageDescription?: string;
  quantityUnits: number;
  unitCost: number;
  totalValue: number;
  photos: string[];
  timestamp: number;
  settlementProductId?: string;
  settlementQuantityUnits?: number;
  settlementValue?: number;
  settlementNotes?: string;
}

export interface ItineraryItem {
  id: string;
  entityId: string;
  type: VisitType;
  name: string;
  area: string;
  status: 'pending' | 'completed' | 'skipped';
  plannedTime?: string;
  notes?: string;
}

export interface DayPlan {
  date: string; // YYYY-MM-DD
  area: string;
  notesText?: string;
  stops: ItineraryItem[];
}

export interface ProductSurvey {
  id: string;
  timestamp: number;
  pharmacyId: string;
  ourProductId: string;
  competitorBrandName: string;
  competitorStrength: string;
  competitorStatus: PharmaStatus;
  competitorManufacturer: string;
  competitorMarketingCompany: string;
  competitorRetailPrice: number;
  competitorCostPrice: number;
  competitorBonuses: string;
  competitorPackSize: string;
  competitorOriginCountry: string;
  competitorQualityStandards: string;
  prescribingDoctorIds: string[];
  photos: string[];
}

export interface Visit {
  id: string;
  type: VisitType;
  entityId: string;
  name: string;
  specialty?: string;
  area: string;
  location: GeoLocation;
  timestamp: number;
  notes: string;
  samplesDistributed: string[];
  mileageAtVisit: number;
  aiInsights?: string;
  itineraryItemId?: string;
}

export interface DailyStats {
  date: string;
  totalMileage: number;
  visitsCount: number;
  doctorVisits: number;
  pharmacyVisits: number;
  startLocation?: GeoLocation;
  endLocation?: GeoLocation;
  isDayStarted: boolean;
  isDayEnded?: boolean;
}

export interface DashboardSettings {
  birthdayThreshold: number;
  showSpecialtyInAlert: boolean;
}

export interface AppState {
  visits: Visit[];
  stats: DailyStats;
  doctors: Doctor[];
  pharmacies: Pharmacy[];
  areas: Area[];
  specialties: Specialty[];
  distributors: Distributor[];
  deliverySchedules: DeliverySchedule[];
  products: Product[];
  manufacturers: Manufacturer[];
  marketingCompanies: MarketingCompany[];
  surveys: ProductSurvey[];
  inventoryAudits: InventoryAudit[];
  orders: Order[];
  monthlyPlan: Record<string, DayPlan>; // Keyed by YYYY-MM-DD
  dashboardSettings: DashboardSettings;
  userProfile: UserProfile;
}

// Sri Lankan Holidays 2025
export const SRI_LANKA_HOLIDAYS: Record<string, string> = {
  "2025-01-13": "Duruthu Full Moon Poya Day",
  "2025-01-14": "Tamil Thai Pongal Day",
  "2025-02-04": "Independence Day",
  "2025-02-11": "Navam Full Moon Poya Day",
  "2025-02-26": "Mahasivarathri Day",
  "2025-03-13": "Madin Full Moon Poya Day",
  "2025-03-31": "Id-Ul-Fitr",
  "2025-04-12": "Madin Full Moon Poya Day (Additional)",
  "2025-04-13": "Sinhala & Tamil New Year Eve",
  "2025-04-14": "Sinhala & Tamil New Year Day",
  "2025-04-18": "Good Friday",
  "2025-05-01": "May Day",
  "2025-05-12": "Vesak Full Moon Poya Day",
  "2025-05-13": "Pre-Vesak Full Moon Poya Day",
  "2025-06-06": "Id-Ul-Alha",
  "2025-06-10": "Poson Full Moon Poya Day",
  "2025-07-10": "Esala Full Moon Poya Day",
  "2025-08-08": "Nikini Full Moon Poya Day",
  "2025-09-05": "Milad-Un-Nabi",
  "2025-09-07": "Binara Full Moon Poya Day",
  "2025-10-06": "Vap Full Moon Poya Day",
  "2025-10-20": "Deepavali Festival Day",
  "2025-11-05": "Ill Full Moon Poya Day",
  "2025-12-04": "Unduvap Full Moon Poya Day",
  "2025-12-25": "Christmas Day"
};
