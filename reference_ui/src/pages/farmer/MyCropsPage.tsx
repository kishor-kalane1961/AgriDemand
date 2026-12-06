import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { Crop, CropSeason, CropStage } from '../../types';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';
import {
  Sprout,
  Plus,
  Calendar,
  Layers,
  Edit2,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Clock
} from 'lucide-react';

export const MyCropsPage: React.FC = () => {
  const { user } = useAuth();
  const { crops, addCrop, updateCrop, deleteCrop } = useData();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [selectedCrop, setSelectedCrop] = useState<Crop | null>(null);

  const [cropForm, setCropForm] = useState({
    cropName: 'Maize (Corn)',
    cropType: 'Kharif' as CropSeason,
    variety: 'Pioneer 3302 Hybrid',
    plantingDate: new Date().toISOString().split('T')[0],
    cropStage: 'Sowing' as CropStage,
    farmAreaAcres: 3.5,
    expectedHarvestDate: '2026-10-30',
    healthStatus: 'Good' as 'Excellent' | 'Good' | 'Attention Needed',
  });

  const handleOpenAdd = () => {
    setCropForm({
      cropName: '',
      cropType: 'Kharif',
      variety: '',
      plantingDate: new Date().toISOString().split('T')[0],
      cropStage: 'Sowing',
      farmAreaAcres: 4.0,
      expectedHarvestDate: '',
      healthStatus: 'Good',
    });
    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (crop: Crop) => {
    setSelectedCrop(crop);
    setCropForm({
      cropName: crop.cropName,
      cropType: crop.cropType,
      variety: crop.variety || '',
      plantingDate: crop.plantingDate,
      cropStage: crop.cropStage,
      farmAreaAcres: crop.farmAreaAcres,
      expectedHarvestDate: crop.expectedHarvestDate,
      healthStatus: crop.healthStatus || 'Good',
    });
    setIsEditModalOpen(true);
  };

  const handleSubmitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addCrop({
      farmerId: user?.id || 'usr-farmer-1',
      cropName: cropForm.cropName,
      cropType: cropForm.cropType,
      variety: cropForm.variety,
      plantingDate: cropForm.plantingDate,
      cropStage: cropForm.cropStage,
      farmAreaAcres: Number(cropForm.farmAreaAcres),
      expectedHarvestDate: cropForm.expectedHarvestDate || '2026-11-15',
      healthStatus: cropForm.healthStatus,
    });
    setIsAddModalOpen(false);
  };

  const handleSubmitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedCrop) {
      updateCrop(selectedCrop.id, {
        cropName: cropForm.cropName,
        cropType: cropForm.cropType,
        variety: cropForm.variety,
        plantingDate: cropForm.plantingDate,
        cropStage: cropForm.cropStage,
        farmAreaAcres: Number(cropForm.farmAreaAcres),
        expectedHarvestDate: cropForm.expectedHarvestDate,
        healthStatus: cropForm.healthStatus,
      });
      setIsEditModalOpen(false);
    }
  };

  const handleConfirmDelete = () => {
    if (deleteConfirmId) {
      deleteCrop(deleteConfirmId);
      setDeleteConfirmId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Farm Crops</h1>
          <p className="text-xs text-slate-500">
            Registered crops signal early input requirements to local agricultural supply chains.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Crop</span>
        </button>
      </div>

      {/* Crop Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {crops.map((crop) => (
          <div
            key={crop.id}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-emerald-500 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {crop.cropType} Season
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 mt-1">{crop.cropName}</h3>
                  <p className="text-xs text-slate-500">{crop.variety || 'Certified Hybrid Variety'}</p>
                </div>

                <Badge
                  variant={
                    crop.cropStage === 'Harvesting' ? 'success' :
                    crop.cropStage === 'Flowering' ? 'purple' :
                    crop.cropStage === 'Vegetative' ? 'info' : 'warning'
                  }
                  size="sm"
                >
                  {crop.cropStage}
                </Badge>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span className="text-slate-400">Land Area:</span>
                  <span className="font-bold text-slate-900">{crop.farmAreaAcres} Acres</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Sowing Date:</span>
                  <span className="font-medium text-slate-700">{crop.plantingDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Expected Harvest:</span>
                  <span className="font-medium text-emerald-700">{crop.expectedHarvestDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Crop Health:</span>
                  <span className="font-semibold text-emerald-600">{crop.healthStatus || 'Good Condition'}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">ID: {crop.id}</span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleOpenEdit(crop)}
                  className="p-1.5 rounded-lg text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
                  title="Edit Crop details"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeleteConfirmId(crop.id)}
                  className="p-1.5 rounded-lg text-slate-600 hover:text-rose-700 hover:bg-rose-50 transition-colors"
                  title="Remove Crop record"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Crop Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Register Farm Crop"
        subtitle="Provide sowing details to enable early demand matching for fertilizers and crop protection."
      >
        <form onSubmit={handleSubmitAdd} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Crop Name *</label>
              <input
                type="text"
                required
                value={cropForm.cropName}
                onChange={(e) => setCropForm({ ...cropForm, cropName: e.target.value })}
                placeholder="e.g. Soybean, Cotton, Wheat, Rice"
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Season *</label>
              <select
                value={cropForm.cropType}
                onChange={(e) => setCropForm({ ...cropForm, cropType: e.target.value as any })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-white"
              >
                <option value="Kharif">Kharif (Monsoon)</option>
                <option value="Rabi">Rabi (Winter)</option>
                <option value="Zaid">Zaid (Summer)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Seed Variety / Hybrid Brand</label>
            <input
              type="text"
              value={cropForm.variety}
              onChange={(e) => setCropForm({ ...cropForm, variety: e.target.value })}
              placeholder="e.g. JS-335, Bollgard II, GW-322"
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Farm Area (Acres) *</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                required
                value={cropForm.farmAreaAcres}
                onChange={(e) => setCropForm({ ...cropForm, farmAreaAcres: Number(e.target.value) })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Planting Date *</label>
              <input
                type="date"
                required
                value={cropForm.plantingDate}
                onChange={(e) => setCropForm({ ...cropForm, plantingDate: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Current Crop Stage *</label>
              <select
                value={cropForm.cropStage}
                onChange={(e) => setCropForm({ ...cropForm, cropStage: e.target.value as any })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-white"
              >
                <option value="Sowing">Sowing</option>
                <option value="Germination">Germination</option>
                <option value="Vegetative">Vegetative</option>
                <option value="Flowering">Flowering</option>
                <option value="Maturity">Maturity</option>
                <option value="Harvesting">Harvesting</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">Expected Harvest Date *</label>
            <input
              type="date"
              required
              value={cropForm.expectedHarvestDate}
              onChange={(e) => setCropForm({ ...cropForm, expectedHarvestDate: e.target.value })}
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-sm"
            >
              Register Crop
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Crop Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={`Edit Crop: ${selectedCrop?.cropName}`}
      >
        <form onSubmit={handleSubmitEdit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Crop Name</label>
              <input
                type="text"
                required
                value={cropForm.cropName}
                onChange={(e) => setCropForm({ ...cropForm, cropName: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Crop Stage</label>
              <select
                value={cropForm.cropStage}
                onChange={(e) => setCropForm({ ...cropForm, cropStage: e.target.value as any })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-white"
              >
                <option value="Sowing">Sowing</option>
                <option value="Germination">Germination</option>
                <option value="Vegetative">Vegetative</option>
                <option value="Flowering">Flowering</option>
                <option value="Maturity">Maturity</option>
                <option value="Harvesting">Harvesting</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Farm Area (Acres)</label>
              <input
                type="number"
                step="0.5"
                required
                value={cropForm.farmAreaAcres}
                onChange={(e) => setCropForm({ ...cropForm, farmAreaAcres: Number(e.target.value) })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Expected Harvest Date</label>
              <input
                type="date"
                required
                value={cropForm.expectedHarvestDate}
                onChange={(e) => setCropForm({ ...cropForm, expectedHarvestDate: e.target.value })}
                className="w-full px-3.5 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-sm"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteConfirmId !== null}
        onClose={() => setDeleteConfirmId(null)}
        title="Confirm Crop Removal"
        maxWidth="sm"
      >
        <div className="space-y-4 text-xs">
          <div className="flex items-center gap-3 p-3 bg-rose-50 rounded-xl text-rose-800">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            <p>
              Are you sure you want to delete this crop record? Any associated demand alerts will be adjusted.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setDeleteConfirmId(null)}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold shadow-sm"
            >
              Delete Record
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
