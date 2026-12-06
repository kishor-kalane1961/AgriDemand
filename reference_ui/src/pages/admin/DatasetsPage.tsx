import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Dataset } from '../../types';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  Database,
  Upload,
  RefreshCw,
  Trash2,
  BrainCircuit,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  Sparkles
} from 'lucide-react';

export const DatasetsPage: React.FC = () => {
  const { datasets, uploadDataset, retrainModel } = useData();

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedDataset, setSelectedDataset] = useState<Dataset | null>(null);

  const [datasetForm, setDatasetForm] = useState({
    name: '',
    type: 'Farmer Crop Registrations' as Dataset['type'],
    recordsCount: 25000,
    version: 'v2.5-kharif-geo',
    accuracyMetric: '94.5% validation precision'
  });

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    uploadDataset({
      name: datasetForm.name,
      type: datasetForm.type,
      recordsCount: Number(datasetForm.recordsCount),
      status: 'Active',
      version: datasetForm.version,
      accuracyMetric: datasetForm.accuracyMetric
    });
    setIsUploadOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-sky-600" />
            <h1 className="text-2xl font-bold text-slate-900">ML Pipeline Dataset Management</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Orchestrate historical counter sales, farmer sowing declarations, and weather grids feeding the demand algorithms.
          </p>
        </div>

        <button
          onClick={() => {
            setDatasetForm({
              name: 'Kharif 2026 Maharashtra Seed Indent Stream',
              type: 'Farmer Crop Registrations',
              recordsCount: 32400,
              version: 'v2.5-seed-indent',
              accuracyMetric: '93.8% precision'
            });
            setIsUploadOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow transition-all"
        >
          <Upload className="w-4 h-4" />
          <span>Ingest New Dataset</span>
        </button>
      </div>

      {/* Datasets Table Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-700">
                <th className="py-3 px-4 font-semibold">Dataset Name</th>
                <th className="py-3 px-4 font-semibold">Data Science Category</th>
                <th className="py-3 px-4 font-semibold">Records Count</th>
                <th className="py-3 px-4 font-semibold">Pipeline Version</th>
                <th className="py-3 px-4 font-semibold">Last Updated</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">ML Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {datasets.map((ds) => (
                <tr key={ds.id} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <FileSpreadsheet className="w-4 h-4 text-sky-600 shrink-0" />
                      <div>
                        <div className="font-bold text-slate-900">{ds.name}</div>
                        <div className="text-[11px] text-slate-400">{ds.accuracyMetric}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 font-medium">{ds.type}</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                    {ds.recordsCount.toLocaleString()} rows
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-600">{ds.version}</td>
                  <td className="py-3.5 px-4 text-slate-500">{ds.lastUpdated}</td>
                  <td className="py-3.5 px-4">
                    <Badge variant={ds.status === 'Active' ? 'success' : 'info'} size="sm">
                      {ds.status}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setSelectedDataset(ds)}
                        className="px-2.5 py-1 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium transition-colors"
                      >
                        View Schema
                      </button>

                      <button
                        onClick={() => retrainModel(ds.id)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-purple-50 text-purple-800 border border-purple-200 hover:bg-purple-100 font-bold transition-colors"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-purple-600" />
                        <span>Retrain Model</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ingest Dataset Modal */}
      <Modal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        title="Ingest Machine Learning Dataset"
        subtitle="Connect structured crop telemetry or retail historical logs into the feature store."
      >
        <form onSubmit={handleUploadSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-medium text-slate-700 mb-1">Dataset Name *</label>
            <input
              type="text"
              required
              value={datasetForm.name}
              onChange={(e) => setDatasetForm({ ...datasetForm, name: e.target.value })}
              placeholder="e.g. Maharashtra Seed Sowing Indents 2026"
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Telemetry Domain</label>
              <select
                value={datasetForm.type}
                onChange={(e) => setDatasetForm({ ...datasetForm, type: e.target.value as any })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 bg-white"
              >
                <option value="Farmer Crop Registrations">Farmer Crop Registrations</option>
                <option value="Historical Shop Sales">Historical Shop Sales</option>
                <option value="Agri Search Logs">Agri Search Logs</option>
                <option value="Agro-Climatic Data">Agro-Climatic Data</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Row Records Count</label>
              <input
                type="number"
                required
                value={datasetForm.recordsCount}
                onChange={(e) => setDatasetForm({ ...datasetForm, recordsCount: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-slate-700 mb-1">Pipeline Version Tag</label>
              <input
                type="text"
                required
                value={datasetForm.version}
                onChange={(e) => setDatasetForm({ ...datasetForm, version: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500 font-mono"
              />
            </div>

            <div>
              <label className="block font-medium text-slate-700 mb-1">Accuracy / Fit Metric</label>
              <input
                type="text"
                value={datasetForm.accuracyMetric}
                onChange={(e) => setDatasetForm({ ...datasetForm, accuracyMetric: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsUploadOpen(false)}
              className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl font-bold shadow-sm"
            >
              Upload & Ingest
            </button>
          </div>
        </form>
      </Modal>

      {/* View Schema Modal */}
      <Modal
        isOpen={selectedDataset !== null}
        onClose={() => setSelectedDataset(null)}
        title="Dataset Metadata & Schema"
        subtitle={selectedDataset?.name}
      >
        {selectedDataset && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
              <div>
                <span className="text-slate-400">Records:</span>
                <div className="font-bold text-slate-900 font-mono">{selectedDataset.recordsCount.toLocaleString()} rows</div>
              </div>
              <div>
                <span className="text-slate-400">Version:</span>
                <div className="font-bold text-slate-900 font-mono">{selectedDataset.version}</div>
              </div>
              <div>
                <span className="text-slate-400">Domain:</span>
                <div className="font-bold text-slate-900">{selectedDataset.type}</div>
              </div>
              <div>
                <span className="text-slate-400">Accuracy:</span>
                <div className="font-bold text-emerald-700">{selectedDataset.accuracyMetric}</div>
              </div>
            </div>

            <div className="p-3 bg-slate-900 text-slate-200 rounded-xl font-mono text-[11px] overflow-x-auto space-y-1">
              <div className="text-emerald-400"># Spring Boot / Python ML Pipeline Ingestion Schema</div>
              <div>farmer_id: VARCHAR(64) [FK]</div>
              <div>crop_code: VARCHAR(16) [Soybean, Cotton, Wheat]</div>
              <div>acreage_declared: FLOAT(4,2)</div>
              <div>soil_moisture_index: FLOAT(3,2) [IMD Telemetry]</div>
              <div>forward_input_demand_bags: INTEGER</div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedDataset(null)}
                className="px-5 py-2 bg-slate-800 text-white rounded-xl font-bold"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
