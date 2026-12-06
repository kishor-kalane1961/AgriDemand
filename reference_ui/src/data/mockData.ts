import {
  User,
  Crop,
  Product,
  Order,
  FarmerRequirement,
  Enquiry,
  DemandForecast,
  AiRecommendation,
  Dataset,
  Invoice
} from '../types';

export const INITIAL_USERS: User[] = [
  {
    id: 'usr-farmer-1',
    name: 'Ramesh Patel',
    email: 'farmer@agridemand.ai',
    role: 'FARMER',
    phone: '+91 98220 45678',
    avatar: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&auto=format&fit=crop&q=80',
    location: 'Baramati, Pune District, Maharashtra',
    farmerProfile: {
      farmSizeAcres: 12.5,
      soilType: 'Black Soil (Regur)',
      village: 'Malegaon Budruk',
      district: 'Pune',
      state: 'Maharashtra',
      pincode: '413115',
      irrigationType: 'Drip Irrigation',
    }
  },
  {
    id: 'usr-shop-1',
    name: 'Kishan Rao',
    email: 'shop@agridemand.ai',
    role: 'SHOP_OWNER',
    phone: '+91 94230 11223',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    location: 'APMC Market Yard, Baramati, Maharashtra',
    shopProfile: {
      shopName: 'Kisan Krishi Seva Kendra',
      ownerName: 'Kishan Rao',
      licenseNumber: 'MH/PUN/AGR/2021/8849',
      gstNumber: '27AABCK1234F1Z8',
      shopAddress: 'Shop No. 14-16, APMC Mandi, Market Yard',
      city: 'Baramati',
      district: 'Pune',
      state: 'Maharashtra',
      pincode: '413102',
      verificationStatus: 'VERIFIED',
      verificationNotes: 'All mandatory seed, pesticide and fertilizer dealer licenses verified by District Agri Office.',
      establishedYear: 2015,
    }
  },
  {
    id: 'usr-shop-pending',
    name: 'Vikas Deshmukh',
    email: 'vikas.agro@agridemand.ai',
    role: 'SHOP_OWNER',
    phone: '+91 98901 77654',
    location: 'Miraj Road, Sangli, Maharashtra',
    shopProfile: {
      shopName: 'Vikas Agro Agencies',
      ownerName: 'Vikas Deshmukh',
      licenseNumber: 'MH/SAN/PEST/2026/0192',
      gstNumber: '27AABCU9876E1ZQ',
      shopAddress: 'Plot 45, Kisan Bhavan Chowk',
      city: 'Sangli',
      district: 'Sangli',
      state: 'Maharashtra',
      pincode: '416416',
      verificationStatus: 'PENDING',
      verificationNotes: 'Submitted fertilizer and pesticide dealer license documents awaiting admin verification.',
      establishedYear: 2024,
    }
  },
  {
    id: 'usr-admin-1',
    name: 'Dr. Arvind Deshmukh',
    email: 'admin@agridemand.ai',
    role: 'ADMIN',
    phone: '+91 98811 00998',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    location: 'AgriDemand AI State Command Center, Pune',
  }
];

