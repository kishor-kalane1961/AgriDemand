import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  ArrowLeft,
  Store,
  MapPin,
  ShieldCheck,
  Star,
  Sprout,
  CheckCircle2,
  Phone,
  Truck,
  MessageSquare,
  ShoppingCart
} from 'lucide-react';

export const ProductDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { products, submitEnquiry, placeOrder } = useData();
  const { user } = useAuth();

  const product = products.find((p) => p.id === id) || products[0];

  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [isOrderOpen, setIsOrderOpen] = useState(false);
  const [qty, setQty] = useState(2);
  const [enquiryMsg, setEnquiryMsg] = useState('Please confirm batch manufacturing date and delivery availability.');
  const [deliveryType, setDeliveryType] = useState<'Shop Pickup' | 'Direct Farm Delivery'>('Shop Pickup');
  const [paymentMethod, setPaymentMethod] = useState<'Cash on Delivery' | 'UPI / Online' | 'Kisan Credit Card'>('UPI / Online');

  const handleSendEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    submitEnquiry({
      farmerId: user?.id || 'usr-farmer-1',
      farmerName: user?.name || 'Ramesh Patel',
      farmerPhone: user?.phone || '+91 98220 45678',
      shopId: product.shopId,
      productId: product.id,
      productName: product.name,
      quantity: qty,
      unit: product.unit,
      message: enquiryMsg
    });
    setIsEnquiryOpen(false);
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const newOrder = placeOrder({
      shopId: product.shopId,
      shopName: product.shopName,
      farmerId: user?.id || 'usr-farmer-1',
      farmerName: user?.name || 'Ramesh Patel',
      farmerPhone: user?.phone || '+91 98220 45678',
      items: [
        {
          productId: product.id,
          productName: product.name,
          quantity: qty,
          unit: product.unit,
          unitPrice: product.price,
          totalPrice: product.price * qty
        }
      ],
      totalAmount: product.price * qty,
      deliveryType,
      deliveryAddress: user?.location || 'Baramati, Pune',
      paymentMethod
    });
    setIsOrderOpen(false);
    navigate(`/farmer/orders/${newOrder.id}`);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Back Button */}
      <button
        onClick={() => navigate('/farmer/products')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Products</span>
      </button>

      {/* Main Details Card */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 p-6 sm:p-10">
          {/* Left Column: Image */}
          <div className="md:col-span-5 space-y-4">
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 aspect-square bg-slate-100">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3">
                <Badge
                  variant={
                    product.status === 'In Stock' ? 'success' :
                    product.status === 'Low Stock' ? 'warning' : 'danger'
                  }
                  size="md"
                >
                  {product.status} ({product.availableQuantity} {product.unit})
                </Badge>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500 justify-center">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Certified Agricultural Grade • APMC Audited</span>
            </div>
          </div>

          {/* Right Column: Details & Ordering */}
          <div className="md:col-span-7 space-y-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{product.category}</span>
                <div className="flex items-center gap-1 text-xs font-bold text-amber-600">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>{product.rating} Rating</span>
                </div>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">{product.name}</h1>
              {product.manufacturer && (
                <p className="text-xs text-slate-500 mt-0.5">Manufactured by: <strong>{product.manufacturer}</strong></p>
              )}
            </div>

            {/* Pricing Card */}
            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 flex items-baseline justify-between">
              <div>
                <span className="text-xs text-emerald-800 font-semibold block">Retail MRP</span>
                <span className="text-3xl font-extrabold text-emerald-800 font-mono">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                <span className="text-xs text-slate-600"> / {product.unit} (All Taxes Included)</span>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-white text-emerald-800 border border-emerald-300">
                GST Concession Applied
              </span>
            </div>

            {/* Description */}
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1">Product Specifications</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{product.description}</p>
            </div>

            {/* Crop Compatibility */}
            {product.suitableCrops && product.suitableCrops.length > 0 && (
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs space-y-1.5">
                <div className="flex items-center gap-1.5 font-bold text-emerald-800">
                  <Sprout className="w-4 h-4 text-emerald-600" />
                  <span>Agronomic Compatibility</span>
                </div>
                <p className="text-slate-600">
                  Specially formulated for: <strong>{product.suitableCrops.join(', ')}</strong>.
                  Matches your registered farm crops in Baramati district.
                </p>
              </div>
            )}

            {/* Shop Dealer Information */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-slate-900">
                  <Store className="w-4 h-4 text-slate-500" />
                  <span>{product.shopName}</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded font-bold">
                  Verified Dealer
                </span>
              </div>
              <p className="text-slate-500 text-[11px]">
                APMC Mandi Market Yard, Baramati • Dealer License: MH/PUN/AGR/2021/8849
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => setIsOrderOpen(true)}
                disabled={product.availableQuantity <= 0}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold text-xs shadow-md transition-all"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Place Order Now</span>
              </button>

              <button
                onClick={() => setIsEnquiryOpen(true)}
                className="inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-bold text-xs transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Send Enquiry</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Direct Order Modal */}
      <Modal
        isOpen={isOrderOpen}
        onClose={() => setIsOrderOpen(false)}
        title="Confirm Purchase Order"
        subtitle={`Procuring from ${product.shopName}`}
      >
        <form onSubmit={handlePlaceOrder} className="space-y-4 text-xs">
          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex justify-between items-center">
            <div>
              <div className="font-bold text-slate-900">{product.name}</div>
              <div className="text-slate-600">Rate: ₹{product.price} / {product.unit}</div>
            </div>
            <div className="text-right font-mono font-bold text-emerald-700">
              Stock: {product.availableQuantity}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Quantity ({product.unit})</label>
              <input
                type="number"
                min="1"
                max={product.availableQuantity}
                required
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Fulfillment Mode</label>
              <select
                value={deliveryType}
                onChange={(e) => setDeliveryType(e.target.value as any)}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-white"
              >
                <option value="Shop Pickup">Pickup at Shop Counter (Free)</option>
                <option value="Direct Farm Delivery">Direct Farm Delivery (+₹150)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Payment Method</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as any)}
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-white"
            >
              <option value="UPI / Online">UPI / Instant Online Payment</option>
              <option value="Cash on Delivery">Cash on Delivery / Pickup</option>
              <option value="Kisan Credit Card">Kisan Credit Card (KCC)</option>
            </select>
          </div>

          <div className="p-3 bg-slate-100 rounded-xl flex justify-between items-center text-sm font-bold text-slate-900">
            <span>Total Payable:</span>
            <span className="font-mono text-emerald-700 text-base">
              ₹{(product.price * qty).toLocaleString('en-IN')}
            </span>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsOrderOpen(false)}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-sm"
            >
              Place Order
            </button>
          </div>
        </form>
      </Modal>

      {/* Send Enquiry Modal */}
      <Modal
        isOpen={isEnquiryOpen}
        onClose={() => setIsEnquiryOpen(false)}
        title="Send Question / Enquiry"
        subtitle={`Inquiry to ${product.shopName}`}
      >
        <form onSubmit={handleSendEnquiry} className="space-y-4 text-xs">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Quantity in mind ({product.unit})</label>
            <input
              type="number"
              min="1"
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Your Question or Requirement</label>
            <textarea
              rows={4}
              required
              value={enquiryMsg}
              onChange={(e) => setEnquiryMsg(e.target.value)}
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsEnquiryOpen(false)}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold shadow-sm"
            >
              Submit Enquiry
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
