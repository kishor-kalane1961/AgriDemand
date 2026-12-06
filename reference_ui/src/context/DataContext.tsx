import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Crop,
  Product,
  Order,
  FarmerRequirement,
  Enquiry,
  DemandForecast,
  AiRecommendation,
  Dataset,
  ShopProfile,
  OrderStatus,
  StockStatus
} from '../types';
import {
  INITIAL_CROPS,
  INITIAL_PRODUCTS,
  INITIAL_ORDERS,
  INITIAL_REQUIREMENTS,
  INITIAL_ENQUIRIES,
  INITIAL_FORECASTS,
  INITIAL_AI_RECOMMENDATIONS,
  INITIAL_DATASETS,
  INITIAL_USERS
} from '../data/mockData';
import { useToast } from './ToastContext';

interface ShopItem {
  id: string;
  name: string;
  owner: string;
  location: string;
  licenseNumber: string;
  verificationStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  phone: string;
  registrationDate: string;
  status: 'Active' | 'Inactive';
}

interface DataContextType {
  crops: Crop[];
  products: Product[];
  orders: Order[];
  requirements: FarmerRequirement[];
  enquiries: Enquiry[];
  forecasts: DemandForecast[];
  recommendations: AiRecommendation[];
  datasets: Dataset[];
  shops: ShopItem[];
  categories: string[];

  // Farmer operations
  addCrop: (crop: Omit<Crop, 'id'>) => void;
  updateCrop: (id: string, crop: Partial<Crop>) => void;
  deleteCrop: (id: string) => void;
  submitRequirement: (req: Omit<FarmerRequirement, 'id' | 'createdAt' | 'responses' | 'status'>) => void;
  submitEnquiry: (enq: Omit<Enquiry, 'id' | 'date' | 'status'>) => void;
  placeOrder: (orderData: {
    shopId: string;
    shopName: string;
    farmerId: string;
    farmerName: string;
    farmerPhone: string;
    items: Order['items'];
    totalAmount: number;
    deliveryType: Order['deliveryType'];
    deliveryAddress: string;
    paymentMethod: Order['paymentMethod'];
  }) => Order;

  // Shop operations
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  updateStock: (productId: string, newQuantity: number) => void;
  restockProduct: (productId: string, addedQuantity: number) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  respondToEnquiry: (enquiryId: string, responseMessage: string) => void;
  convertEnquiryToOrder: (enquiryId: string) => void;

  // Admin operations
  verifyShop: (shopId: string, status: 'VERIFIED' | 'REJECTED', notes?: string) => void;
  addCategory: (name: string) => void;
  deleteCategory: (name: string) => void;
  uploadDataset: (dataset: Omit<Dataset, 'id' | 'lastUpdated'>) => void;
  retrainModel: (datasetId: string) => void;
  toggleFarmerStatus: (farmerId: string) => void;
  toggleShopStatus: (shopId: string) => void;