export const INITIAL_CROPS: Crop[] = [
  {
    id: 'crop-1',
    farmerId: 'usr-farmer-1',
    cropName: 'Soybean',
    cropType: 'Kharif',
    variety: 'JS-335 / KDS-726 (Phule Sangam)',
    plantingDate: '2026-06-20',
    cropStage: 'Vegetative',
    farmAreaAcres: 6.0,
    expectedHarvestDate: '2026-10-15',
    healthStatus: 'Excellent',
  },
  {
    id: 'crop-2',
    farmerId: 'usr-farmer-1',
    cropName: 'Bt Cotton',
    cropType: 'Kharif',
    variety: 'Bollgard II Hybrid',
    plantingDate: '2026-06-05',
    cropStage: 'Flowering',
    farmAreaAcres: 4.5,
    expectedHarvestDate: '2026-11-20',
    healthStatus: 'Good',
  },
  {
    id: 'crop-3',
    farmerId: 'usr-farmer-1',
    cropName: 'Wheat',
    cropType: 'Rabi',
    variety: 'GW-322 / Lokwan',
    plantingDate: '2026-11-10',
    cropStage: 'Sowing',
    farmAreaAcres: 2.0,
    expectedHarvestDate: '2027-03-05',
    healthStatus: 'Good',
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    shopId: 'usr-shop-1',
    shopName: 'Kisan Krishi Seva Kendra',
    name: 'Soybean Seeds (JS-335 Certified)',
    category: 'Seeds',
    description: 'High germination rate (>=85%) certified seeds with enhanced resistance to yellow mosaic virus. Specially graded for Maharashtra soil.',
    price: 2850,
    availableQuantity: 140,
    minStockThreshold: 40,
    unit: 'bag (30kg)',
    expiryDate: '2027-04-30',
    status: 'In Stock',
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=400&auto=format&fit=crop&q=80',
    suitableCrops: ['Soybean'],
    manufacturer: 'Maharashtra State Seeds Corp (Mahabeej)'
  },
  {
    id: 'prod-2',
    shopId: 'usr-shop-1',
    shopName: 'Kisan Krishi Seva Kendra',
    name: 'IFFCO Neem Coated Urea',
    category: 'Fertilizers',
    description: 'Government subsidized 46% nitrogen fertilizer coated with neem oil to reduce leaching and prolong nitrogen availability.',
    price: 266,
    availableQuantity: 28,
    minStockThreshold: 50,
    unit: 'bag (45kg)',
    expiryDate: '2027-12-31',
    status: 'Low Stock',
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1628352081506-83c43123ed6d?w=400&auto=format&fit=crop&q=80',
    suitableCrops: ['Soybean', 'Cotton', 'Wheat', 'Rice', 'Maize', 'Sugarcane'],
    manufacturer: 'IFFCO'
  },
  {
    id: 'prod-3',
    shopId: 'usr-shop-1',
    shopName: 'Kisan Krishi Seva Kendra',
    name: 'DAP 18:46:0 Fertilizer (IFFCO)',
    category: 'Fertilizers',
    description: 'Essential basal application fertilizer providing 18% Nitrogen and 46% Water Soluble Phosphates for strong root system development.',
    price: 1350,
    availableQuantity: 95,
    minStockThreshold: 35,
    unit: 'bag (50kg)',
    expiryDate: '2028-02-15',
    status: 'In Stock',
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1592417817098-8f3d69106093?w=400&auto=format&fit=crop&q=80',
    suitableCrops: ['Soybean', 'Cotton', 'Wheat', 'Maize'],
    manufacturer: 'IFFCO'
  },
  {
    id: 'prod-4',
    shopId: 'usr-shop-1',
    shopName: 'Kisan Krishi Seva Kendra',
    name: 'Bayer Confidor Insecticide (Imidacloprid 17.8% SL)',
    category: 'Pesticides',
    description: 'Systemic insecticide offering world-class control of sucking pests like aphids, jassids, and thrips in cotton and soybean.',
    price: 890,
    availableQuantity: 62,
    minStockThreshold: 20,
    unit: 'bottle (250ml)',
    expiryDate: '2027-08-30',
    status: 'In Stock',
    rating: 4.9,
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&auto=format&fit=crop&q=80',
    suitableCrops: ['Cotton', 'Soybean', 'Chilli', 'Paddy'],
    manufacturer: 'Bayer CropScience'
  },
  {
    id: 'prod-5',
    shopId: 'usr-shop-1',
    shopName: 'Kisan Krishi Seva Kendra',
    name: 'Mahyco Bt Cotton Hybrid Seeds (Bollgard II)',
    category: 'Seeds',
    description: 'Proven transgenic hybrid seeds offering built-in resistance to Helicoverpa armigera and Spodoptera litura with big boll size.',
    price: 864,
    availableQuantity: 120,
    minStockThreshold: 30,
    unit: 'packet (450g)',
    expiryDate: '2027-05-15',
    status: 'In Stock',
    rating: 4.6,
    image: 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?w=400&auto=format&fit=crop&q=80',
    suitableCrops: ['Cotton'],
    manufacturer: 'Mahyco Seeds'
  },
  {
    id: 'prod-6',
    shopId: 'usr-shop-1',
    shopName: 'Kisan Krishi Seva Kendra',
    name: 'UPL Saaf Fungicide (Carbendazim 12% + Mancozeb 63% WP)',
    category: 'Pesticides',
    description: 'Dual action systemic and contact fungicide for effective control of leaf spot, blast, and collar rot in diverse field crops.',
    price: 430,
    availableQuantity: 75,
    minStockThreshold: 25,
    unit: 'pack (500g)',
    expiryDate: '2027-09-10',
    status: 'In Stock',
    rating: 4.8,
    image: 'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?w=400&auto=format&fit=crop&q=80',
    suitableCrops: ['Soybean', 'Cotton', 'Groundnut', 'Paddy'],
    manufacturer: 'UPL Limited'
  },
  {
    id: 'prod-7',
    shopId: 'usr-shop-1',
    shopName: 'Kisan Krishi Seva Kendra',
    name: 'Coromandel Gromor 28-28-0 Complex',
    category: 'Fertilizers',
    description: 'High nutrient value ammonium phosphate fertilizer with 28% N and 28% P2O5, ideal for vegetative booster dressing.',
    price: 1480,
    availableQuantity: 12,
    minStockThreshold: 30,
    unit: 'bag (50kg)',
    expiryDate: '2027-11-20',
    status: 'Low Stock',
    rating: 4.7,
    image: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?w=400&auto=format&fit=crop&q=80',
    suitableCrops: ['Cotton', 'Sugarcane', 'Wheat'],
    manufacturer: 'Coromandel International'
  },
  {
    id: 'prod-8',
    shopId: 'usr-shop-1',
    shopName: 'Kisan Krishi Seva Kendra',
    name: 'KisanKraft 16L Battery Knapsack Sprayer',
    category: 'Agricultural Equipment',
    description: '12V 8Ah rechargeable battery operated backpack sprayer with adjustable brass nozzle and pressure regulator.',
    price: 3200,
    availableQuantity: 15,
    minStockThreshold: 5,
    unit: 'unit',
    expiryDate: '2032-12-31',
    status: 'In Stock',
    rating: 4.5,
    image: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=400&auto=format&fit=crop&q=80',
    suitableCrops: ['Soybean', 'Cotton', 'Wheat', 'Vegetables'],
    manufacturer: 'KisanKraft Ltd.'
  },
  {
    id: 'prod-9',
    shopId: 'usr-shop-1',
    shopName: 'Kisan Krishi Seva Kendra',
    name: 'Biozyme Crop Growth Regulator',
    category: 'Other Agricultural Products',
    description: 'Seaweed extract based bio-stimulant promoting vegetative flowering, fruit set, and stress tolerance.',
    price: 680,
    availableQuantity: 18,
    minStockThreshold: 20,
    unit: 'bottle (1L)',
    expiryDate: '2026-10-20',
    status: 'Expiring Soon',
    rating: 4.3,
    image: 'https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?w=400&auto=format&fit=crop&q=80',
    suitableCrops: ['Soybean', 'Cotton', 'Paddy'],
    manufacturer: 'Biostadt India'
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-101',
    orderNumber: 'AGRI-ORD-2026-101',
    farmerId: 'usr-farmer-1',
    farmerName: 'Ramesh Patel',
    farmerPhone: '+91 98220 45678',
    shopId: 'usr-shop-1',
    shopName: 'Kisan Krishi Seva Kendra',
    items: [
      {
        productId: 'prod-1',
        productName: 'Soybean Seeds (JS-335 Certified)',
        quantity: 4,
        unit: 'bag (30kg)',
        unitPrice: 2850,
        totalPrice: 11400
      },
      {
        productId: 'prod-3',
        productName: 'DAP 18:46:0 Fertilizer (IFFCO)',
        quantity: 3,
        unit: 'bag (50kg)',
        unitPrice: 1350,
        totalPrice: 4050
      }
    ],
    totalAmount: 15450,
    orderDate: '2026-06-18',
    status: 'Completed',
    deliveryType: 'Shop Pickup',
    deliveryAddress: 'Shop No. 14, APMC Market Yard, Baramati',
    paymentMethod: 'UPI / Online',
    paymentStatus: 'Paid',
    trackingSteps: [
      { step: '1', label: 'Order Placed', description: 'Farmer placed order online', timestamp: '18 Jun 2026, 09:30 AM', completed: true, current: false },
      { step: '2', label: 'Confirmed', description: 'Shop confirmed stock availability', timestamp: '18 Jun 2026, 10:15 AM', completed: true, current: false },
      { step: '3', label: 'Processing', description: 'Bags packed and tagged with QR code', timestamp: '18 Jun 2026, 01:00 PM', completed: true, current: false },
      { step: '4', label: 'Ready for Pickup', description: 'Ready at shop counter', timestamp: '18 Jun 2026, 03:45 PM', completed: true, current: false },
      { step: '5', label: 'Completed', description: 'Handed over to Ramesh Patel', timestamp: '19 Jun 2026, 11:20 AM', completed: true, current: true }
    ]
  },
  {
    id: 'ord-102',
    orderNumber: 'AGRI-ORD-2026-102',
    farmerId: 'usr-farmer-1',
    farmerName: 'Ramesh Patel',
    farmerPhone: '+91 98220 45678',
    shopId: 'usr-shop-1',
    shopName: 'Kisan Krishi Seva Kendra',
    items: [
      {
        productId: 'prod-4',
        productName: 'Bayer Confidor Insecticide (250ml)',
        quantity: 2,
        unit: 'bottle (250ml)',
        unitPrice: 890,
        totalPrice: 1780
      }
    ],
    totalAmount: 1780,
    orderDate: '2026-07-02',
    status: 'Processing',
    deliveryType: 'Direct Farm Delivery',
    deliveryAddress: 'Malegaon Budruk Farm Plot 12, Baramati, Pune - 413115',
    paymentMethod: 'Cash on Delivery',
    paymentStatus: 'Pending',
    trackingSteps: [
      { step: '1', label: 'Order Placed', description: 'Order received', timestamp: '02 Jul 2026, 11:15 AM', completed: true, current: false },
      { step: '2', label: 'Confirmed', description: 'Store manager accepted order', timestamp: '02 Jul 2026, 11:45 AM', completed: true, current: false },
      { step: '3', label: 'Processing', description: 'Dispatched with delivery executive', timestamp: '02 Jul 2026, 02:30 PM', completed: true, current: true },
      { step: '4', label: 'Ready', description: 'Arriving at destination', timestamp: 'Estimated today 05:00 PM', completed: false, current: false },
      { step: '5', label: 'Completed', description: 'Delivery & signature', timestamp: 'Pending', completed: false, current: false }
    ]
  },
  {
    id: 'ord-103',
    orderNumber: 'AGRI-ORD-2026-103',
    farmerId: 'usr-farmer-2',
    farmerName: 'Dnyaneshwar Shinde',
    farmerPhone: '+91 97654 33221',
    shopId: 'usr-shop-1',
    shopName: 'Kisan Krishi Seva Kendra',
    items: [
      {
        productId: 'prod-2',
        productName: 'IFFCO Neem Coated Urea',
        quantity: 6,
        unit: 'bag (45kg)',
        unitPrice: 266,
        totalPrice: 1596
      }
    ],
    totalAmount: 1596,
    orderDate: '2026-07-08',
    status: 'Pending',
    deliveryType: 'Shop Pickup',
    deliveryAddress: 'APMC Market Yard, Baramati',
    paymentMethod: 'Kisan Credit Card',
    paymentStatus: 'Pending',
    trackingSteps: [
      { step: '1', label: 'Order Placed', description: 'Order submitted by farmer', timestamp: '08 Jul 2026, 08:10 AM', completed: true, current: true },
      { step: '2', label: 'Confirmed', description: 'Shop verification pending', timestamp: 'Awaiting', completed: false, current: false },
      { step: '3', label: 'Processing', description: 'Fulfillment queue', timestamp: 'Pending', completed: false, current: false },
      { step: '4', label: 'Ready', description: 'Ready for pickup', timestamp: 'Pending', completed: false, current: false },
      { step: '5', label: 'Completed', description: 'Pickup confirmation', timestamp: 'Pending', completed: false, current: false }
    ]
  }
];

