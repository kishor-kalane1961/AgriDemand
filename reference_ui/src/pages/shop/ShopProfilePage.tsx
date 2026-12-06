import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Store, ShieldCheck, MapPin, Phone, Mail, FileText, Edit3, Save } from 'lucide-react';
import { Badge } from '../../components/common/Badge';

export const ShopProfilePage: React.FC = () => {
  const { user, updateShopProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    shopName: user?.shopProfile?.shopName || 'Kisan Krishi Seva Kendra',
    ownerName: user?.shopProfile?.ownerName || 'Kishan Rao',
    phone: user?.phone || '+91 94230 11223',
    licenseNumber: user?.shopProfile?.licenseNumber || 'MH/PUN/AGR/2021/8849',
    gstNumber: user?.shopProfile?.gstNumber || '27AABCK1234F1Z8',
    shopAddress: user?.shopProfile?.shopAddress || 'Shop No. 14-16, APMC Mandi, Market Yard',
    city: user?.shopProfile?.city || 'Baramati',
    district: user?.shopProfile?.district || 'Pune',
    state: user?.shopProfile?.state || 'Maharashtra',
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateShopProfile({
      shopName: formData.shopName,
      ownerName: formData.ownerName,
      licenseNumber: formData.licenseNumber,
      gstNumber: formData.gstNumber,
      shopAddress: formData.shopAddress,
      city: formData.city,
      district: formData.district,
      state: formData.state,
      phone: formData.phone
    });
    setIsEditing(false);
  };

  const isPending = user?.shopProfile?.verificationStatus === 'PENDING';

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-2xl shadow-sm">
            <Store className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{formData.shopName}</h1>
              <Badge variant={isPending ? 'warning' : 'success'} size="sm">
                {user?.shopProfile?.verificationStatus || 'VERIFIED DEALER'}
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>{formData.shopAddress}, {formData.city}, {formData.district}</span>
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsEditing(!isEditing)}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            isEditing
              ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              : 'bg-amber-600 hover:bg-amber-700 text-white shadow'
          }`}
        >
          {isEditing ? <span>Cancel Edit</span> : <><Edit3 className="w-4 h-4" /><span>Edit Profile</span></>}
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        {/* Enterprise & Dealer Identity */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <ShieldCheck className="w-4 h-4 text-amber-600" />
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Dealer Enterprise Details</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Official Shop Name</label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.shopName}
                onChange={(e) => setFormData({ ...formData, shopName: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 disabled:bg-slate-50 disabled:text-slate-600 font-semibold"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Proprietor / Managing Partner</label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.ownerName}
                onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 disabled:bg-slate-50 disabled:text-slate-600"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Agri Dealer License Number</label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.licenseNumber}
                onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 disabled:bg-slate-50 disabled:text-slate-600 font-mono font-bold"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">GSTIN Registration</label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.gstNumber}
                onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 disabled:bg-slate-50 disabled:text-slate-600 font-mono"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Business Mobile</label>
              <input
                type="tel"
                disabled={!isEditing}
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 disabled:bg-slate-50 disabled:text-slate-600"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Registered Email</label>
              <input
                type="email"
                disabled
                value={user?.email || 'shop@agridemand.ai'}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-100 text-slate-500 cursor-not-allowed"
              />
            </div>
          </div>
        </div>

        {/* Mandi & Location Information */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <MapPin className="w-4 h-4 text-amber-600" />
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Shop Address & Market Location</h2>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Shop Address / Mandi Stall</label>
            <input
              type="text"
              disabled={!isEditing}
              value={formData.shopAddress}
              onChange={(e) => setFormData({ ...formData, shopAddress: e.target.value })}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 disabled:bg-slate-50 disabled:text-slate-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-medium text-slate-700 mb-1">City / Taluka</label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 disabled:bg-slate-50 disabled:text-slate-600"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">District</label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.district}
                onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 disabled:bg-slate-50 disabled:text-slate-600"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">State</label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-amber-500 disabled:bg-slate-50 disabled:text-slate-600"
              />
            </div>
          </div>
        </div>

        {isEditing && (
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-md transition-all"
            >
              <Save className="w-4 h-4" />
              <span>Save Changes</span>
            </button>
          </div>
        )}
      </form>
    </div>
  );
};