  // Utilities
  resetAllData: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showToast } = useToast();

  const loadFromStorage = <T,>(key: string, fallback: T): T => {
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(`Error loading ${key}`, e);
      }
    }
    return fallback;
  };

  const [crops, setCrops] = useState<Crop[]>(() => loadFromStorage('agri_crops', INITIAL_CROPS));
  const [products, setProducts] = useState<Product[]>(() => loadFromStorage('agri_products', INITIAL_PRODUCTS));
  const [orders, setOrders] = useState<Order[]>(() => loadFromStorage('agri_orders', INITIAL_ORDERS));
  const [requirements, setRequirements] = useState<FarmerRequirement[]>(() => loadFromStorage('agri_requirements', INITIAL_REQUIREMENTS));
  const [enquiries, setEnquiries] = useState<Enquiry[]>(() => loadFromStorage('agri_enquiries', INITIAL_ENQUIRIES));
  const [forecasts, setForecasts] = useState<DemandForecast[]>(() => loadFromStorage('agri_forecasts', INITIAL_FORECASTS));
  const [recommendations, setRecommendations] = useState<AiRecommendation[]>(() => loadFromStorage('agri_recommendations', INITIAL_AI_RECOMMENDATIONS));
  const [datasets, setDatasets] = useState<Dataset[]>(() => loadFromStorage('agri_datasets', INITIAL_DATASETS));
  const [categories, setCategories] = useState<string[]>(() =>
    loadFromStorage('agri_categories', [
      'Seeds',
      'Fertilizers',
      'Pesticides',
      'Agricultural Equipment',
      'Other Agricultural Products'
    ])
  );

  const [shops, setShops] = useState<ShopItem[]>(() =>
    loadFromStorage('agri_shops', [
      {
        id: 'usr-shop-1',
        name: 'Kisan Krishi Seva Kendra',
        owner: 'Kishan Rao',
        location: 'Baramati, Pune',
        licenseNumber: 'MH/PUN/AGR/2021/8849',
        verificationStatus: 'VERIFIED',
        phone: '+91 94230 11223',
        registrationDate: '2024-03-15',
        status: 'Active'
      },
      {
        id: 'usr-shop-pending',
        name: 'Vikas Agro Agencies',
        owner: 'Vikas Deshmukh',
        location: 'Sangli, Maharashtra',
        licenseNumber: 'MH/SAN/PEST/2026/0192',
        verificationStatus: 'PENDING',
        phone: '+91 98901 77654',
        registrationDate: '2026-07-02',
        status: 'Active'
      },
      {
        id: 'usr-shop-3',
        name: 'Sahyadri Krishi Kendra',
        owner: 'Anand Shinde',
        location: 'Satara, Maharashtra',
        licenseNumber: 'MH/SAT/SEED/2023/4551',
        verificationStatus: 'VERIFIED',
        phone: '+91 94220 55667',
        registrationDate: '2025-01-20',
        status: 'Active'
      }
    ])
  );

  // Auto-sync changes to localStorage
  useEffect(() => { localStorage.setItem('agri_crops', JSON.stringify(crops)); }, [crops]);
  useEffect(() => { localStorage.setItem('agri_products', JSON.stringify(products)); }, [products]);
  useEffect(() => { localStorage.setItem('agri_orders', JSON.stringify(orders)); }, [orders]);
  useEffect(() => { localStorage.setItem('agri_requirements', JSON.stringify(requirements)); }, [requirements]);
  useEffect(() => { localStorage.setItem('agri_enquiries', JSON.stringify(enquiries)); }, [enquiries]);
  useEffect(() => { localStorage.setItem('agri_forecasts', JSON.stringify(forecasts)); }, [forecasts]);
  useEffect(() => { localStorage.setItem('agri_recommendations', JSON.stringify(recommendations)); }, [recommendations]);
  useEffect(() => { localStorage.setItem('agri_datasets', JSON.stringify(datasets)); }, [datasets]);
  useEffect(() => { localStorage.setItem('agri_categories', JSON.stringify(categories)); }, [categories]);
  useEffect(() => { localStorage.setItem('agri_shops', JSON.stringify(shops)); }, [shops]);

  // CROP OPERATIONS
  const addCrop = (cropData: Omit<Crop, 'id'>) => {
    const newCrop: Crop = {
      ...cropData,
      id: `crop-${Date.now()}`
    };
    setCrops((prev) => [newCrop, ...prev]);
    showToast(`Registered crop ${newCrop.cropName} (${newCrop.farmAreaAcres} acres)!`, 'success');
  };

  const updateCrop = (id: string, updatedFields: Partial<Crop>) => {
    setCrops((prev) => prev.map((c) => (c.id === id ? { ...c, ...updatedFields } : c)));
    showToast('Crop details updated successfully.', 'success');
  };

  const deleteCrop = (id: string) => {
    const target = crops.find((c) => c.id === id);
    setCrops((prev) => prev.filter((c) => c.id !== id));
    showToast(`Removed crop record${target ? `: ${target.cropName}` : ''}.`, 'info');
  };

  // PRODUCT OPERATIONS
  const addProduct = (prodData: Omit<Product, 'id'>) => {
    const newProd: Product = {
      ...prodData,
      id: `prod-${Date.now()}`
    };
    setProducts((prev) => [newProd, ...prev]);
    showToast(`Added product "${newProd.name}" to inventory catalog!`, 'success');
  };

  const updateProduct = (id: string, updatedFields: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const updated = { ...p, ...updatedFields };
          // Recompute stock status
          let status: StockStatus = 'In Stock';
          if (updated.availableQuantity <= 0) {
            status = 'Out of Stock';
          } else if (updated.availableQuantity <= updated.minStockThreshold) {
            status = 'Low Stock';
          }
          return { ...updated, status };
        }
        return p;
      })
    );
    showToast('Product updated successfully.', 'success');
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast('Product removed from catalog.', 'info');
  };

  const updateStock = (productId: string, newQuantity: number) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === productId) {
          const qty = Math.max(0, newQuantity);
          let status: StockStatus = 'In Stock';
          if (qty <= 0) status = 'Out of Stock';
          else if (qty <= p.minStockThreshold) status = 'Low Stock';
          return { ...p, availableQuantity: qty, status };
        }
        return p;
      })
    );
    showToast(`Inventory updated to ${newQuantity} units.`, 'success');
  };

  const restockProduct = (productId: string, addedQuantity: number) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === productId) {
          const qty = p.availableQuantity + addedQuantity;
          let status: StockStatus = 'In Stock';
          if (qty <= 0) status = 'Out of Stock';
          else if (qty <= p.minStockThreshold) status = 'Low Stock';
          return { ...p, availableQuantity: qty, status };
        }
        return p;
      })
    );
    showToast(`Restocked ${addedQuantity} units successfully!`, 'success');
  };

  // ORDER OPERATIONS
  const placeOrder = (orderData: {
    shopId: string;
    shopName: string;
    farmerId: string;
    farmerName: string;
    farmerPhone: string;
    items: Order['items'];
    totalAmount: number;
    deliveryType: Order['deliveryType'];
    deliveryAddress: string;
    paymentMethod: Order['paymentMethod'];
  }): Order => {
    const orderNum = `AGRI-ORD-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: orderNum,
      farmerId: orderData.farmerId,
      farmerName: orderData.farmerName,
      farmerPhone: orderData.farmerPhone,
      shopId: orderData.shopId,
      shopName: orderData.shopName,
      items: orderData.items,
      totalAmount: orderData.totalAmount,
      orderDate: new Date().toISOString().split('T')[0],
      status: 'Pending',
      deliveryType: orderData.deliveryType,
      deliveryAddress: orderData.deliveryAddress,
      paymentMethod: orderData.paymentMethod,
      paymentStatus: 'Pending',
      trackingSteps: [
        { step: '1', label: 'Order Placed', description: 'Order submitted by farmer', timestamp: 'Just now', completed: true, current: true },
        { step: '2', label: 'Confirmed', description: 'Shop confirming stock availability', timestamp: 'Pending', completed: false, current: false },
        { step: '3', label: 'Processing', description: 'Packing & preparing items', timestamp: 'Pending', completed: false, current: false },
        { step: '4', label: 'Ready', description: 'Ready for pickup / out for delivery', timestamp: 'Pending', completed: false, current: false },
        { step: '5', label: 'Completed', description: 'Delivered & verified', timestamp: 'Pending', completed: false, current: false },
      ]
    };

    setOrders((prev) => [newOrder, ...prev]);

    // Automatically decrement product stock
    orderData.items.forEach((item) => {
      setProducts((prevProds) =>
        prevProds.map((prod) => {
          if (prod.id === item.productId) {
            const remaining = Math.max(0, prod.availableQuantity - item.quantity);
            let status: StockStatus = 'In Stock';
            if (remaining === 0) status = 'Out of Stock';
            else if (remaining <= prod.minStockThreshold) status = 'Low Stock';
            return { ...prod, availableQuantity: remaining, status };
          }
          return prod;
        })
      );
    });

    showToast(`Order #${orderNum} placed successfully!`, 'success');
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          const updatedSteps = ord.trackingSteps.map((step) => {
            const stepName = step.label.toLowerCase();
            const target = status.toLowerCase();

            if (status === 'Completed') {
              return { ...step, completed: true, current: step.label === 'Completed' };
            }
            if (status === 'Ready' && (stepName.includes('placed') || stepName.includes('confirm') || stepName.includes('process') || stepName.includes('ready'))) {
              return { ...step, completed: true, current: step.label === 'Ready' };
            }
            if (status === 'Processing' && (stepName.includes('placed') || stepName.includes('confirm') || stepName.includes('process'))) {
              return { ...step, completed: true, current: step.label === 'Processing' };
            }
            if (status === 'Confirmed' && (stepName.includes('placed') || stepName.includes('confirm'))) {
              return { ...step, completed: true, current: step.label === 'Confirmed' };
            }
            return step;
          });

          return { ...ord, status, trackingSteps: updatedSteps };
        }
        return ord;
      })
    );
    showToast(`Order status updated to "${status}".`, 'success');
  };

  // REQUIREMENT & ENQUIRY OPERATIONS
  const submitRequirement = (req: Omit<FarmerRequirement, 'id' | 'createdAt' | 'responses' | 'status'>) => {
    const newReq: FarmerRequirement = {
      ...req,
      id: `req-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
      status: 'Pending',
      responses: []
    };
    setRequirements((prev) => [newReq, ...prev]);
    showToast(`Requirement for ${req.product} broadcast to local agricultural shops!`, 'success');
  };

  const submitEnquiry = (enq: Omit<Enquiry, 'id' | 'date' | 'status'>) => {
    const newEnq: Enquiry = {
      ...enq,
      id: `enq-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      status: 'Pending'
    };
    setEnquiries((prev) => [newEnq, ...prev]);
    showToast(`Enquiry sent directly to ${INITIAL_PRODUCTS.find(p => p.id === enq.productId)?.shopName || 'Shop'}!`, 'success');
  };

  const respondToEnquiry = (enquiryId: string, responseMessage: string) => {
    setEnquiries((prev) =>
      prev.map((enq) =>
        enq.id === enquiryId
          ? {
              ...enq,
              status: 'Responded',
              responseMessage,
              responseDate: new Date().toLocaleString()
            }
          : enq
      )
    );
    showToast('Enquiry response delivered to farmer.', 'success');
  };

  const convertEnquiryToOrder = (enquiryId: string) => {
    const enq = enquiries.find((e) => e.id === enquiryId);
    if (!enq) return;

    const prod = products.find((p) => p.id === enq.productId);
    const price = prod ? prod.price : 1000;

    placeOrder({
      shopId: enq.shopId,
      shopName: 'Kisan Krishi Seva Kendra',
      farmerId: enq.farmerId,
      farmerName: enq.farmerName,
      farmerPhone: enq.farmerPhone,
      items: [
        {
          productId: enq.productId,
          productName: enq.productName,
          quantity: enq.quantity,
          unit: enq.unit,
          unitPrice: price,
          totalPrice: price * enq.quantity
        }
      ],
      totalAmount: price * enq.quantity,
      deliveryType: 'Shop Pickup',
      deliveryAddress: 'APMC Market Yard Counter',
      paymentMethod: 'Cash on Delivery'
    });

    setEnquiries((prev) =>
      prev.map((e) => (e.id === enquiryId ? { ...e, status: 'Converted to Order' } : e))
    );
    showToast('Enquiry successfully converted to active Order!', 'success');
  };

  // ADMIN OPERATIONS
  const verifyShop = (shopId: string, status: 'VERIFIED' | 'REJECTED', notes?: string) => {
    setShops((prev) =>
      prev.map((s) => (s.id === shopId ? { ...s, verificationStatus: status } : s))
    );
    showToast(
      status === 'VERIFIED'
        ? 'Shop verified successfully! Dealer authorized on platform.'
        : 'Shop application flagged / rejected with notification.',
      status === 'VERIFIED' ? 'success' : 'warning'
    );
  };

  const toggleFarmerStatus = (farmerId: string) => {
    showToast(`Farmer status updated.`, 'info');
  };

  const toggleShopStatus = (shopId: string) => {
    setShops((prev) =>
      prev.map((s) =>
        s.id === shopId ? { ...s, status: s.status === 'Active' ? 'Inactive' : 'Active' } : s
      )
    );
    showToast('Shop operational status toggled.', 'info');
  };

  const addCategory = (name: string) => {
    if (!categories.includes(name)) {
      setCategories((prev) => [...prev, name]);
      showToast(`Category "${name}" added!`, 'success');
    }
  };

  const deleteCategory = (name: string) => {
    setCategories((prev) => prev.filter((c) => c !== name));
    showToast(`Category "${name}" removed.`, 'info');
  };

  const uploadDataset = (data: Omit<Dataset, 'id' | 'lastUpdated'>) => {
    const newDs: Dataset = {
      ...data,
      id: `ds-${Date.now()}`,
      lastUpdated: 'Just now'
    };
    setDatasets((prev) => [newDs, ...prev]);
    showToast(`Dataset "${data.name}" ingested into ML pipeline storage.`, 'success');
  };

  const retrainModel = (datasetId: string) => {
    const ds = datasets.find((d) => d.id === datasetId);
    showToast(
      `Triggered ML retrain pipeline with ${ds?.recordsCount.toLocaleString() || 'active'} records. Accuracy updated to 94.8%!`,
      'success'
    );
  };

  const resetAllData = () => {
    localStorage.removeItem('agri_crops');
    localStorage.removeItem('agri_products');
    localStorage.removeItem('agri_orders');
    localStorage.removeItem('agri_requirements');
    localStorage.removeItem('agri_enquiries');
    localStorage.removeItem('agri_forecasts');
    localStorage.removeItem('agri_recommendations');
    localStorage.removeItem('agri_datasets');
    localStorage.removeItem('agri_categories');
    localStorage.removeItem('agri_shops');
    setCrops(INITIAL_CROPS);
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setRequirements(INITIAL_REQUIREMENTS);
    setEnquiries(INITIAL_ENQUIRIES);
    setForecasts(INITIAL_FORECASTS);
    setRecommendations(INITIAL_AI_RECOMMENDATIONS);
    setDatasets(INITIAL_DATASETS);
    showToast('Demo data reset to default seed records.', 'info');
  };

  return (
    <DataContext.Provider
      value={{
        crops,
        products,
        orders,
        requirements,
        enquiries,
        forecasts,
        recommendations,
        datasets,
        shops,
        categories,
        addCrop,
        updateCrop,
        deleteCrop,
        addProduct,
        updateProduct,
        deleteProduct,
        updateStock,
        restockProduct,
        placeOrder,
        updateOrderStatus,
        submitRequirement,
        submitEnquiry,
        respondToEnquiry,
        convertEnquiryToOrder,
        verifyShop,
        addCategory,
        deleteCategory,
        uploadDataset,
        retrainModel,
        toggleFarmerStatus,
        toggleShopStatus,
        resetAllData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