export const INITIAL_REQUIREMENTS: FarmerRequirement[] = [
  {
    id: 'req-201',
    farmerId: 'usr-farmer-1',
    farmerName: 'Ramesh Patel',
    product: 'DAP 18:46:0 Fertilizer',
    category: 'Fertilizers',
    requiredQuantity: 8,
    unit: 'bag (50kg)',
    requiredDate: '2026-07-25',
    crop: 'Cotton (Vegetative Booster)',
    additionalMessage: 'Need genuine IFFCO/Coromandel stock with delivery receipt for KCC subsidy claim.',
    status: 'Responded',
    createdAt: '2026-07-05',
    responses: [
      {
        shopId: 'usr-shop-1',
        shopName: 'Kisan Krishi Seva Kendra',
        quotePrice: 1350,
        availableDate: '2026-07-20',
        notes: 'Fresh lot arriving from IFFCO Phulpur depot on July 19. Ready for booking.',
        date: '2026-07-06'
      }
    ]
  },
  {
    id: 'req-202',
    farmerId: 'usr-farmer-1',
    farmerName: 'Ramesh Patel',
    product: 'Chlorantraniliprole 18.5% SC (Coragen)',
    category: 'Pesticides',
    requiredQuantity: 2,
    unit: 'bottle (150ml)',
    requiredDate: '2026-08-01',
    crop: 'Soybean (Pod borer protection)',
    additionalMessage: 'Looking for 150ml original FMC pack.',
    status: 'Pending',
    createdAt: '2026-07-09',
    responses: []
  }
];

