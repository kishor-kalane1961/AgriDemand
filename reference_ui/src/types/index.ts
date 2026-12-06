export type UserRole = 'FARMER' | 'SHOP_OWNER' | 'ADMIN' | 'GUEST';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  avatar?: string;
  location?: string;
  farmerProfile?: FarmerProfile;
  shopProfile?: ShopProfile;
}

export interface FarmerProfile {
  farmSizeAcres: number;
  soilType: 'Black Soil (Regur)' | 'Alluvial Soil' | 'Red & Yellow Soil' | 'Laterite' | 'Clayey Loam';
  village: string;
  district: string;
  state: string;
  pincode?: string;
  irrigationType?: 'Borewell' | 'Canal' | 'Drip Irrigation' | 'Rainfed';
}

export type ShopVerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export interface ShopProfile {
  shopName: string;
  ownerName: string;
  licenseNumber: string;
  gstNumber?: string;
  shopAddress: string;
  city: string;
  district: string;
  state: string;
  pincode?: string;
  verificationStatus: ShopVerificationStatus;
  verificationNotes?: string;
  establishedYear?: number;
}

export type CropStage = 'Sowing' | 'Germination' | 'Vegetative' | 'Flowering' | 'Maturity' | 'Harvesting';
export type CropSeason = 'Kharif' | 'Rabi' | 'Zaid';

export interface Crop {
  id: string;
  farmerId: string;
  cropName: string;
  cropType: CropSeason;
  variety?: string;
  plantingDate: string;
  cropStage: CropStage;
  farmAreaAcres: number;
  expectedHarvestDate: string;
  healthStatus?: 'Excellent' | 'Good' | 'Attention Needed';
}

export type ProductCategory = 'Seeds' | 'Fertilizers' | 'Pesticides' | 'Agricultural Equipment' | 'Other Agricultural Products';
export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock' | 'Expiring Soon';

export interface Product {
  id: string;
  shopId: string;
  shopName: string;
  name: string;
  category: ProductCategory;
  description: string;
  price: number;
  availableQuantity: number;
  minStockThreshold: number;
  unit: string;
  expiryDate: string;
  status: StockStatus;
  rating: number;
  image: string;
  suitableCrops: string[];
  manufacturer?: string;
}

export type OrderStatus = 'Pending' | 'Confirmed' | 'Processing' | 'Ready' | 'Completed' | 'Cancelled';

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
}

export interface TrackingStep {
  step: string;
  label: string;
  description: string;
  timestamp: string;
  completed: boolean;
  current: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  shopId: string;
  shopName: string;
  items: OrderItem[];
  totalAmount: number;
  orderDate: string;
  status: OrderStatus;
  deliveryType: 'Shop Pickup' | 'Direct Farm Delivery';
  deliveryAddress: string;
  paymentMethod: 'Cash on Delivery' | 'UPI / Online' | 'Kisan Credit Card';
  paymentStatus: 'Paid' | 'Pending';
  trackingSteps: TrackingStep[];
}

export type RequirementStatus = 'Pending' | 'Responded' | 'Fulfilled';

export interface RequirementResponse {
  shopId: string;
  shopName: string;
  quotePrice: number;
  availableDate: string;
  notes: string;
  date: string;
}

export interface FarmerRequirement {
  id: string;
  farmerId: string;
  farmerName: string;
  product: string;
  category: ProductCategory;
  requiredQuantity: number;
  unit: string;
  requiredDate: string;
  crop: string;
  additionalMessage: string;
  status: RequirementStatus;
  responses: RequirementResponse[];
  createdAt: string;
}

export type EnquiryStatus = 'Pending' | 'Responded' | 'Converted to Order';

export interface Enquiry {
  id: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  shopId: string;
  productId: string;
  productName: string;
  quantity: number;
  unit: string;
  message: string;
  date: string;
  status: EnquiryStatus;
  responseMessage?: string;
  responseDate?: string;
}

export interface DemandForecast {
  id: string;
  productId: string;
  productName: string;
  category: ProductCategory;
  crop: string;
  season: CropSeason;
  currentStock: number;
  unit: string;
  predictedDemand: number;
  demandChangePct: number;
  recommendedStock: number;
  confidencePct: number;
  trend: 'High Demand' | 'Moderate Demand' | 'Low Demand';
  historicalSalesData: Array<{ month: string; sales: number }>;
  predictedSalesData: Array<{ month: string; forecast: number }>;
  earlySignals: {
    cropRegistrationsCount: number;
    searchVolumeGrowthPct: number;
    farmerRequirementsCount: number;
    weatherCondition: string;
  };
}

export interface AiRecommendation {
  id: string;
  title: string;
  type: 'HIGH_DEMAND' | 'RESTOCK' | 'LOW_DEMAND' | 'EXPIRY_RISK';
  badge: string;
  reason: string;
  relatedProductId: string;
  relatedProductName: string;
  predictedDemand: string;
  suggestedAction: string;
  urgency: 'Immediate' | 'Upcoming Week' | 'Watchlist';
  confidencePct: number;
  dateGenerated: string;
}

export interface Dataset {
  id: string;
  name: string;
  type: 'Farmer Crop Registrations' | 'Historical Shop Sales' | 'Agri Search Logs' | 'Agro-Climatic Data';
  recordsCount: number;
  lastUpdated: string;
  status: 'Active' | 'Synced' | 'Processing' | 'Draft';
  version: string;
  accuracyMetric: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  orderId: string;
  orderNumber: string;
  farmerName: string;
  farmerPhone: string;
  farmerAddress: string;
  shopName: string;
  shopGst: string;
  shopAddress: string;
  shopPhone: string;
  date: string;
  items: Array<{
    name: string;
    hsn: string;
    qty: number;
    unit: string;
    rate: number;
    amount: number;
  }>;
  subTotal: number;
  cgst: number;
  sgst: number;
  grandTotal: number;
  paymentStatus: 'Paid' | 'Pending';
}
