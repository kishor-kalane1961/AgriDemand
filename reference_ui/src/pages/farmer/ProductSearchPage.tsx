import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { Product, ProductCategory } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  Search,
  Filter,
  ShoppingBag,
  Store,
  MapPin,
  Star,
  CheckCircle2,
  MessageSquare,
  Package,
  Plus,
  ArrowRight
} from 'lucide-react';

export const ProductSearchPage: React.FC = () => {
  const { products, categories, submitEnquiry, placeOrder } = useData();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedAvailability, setSelectedAvailability] = useState<string>('All');
  const [maxPrice, setMaxPrice] = useState<number>(10000);

  // Enquiry modal state
  const [enquiryProduct, setEnquiryProduct] = useState<Product | null>(null);
  const [enquiryMessage, setEnquiryMessage] = useState('');
  const [enquiryQty, setEnquiryQty] = useState(5);

  // Direct Order modal state
  const [orderProduct, setOrderProduct] = useState<Product | null>(null);
  const [orderQty, setOrderQty] = useState(2);
  const [deliveryType, setDeliveryType] = useState<'Shop Pickup' | 'Direct Farm Delivery'>('Shop Pickup');
  const [deliveryAddress, setDeliveryAddress] = useState(
    user?.location || 'Malegaon Budruk Farm Plot 12, Baramati, Pune - 413115'
  );
  const [paymentMethod, setPaymentMethod] = useState<'Cash on Delivery' | 'UPI / Online' | 'Kisan Credit Card'>('UPI / Online');

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchQuery =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.manufacturer?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.shopName.toLowerCase().includes(searchQuery.toLowerCase());

      const matchCategory = selectedCategory === 'All' || p.category === selectedCategory;
      const matchAvail =
        selectedAvailability === 'All' ||
        (selectedAvailability === 'In Stock' && p.status === 'In Stock') ||
        (selectedAvailability === 'Low Stock' && p.status === 'Low Stock');
      const matchPrice = p.price <= maxPrice;

      return matchQuery && matchCategory && matchAvail && matchPrice;
    });
  }, [products, searchQuery, selectedCategory, selectedAvailability, maxPrice]);

  const handleOpenEnquiry = (prod: Product) => {
    setEnquiryProduct(prod);
    setEnquiryQty(1);
    setEnquiryMessage(`Hello, is fresh lot of ${prod.name} available for collection this week?`);
  };

  const handleSubmitEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enquiryProduct) return;

    submitEnquiry({
      farmerId: user?.id || 'usr-farmer-1',
      farmerName: user?.name || 'Ramesh Patel',
      farmerPhone: user?.phone || '+91 98220 45678',
      shopId: enquiryProduct.shopId,
      productId: enquiryProduct.id,
      productName: enquiryProduct.name,
      quantity: enquiryQty,
      unit: enquiryProduct.unit,
      message: enquiryMessage
    });

    setEnquiryProduct(null);
  };

  const handleOpenOrder = (prod: Product) => {
    setOrderProduct(prod);
    setOrderQty(1);
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderProduct) return;

    const newOrder = placeOrder({
      shopId: orderProduct.shopId,
      shopName: orderProduct.shopName,
      farmerId: user?.id || 'usr-farmer-1',
      farmerName: user?.name || 'Ramesh Patel',
      farmerPhone: user?.phone || '+91 98220 45678',
      items: [
        {
          productId: orderProduct.id,
          productName: orderProduct.name,
          quantity: orderQty,
          unit: orderProduct.unit,
          unitPrice: orderProduct.price,
          totalPrice: orderProduct.price * orderQty
        }
      ],
      totalAmount: orderProduct.price * orderQty,
      deliveryType,
      deliveryAddress,
      paymentMethod
    });

    setOrderProduct(null);
    navigate(`/farmer/orders/${newOrder.id}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Agri Input Marketplace</h1>
        <p className="text-xs text-slate-500">
          Direct access to certified seeds, government subsidized fertilizers, and licensed crop protection inputs.
        </p>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-5 h-5" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search seeds, fertilizers, pesticides, sprayers, brands (e.g. Mahabeej, IFFCO, Bayer)..."
            className="w-full pl-11 pr-4 py-3 text-xs sm:text-sm border border-slate-300 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50/50"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <button
            onClick={() => setSelectedCategory('All')}
            className={`px-3.5 py-1.5 rounded-xl font-medium shrink-0 transition-all ${
              selectedCategory === 'All'
                ? 'bg-emerald-600 text-white shadow-sm font-semibold'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Products ({products.length})
          </button>

          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl font-medium shrink-0 transition-all ${
                selectedCategory === cat
                  ? 'bg-emerald-600 text-white shadow-sm font-semibold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Quick Filter Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">Availability:</span>
              <select
                value={selectedAvailability}
                onChange={(e) => setSelectedAvailability(e.target.value)}
                className="px-2.5 py-1 border border-slate-200 rounded-lg bg-white text-xs"
              >
                <option value="All">All Statuses</option>
                <option value="In Stock">In Stock Only</option>
                <option value="Low Stock">Low Stock</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-400">Max Price:</span>
              <span className="font-semibold text-slate-900 font-mono">₹{maxPrice}</span>
              <input
                type="range"
                min="300"
                max="10000"
                step="200"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-24 accent-emerald-600"
              />
            </div>
          </div>

          <div className="text-slate-500">
            Showing <strong>{filteredProducts.length}</strong> agricultural inputs
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((prod) => (
          <div
            key={prod.id}
            className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-lg hover:border-emerald-500 transition-all flex flex-col justify-between"
          >
            <div>
              {/* Product Image & Top Tag */}
              <div className="relative h-48 bg-slate-100 overflow-hidden">
                <img
                  src={prod.image}
                  alt={prod.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 left-3">
                  <span className="text-[10px] font-bold px-2 py-1 rounded-md bg-slate-900/80 text-white backdrop-blur-md">
                    {prod.category}
                  </span>
                </div>
                <div className="absolute top-3 right-3">
                  <Badge
                    variant={
                      prod.status === 'In Stock' ? 'success' :
                      prod.status === 'Low Stock' ? 'warning' : 'danger'
                    }
                    size="sm"
                  >
                    {prod.status} ({prod.availableQuantity})
                  </Badge>
                </div>
              </div>

              {/* Body */}
              <div className="p-5 space-y-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 line-clamp-1">{prod.name}</h3>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-1">{prod.description}</p>
                </div>

                <div className="flex items-baseline justify-between pt-1">
                  <div>
                    <span className="text-xl font-extrabold text-slate-900 font-mono">
                      ₹{prod.price.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs text-slate-500"> / {prod.unit}</span>
                  </div>

                  <div className="flex items-center gap-1 text-xs text-amber-600 font-semibold">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{prod.rating}</span>
                  </div>
                </div>

                {/* Shop info & suitable crops */}
                <div className="pt-3 border-t border-slate-100 text-xs space-y-1 text-slate-600">
                  <div className="flex items-center gap-1.5 truncate">
                    <Store className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate font-medium text-slate-800">{prod.shopName}</span>
                  </div>
                  {prod.suitableCrops && prod.suitableCrops.length > 0 && (
                    <div className="text-[11px] text-emerald-700">
                      Ideal for: {prod.suitableCrops.join(', ')}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Actions Bar: View Details, Enquire, Order Now */}
            <div className="p-4 bg-slate-50/70 border-t border-slate-100 grid grid-cols-3 gap-2 text-xs">
              <Link
                to={`/farmer/products/${prod.id}`}
                className="py-2 text-center rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold transition-colors"
              >
                Details
              </Link>

              <button
                onClick={() => handleOpenEnquiry(prod)}
                className="py-2 text-center rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-semibold transition-colors"
              >
                Enquire
              </button>

              <button
                onClick={() => handleOpenOrder(prod)}
                disabled={prod.availableQuantity <= 0}
                className="py-2 text-center rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold shadow-sm transition-colors"
              >
                Order Now
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Enquiry Modal */}
      <Modal
        isOpen={enquiryProduct !== null}
        onClose={() => setEnquiryProduct(null)}
        title={`Send Enquiry to ${enquiryProduct?.shopName}`}
        subtitle={`Inquiry regarding ${enquiryProduct?.name}`}
      >
        {enquiryProduct && (
          <form onSubmit={handleSubmitEnquiry} className="space-y-4 text-xs">
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
              <img src={enquiryProduct.image} alt={enquiryProduct.name} className="w-12 h-12 rounded-lg object-cover" />
              <div>
                <div className="font-bold text-slate-900">{enquiryProduct.name}</div>
                <div className="text-emerald-700 font-mono font-bold">₹{enquiryProduct.price} / {enquiryProduct.unit}</div>
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Required Quantity ({enquiryProduct.unit})</label>
              <input
                type="number"
                min="1"
                required
                value={enquiryQty}
                onChange={(e) => setEnquiryQty(Number(e.target.value))}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Your Message / Specific Questions</label>
              <textarea
                rows={3}
                required
                value={enquiryMessage}
                onChange={(e) => setEnquiryMessage(e.target.value)}
                placeholder="Ask about batch manufacture date, delivery to village, or quantity discount..."
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEnquiryProduct(null)}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold shadow-sm"
              >
                Send Enquiry
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Place Order Modal */}
      <Modal
        isOpen={orderProduct !== null}
        onClose={() => setOrderProduct(null)}
        title="Direct Input Booking / Order"
        subtitle={`Order from ${orderProduct?.shopName}`}
      >
        {orderProduct && (
          <form onSubmit={handleConfirmOrder} className="space-y-4 text-xs">
            <div className="p-3 bg-emerald-50/60 rounded-xl border border-emerald-200 flex justify-between items-center">
              <div>
                <div className="font-bold text-slate-900 text-sm">{orderProduct.name}</div>
                <div className="text-slate-500">Unit Price: ₹{orderProduct.price} / {orderProduct.unit}</div>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase">Available Stock</span>
                <div className="font-mono font-bold text-emerald-700">{orderProduct.availableQuantity} {orderProduct.unit}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Order Quantity</label>
                <input
                  type="number"
                  min="1"
                  max={orderProduct.availableQuantity}
                  required
                  value={orderQty}
                  onChange={(e) => setOrderQty(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-700 mb-1">Delivery Method</label>
                <select
                  value={deliveryType}
                  onChange={(e) => setDeliveryType(e.target.value as any)}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-white"
                >
                  <option value="Shop Pickup">Counter Pickup at Mandi Shop</option>
                  <option value="Direct Farm Delivery">Direct Farm Delivery (+₹150)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Delivery / Pickup Address</label>
              <input
                type="text"
                required
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Payment Method</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as any)}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-white"
              >
                <option value="UPI / Online">UPI / Instant QR (Zero Surcharge)</option>
                <option value="Cash on Delivery">Cash on Delivery / Pickup</option>
                <option value="Kisan Credit Card">Kisan Credit Card (KCC Subsidized)</option>
              </select>
            </div>

            {/* Total Billing */}
            <div className="p-3 bg-slate-100 rounded-xl flex justify-between items-center text-sm font-bold text-slate-900">
              <span>Total Payable Amount:</span>
              <span className="font-mono text-emerald-700 text-base">
                ₹{(orderProduct.price * orderQty).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setOrderProduct(null)}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-md"
              >
                Confirm & Place Order
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