export const INITIAL_ENQUIRIES: Enquiry[] = [
  {
    id: 'enq-301',
    farmerId: 'usr-farmer-1',
    farmerName: 'Ramesh Patel',
    farmerPhone: '+91 98220 45678',
    shopId: 'usr-shop-1',
    productId: 'prod-7',
    productName: 'Coromandel Gromor 28-28-0 Complex',
    quantity: 10,
    unit: 'bag (50kg)',
    message: 'Hello, is fresh stock of Gromor 28-28-0 available for next week pickup? Do you provide delivery to Malegaon village?',
    date: '2026-07-07',
    status: 'Responded',
    responseMessage: 'Namaste Ramesh ji. Yes, 50 bags are arriving Tuesday. Farm delivery available for orders above 8 bags.',
    responseDate: '2026-07-07 04:30 PM'
  },
  {
    id: 'enq-302',
    farmerId: 'usr-farmer-3',
    farmerName: 'Sanjay Jagtap',
    farmerPhone: '+91 94225 88990',
    shopId: 'usr-shop-1',
    productId: 'prod-2',
    productName: 'IFFCO Neem Coated Urea',
    quantity: 15,
    unit: 'bag (45kg)',
    message: 'Can I purchase 15 bags with Aadhaar POS authentication this Saturday morning?',
    date: '2026-07-09',
    status: 'Pending'
  }
];

