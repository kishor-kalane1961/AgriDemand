import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { User, MapPin, Phone, Mail, Sprout, Edit3, Save, Check } from 'lucide-react';
import { Badge } from '../../components/common/Badge';

export const FarmerProfilePage: React.FC = () => {
  const { user, updateFarmerProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.name || 'Ramesh Patel',
    phone: user?.phone || '+91 98220 45678',
    location: user?.location || 'Baramati, Pune District, Maharashtra',
    farmSizeAcres: user?.farmerProfile?.farmSizeAcres || 12.5,
    soilType: user?.farmerProfile?.soilType || 'Black Soil (Regur)',
    village: user?.farmerProfile?.village || 'Malegaon Budruk',
    district: user?.farmerProfile?.district || 'Pune',
    state: user?.farmerProfile?.state || 'Maharashtra',
    irrigationType: user?.farmerProfile?.irrigationType || 'Drip Irrigation',
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateFarmerProfile({
      name: formData.name,
      phone: formData.phone,
      location: formData.location,
      farmSizeAcres: Number(formData.farmSizeAcres),
      soilType: formData.soilType as any,
      village: formData.village,
      district: formData.district,
      state: formData.state,
      irrigationType: formData.irrigationType as any
    });
    setIsEditing(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-2xl shadow-sm">
            {user?.name ? user.name.slice(0, 2).toUpperCase() : 'RP'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{user?.name || 'Ramesh Patel'}</h1>
              <Badge variant="success" size="sm">Verified Farmer</Badge>
            </div>
            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>{user?.farmerProfile?.village || 'Malegaon Budruk'}, {user?.farmerProfile?.district || 'Pune'}, {user?.farmerProfile?.state || 'Maharashtra'}</span>
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsEditing(!isEditing)}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            isEditing
              ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow'
          }`}
        >
          {isEditing ? <span>Cancel Edit</span> : <><Edit3 className="w-4 h-4" /><span>Edit Profile</span></>}
        </button>
      </div>

      {/* Main Profile Form / View */}
      <form onSubmit={handleSave} className="space-y-6 text-xs">
        {/* Section 1: Personal Information */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <User className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Personal Information</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 disabled:bg-slate-50 disabled:text-slate-600"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Mobile Number</label>
              <input
                type="tel"
                disabled={!isEditing}
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 disabled:bg-slate-50 disabled:text-slate-600"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                disabled
                value={user?.email || 'farmer@agridemand.ai'}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl bg-slate-100 text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Residential Address</label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 disabled:bg-slate-50 disabled:text-slate-600"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Farm & Agro-Ecological Information */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Sprout className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Farm & Soil Profile</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Total Farm Landholding (Acres)</label>
              <input
                type="number"
                step="0.5"
                disabled={!isEditing}
                value={formData.farmSizeAcres}
                onChange={(e) => setFormData({ ...formData, farmSizeAcres: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 disabled:bg-slate-50 disabled:text-slate-600"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Primary Soil Type</label>
              <select
                disabled={!isEditing}
                value={formData.soilType}
                onChange={(e) => setFormData({ ...formData, soilType: e.target.value as any })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 disabled:bg-slate-50 disabled:text-slate-600 bg-white"
              >
                <option value="Black Soil (Regur)">Black Soil (Regur)</option>
                <option value="Alluvial Soil">Alluvial Soil</option>
                <option value="Red & Yellow Soil">Red & Yellow Soil</option>
                <option value="Laterite">Laterite</option>
                <option value="Clayey Loam">Clayey Loam</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Irrigation Setup</label>
              <select
                disabled={!isEditing}
                value={formData.irrigationType}
                onChange={(e) => setFormData({ ...formData, irrigationType: e.target.value as any })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 disabled:bg-slate-50 disabled:text-slate-600 bg-white"
              >
                <option value="Drip Irrigation">Drip Irrigation</option>
                <option value="Canal">Canal</option>
                <option value="Borewell">Borewell</option>
                <option value="Rainfed">Rainfed</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Village</label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.village}
                onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 disabled:bg-slate-50 disabled:text-slate-600"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">District</label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.district}
                onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 disabled:bg-slate-50 disabled:text-slate-600"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">State</label>
              <input
                type="text"
                disabled={!isEditing}
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 disabled:bg-slate-50 disabled:text-slate-600"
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
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all"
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