export const INITIAL_FORECASTS: DemandForecast[] = [
  {
    id: 'fc-1',
    productId: 'prod-1',
    productName: 'Soybean Seeds (JS-335)',
    category: 'Seeds',
    crop: 'Soybean',
    season: 'Kharif',
    currentStock: 140,
    unit: 'bags (30kg)',
    predictedDemand: 385,
    demandChangePct: 42.5,
    recommendedStock: 420,
    confidencePct: 93,
    trend: 'High Demand',
    earlySignals: {
      cropRegistrationsCount: 184,
      searchVolumeGrowthPct: 58.4,
      farmerRequirementsCount: 38,
      weatherCondition: 'Early Normal Monsoon forecast by IMD'
    },
    historicalSalesData: [
      { month: 'Jan', sales: 12 },
      { month: 'Feb', sales: 18 },
      { month: 'Mar', sales: 45 },
      { month: 'Apr', sales: 110 },
      { month: 'May', sales: 240 },
      { month: 'Jun', sales: 310 }
    ],
    predictedSalesData: [
      { month: 'Jul', forecast: 385 },
      { month: 'Aug', forecast: 95 },
      { month: 'Sep', forecast: 25 }
    ]
  },
  {
    id: 'fc-2',
    productId: 'prod-2',
    productName: 'IFFCO Neem Coated Urea',
    category: 'Fertilizers',
    crop: 'Multi-Crop (Soybean/Cotton/Paddy)',
    season: 'Kharif',
    currentStock: 28,
    unit: 'bags (45kg)',
    predictedDemand: 260,
    demandChangePct: 35.2,
    recommendedStock: 290,
    confidencePct: 91,
    trend: 'High Demand',
    earlySignals: {
      cropRegistrationsCount: 240,
      searchVolumeGrowthPct: 72.1,
      farmerRequirementsCount: 64,
      weatherCondition: 'Favorable rainfall triggers vegetative growth dressing'
    },
    historicalSalesData: [
      { month: 'Jan', sales: 45 },
      { month: 'Feb', sales: 50 },
      { month: 'Mar', sales: 60 },
      { month: 'Apr', sales: 85 },
      { month: 'May', sales: 140 },
      { month: 'Jun', sales: 195 }
    ],
    predictedSalesData: [
      { month: 'Jul', forecast: 260 },
      { month: 'Aug', forecast: 240 },
      { month: 'Sep', forecast: 160 }
    ]
  },
  {
    id: 'fc-3',
    productId: 'prod-3',
    productName: 'DAP 18:46:0 Fertilizer',
    category: 'Fertilizers',
    crop: 'Soybean & Cotton Basal',
    season: 'Kharif',
    currentStock: 95,
    unit: 'bags (50kg)',
    predictedDemand: 180,
    demandChangePct: 18.0,
    recommendedStock: 200,
    confidencePct: 88,
    trend: 'High Demand',
    earlySignals: {
      cropRegistrationsCount: 165,
      searchVolumeGrowthPct: 34.0,
      farmerRequirementsCount: 29,
      weatherCondition: 'Optimal soil moisture for basal fertilizer incorporation'
    },
    historicalSalesData: [
      { month: 'Jan', sales: 30 },
      { month: 'Feb', sales: 35 },
      { month: 'Mar', sales: 50 },
      { month: 'Apr', sales: 90 },
      { month: 'May', sales: 150 },
      { month: 'Jun', sales: 165 }
    ],
    predictedSalesData: [
      { month: 'Jul', forecast: 180 },
      { month: 'Aug', forecast: 80 },
      { month: 'Sep', forecast: 40 }
    ]
  },
  {
    id: 'fc-4',
    productId: 'prod-4',
    productName: 'Bayer Confidor (Imidacloprid)',
    category: 'Pesticides',
    crop: 'Cotton & Soybean',
    season: 'Kharif',
    currentStock: 62,
    unit: 'bottles (250ml)',
    predictedDemand: 130,
    demandChangePct: 24.8,
    recommendedStock: 145,
    confidencePct: 86,
    trend: 'High Demand',
    earlySignals: {
      cropRegistrationsCount: 112,
      searchVolumeGrowthPct: 41.5,
      farmerRequirementsCount: 19,
      weatherCondition: 'Humid conditions favorable to sucking pest emergence'
    },
    historicalSalesData: [
      { month: 'Jan', sales: 15 },
      { month: 'Feb', sales: 20 },
      { month: 'Mar', sales: 25 },
      { month: 'Apr', sales: 40 },
      { month: 'May', sales: 70 },
      { month: 'Jun', sales: 95 }
    ],
    predictedSalesData: [
      { month: 'Jul', forecast: 130 },
      { month: 'Aug', forecast: 145 },
      { month: 'Sep', forecast: 110 }
    ]
  }
];

export const INITIAL_AI_RECOMMENDATIONS: AiRecommendation[] = [
  {
    id: 'ai-rec-1',
    title: 'High Demand Surge Alert — Soybean Seeds',
    type: 'HIGH_DEMAND',
    badge: 'High Early Demand Signal',
    reason: '184 farmers in Baramati taluka registered 820+ acres of Soybean cultivation in past 21 days. Seed searches in your 15km radius grew by +58%.',
    relatedProductId: 'prod-1',
    relatedProductName: 'Soybean Seeds (JS-335 Certified)',
    predictedDemand: '385 bags next 30 days (Current Stock: 140 bags)',
    suggestedAction: 'Increase procurement order by at least 240 bags before Mahabeej distribution quota closes.',
    urgency: 'Immediate',
    confidencePct: 93,
    dateGenerated: '2026-07-10'
  },
  {
    id: 'ai-rec-2',
    title: 'Critical Restock Alert — Neem Coated Urea',
    type: 'RESTOCK',
    badge: 'Stock-out Risk within 6 Days',
    reason: 'Current stock is only 28 bags against a minimum threshold of 50 bags. Active farmer vegetative stage progression indicates peak nitrogen top-dressing demand.',
    relatedProductId: 'prod-2',
    relatedProductName: 'IFFCO Neem Coated Urea',
    predictedDemand: '260 bags over July (Current Stock: 28 bags)',
    suggestedAction: 'Place indent with local IFFCO rake point for 250 bags immediately.',
    urgency: 'Immediate',
    confidencePct: 91,
    dateGenerated: '2026-07-09'
  },
  {
    id: 'ai-rec-3',
    title: 'Seasonal Demand Moderation — Biozyme Growth Regulator',
    type: 'LOW_DEMAND',
    badge: 'Demand Leveling Off',
    reason: 'Basal sowing bio-stimulant inquiries dropped -22% as farmers shifted focus to early pest mitigation and weeding.',
    relatedProductId: 'prod-9',
    relatedProductName: 'Biozyme Crop Growth Regulator',
    predictedDemand: 'Only 8-12 units anticipated for July',
    suggestedAction: 'Avoid placing new manufacturer orders. Current 18 bottles sufficient for remaining Kharif requirements.',
    urgency: 'Watchlist',
    confidencePct: 84,
    dateGenerated: '2026-07-08'
  },
  {
    id: 'ai-rec-4',
    title: 'Expiring Inventory Risk — Biozyme Batch #BZM-2025',
    type: 'EXPIRY_RISK',
    badge: 'Expires in 32 Days',
    reason: '18 units of Biozyme 1L batch reach shelf-life cutoff on 2026-10-20. Average liquidation pace is 4 units/month.',
    relatedProductId: 'prod-9',
    relatedProductName: 'Biozyme Crop Growth Regulator',
    predictedDemand: 'Risk of unsold expiration: 10 units',
    suggestedAction: 'Apply 15% promotional discount or bundle with upcoming flowering stage foliar spray packages.',
    urgency: 'Upcoming Week',
    confidencePct: 89,
    dateGenerated: '2026-07-07'
  }
];

export const INITIAL_DATASETS: Dataset[] = [
  {
    id: 'ds-1',
    name: 'Maharashtra Kharif Farmer Sowing Declarations (2025-2026)',
    type: 'Farmer Crop Registrations',
    recordsCount: 48250,
    lastUpdated: '2026-07-08 14:20',
    status: 'Active',
    version: 'v2.4-geo-pune',
    accuracyMetric: '94.2% precision on taluka crop acreage'
  },
  {
    id: 'ds-2',
    name: 'Retail Agri Counter POS Sales Logs (Pune & Western MH)',
    type: 'Historical Shop Sales',
    recordsCount: 194800,
    lastUpdated: '2026-07-01 09:15',
    status: 'Active',
    version: 'v3.1-pos-aggregate',
    accuracyMetric: '91.8% R² on seasonal sales volume'
  },
  {
    id: 'ds-3',
    name: 'AgriDemand In-App Search & Requirement Intents Stream',
    type: 'Agri Search Logs',
    recordsCount: 62400,
    lastUpdated: '2026-07-10 16:00',
    status: 'Active',
    version: 'v1.8-intent-stream',
    accuracyMetric: '88.5% correlation with 14-day forward sales'
  },
  {
    id: 'ds-4',
    name: 'IMD Agro-Meteorological & Soil Moisture Grid Data',
    type: 'Agro-Climatic Data',
    recordsCount: 12500,
    lastUpdated: '2026-07-09 18:30',
    status: 'Active',
    version: 'v2.0-imd-kharif',
    accuracyMetric: '86.4% monsoon onset alignment'
  }
];

export const SAMPLE_INVOICE: Invoice = {
  id: 'inv-101',
  invoiceNumber: 'INV-2026-0894',
  orderId: 'ord-101',
  orderNumber: 'AGRI-ORD-2026-101',
  farmerName: 'Ramesh Patel',
  farmerPhone: '+91 98220 45678',
  farmerAddress: 'Malegaon Budruk, Taluka Baramati, District Pune, Maharashtra - 413115',
  shopName: 'Kisan Krishi Seva Kendra',
  shopGst: '27AABCK1234F1Z8',
  shopAddress: 'Shop No. 14-16, APMC Mandi, Market Yard, Baramati, Pune - 413102',
  shopPhone: '+91 94230 11223',
  date: '2026-06-19',
  items: [
    {
      name: 'Soybean Seeds (JS-335 Certified) - 30kg',
      hsn: '1201',
      qty: 4,
      unit: 'Bags',
      rate: 2850,
      amount: 11400
    },
    {
      name: 'DAP 18:46:0 Fertilizer (IFFCO) - 50kg',
      hsn: '3105',
      qty: 3,
      unit: 'Bags',
      rate: 1350,
      amount: 4050
    }
  ],
  subTotal: 15450,
  cgst: 0, // Seeds & fertilizer concessions under GST
  sgst: 0,
  grandTotal: 15450,
  paymentStatus: 'Paid'
};
