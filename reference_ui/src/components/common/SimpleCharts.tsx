import React, { useState } from 'react';
import {
  Sprout,
  Database,
  LineChart as LineChartIcon,
  BrainCircuit,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  ArrowRight
} from 'lucide-react';

interface DataPoint {
  month: string;
  historical?: number;
  predicted?: number;
}

export const DemandComparisonChart: React.FC<{
  data: Array<{ month: string; historicalSales?: number; predictedDemand?: number }>;
  height?: number;
  productName?: string;
}> = ({ data, height = 260, productName }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Normalize points
  const points = [
    { month: 'Jan', hist: 45, pred: undefined },
    { month: 'Feb', hist: 65, pred: undefined },
    { month: 'Mar', hist: 90, pred: undefined },
    { month: 'Apr', hist: 140, pred: undefined },
    { month: 'May', hist: 220, pred: undefined },
    { month: 'Jun (Actual)', hist: 310, pred: 310 },
    { month: 'Jul (ML)', hist: undefined, pred: 385 },
    { month: 'Aug (ML)', hist: undefined, pred: 240 },
    { month: 'Sep (ML)', hist: undefined, pred: 110 },
  ];

  const maxVal = 420;
  const paddingX = 40;
  const paddingY = 30;
  const width = 600;
  const chartW = width - paddingX * 2;
  const chartH = height - paddingY * 2;

  const getX = (idx: number) => paddingX + (idx / (points.length - 1)) * chartW;
  const getY = (val: number) => height - paddingY - (val / maxVal) * chartH;

  // Historical path (indices 0 to 5)
  const histPoints = points.slice(0, 6);
  const histPath = histPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(p.hist!)}`)
    .join(' ');

  // Predicted path (indices 5 to 8)
  const predPoints = points.slice(5);
  const predPath = predPoints
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i + 5)} ${getY(p.pred!)}`)
    .join(' ');

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">
            {productName ? `${productName} — ` : ''}Demand Trajectory Analysis
          </h4>
          <p className="text-xs text-slate-500">
            Solid line: Actual counter sales. Dashed line: AI forecast driven by registered farmer crop acreage.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-1 bg-emerald-600 rounded-full inline-block" />
            <span className="font-medium text-slate-700">Historical Sales</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-1 border-t-2 border-dashed border-purple-600 inline-block" />
            <span className="font-medium text-purple-700">ML Forecast (Early Signals)</span>
          </div>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[500px]"
          style={{ overflow: 'visible' }}
        >
          {/* Grid lines */}
          {[0, 100, 200, 300, 400].map((val) => (
            <g key={val}>
              <line
                x1={paddingX}
                y1={getY(val)}
                x2={width - paddingX}
                y2={getY(val)}
                stroke="#e2e8f0"
                strokeDasharray="3 3"
              />
              <text
                x={paddingX - 10}
                y={getY(val) + 4}
                textAnchor="end"
                className="text-[10px] fill-slate-400"
              >
                {val}
              </text>
            </g>
          ))}

          {/* Historical Area fill */}
          <path
            d={`${histPath} L ${getX(5)} ${height - paddingY} L ${getX(0)} ${height - paddingY} Z`}
            fill="url(#greenGradient)"
            opacity={0.2}
          />

          {/* Predicted Area fill */}
          <path
            d={`${predPath} L ${getX(8)} ${height - paddingY} L ${getX(5)} ${height - paddingY} Z`}
            fill="url(#purpleGradient)"
            opacity={0.2}
          />

          {/* Gradients */}
          <defs>
            <linearGradient id="greenGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#16a34a" />
              <stop offset="100%" stopColor="#16a34a" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="purpleGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9333ea" />
              <stop offset="100%" stopColor="#9333ea" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Historical Line */}
          <path
            d={histPath}
            fill="none"
            stroke="#16a34a"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Predicted Line */}
          <path
            d={predPath}
            fill="none"
            stroke="#9333ea"
            strokeWidth="3"
            strokeDasharray="6 4"
            strokeLinecap="round"
          />

          {/* Transition Divider */}
          <line
            x1={getX(5)}
            y1={paddingY}
            x2={getX(5)}
            y2={height - paddingY}
            stroke="#94a3b8"
            strokeWidth="1.5"
            strokeDasharray="2 2"
          />
          <text
            x={getX(5)}
            y={paddingY - 8}
            textAnchor="middle"
            className="text-[10px] font-medium fill-slate-500"
          >
            Today
          </text>

          {/* Points */}
          {points.map((p, idx) => {
            const val = p.hist !== undefined ? p.hist : p.pred!;
            const isPred = p.pred !== undefined && idx > 5;
            const isHovered = hoveredIdx === idx;

            return (
              <g
                key={idx}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {/* Clickable hit area */}
                <circle cx={getX(idx)} cy={getY(val)} r="12" fill="transparent" />

                <circle
                  cx={getX(idx)}
                  cy={getY(val)}
                  r={isHovered ? 7 : 4.5}
                  fill={isPred ? '#9333ea' : '#16a34a'}
                  stroke="#ffffff"
                  strokeWidth="2"
                  className="transition-all duration-150"
                />

                {/* X axis labels */}
                <text
                  x={getX(idx)}
                  y={height - paddingY + 18}
                  textAnchor="middle"
                  className={`text-[11px] ${
                    isPred ? 'fill-purple-700 font-semibold' : 'fill-slate-600 font-medium'
                  }`}
                >
                  {p.month}
                </text>

                {/* Tooltip on hover */}
                {isHovered && (
                  <g>
                    <rect
                      x={getX(idx) - 45}
                      y={getY(val) - 34}
                      width="90"
                      height="24"
                      rx="6"
                      fill="#1e293b"
                    />
                    <text
                      x={getX(idx)}
                      y={getY(val) - 18}
                      textAnchor="middle"
                      className="text-[11px] font-bold fill-white"
                    >
                      {val} units
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-500">
        <span className="flex items-center gap-1">
          <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
          Predicted July peak: <strong>385 units (+24.1% vs June)</strong>
        </span>
        <span className="text-slate-400">Model: AgriDemand-RF-v2.4 (Confidence: 93%)</span>
      </div>
    </div>
  );
};

export const SimpleBarChart: React.FC<{
  items: Array<{ label: string; value: number; color?: string }>;
  unit?: string;
}> = ({ items, unit = '₹' }) => {
  const maxVal = Math.max(...items.map((i) => i.value), 1);

  return (
    <div className="space-y-2.5">
      {items.map((item, idx) => {
        const pct = Math.round((item.value / maxVal) * 100);
        return (
          <div key={idx} className="space-y-1">
            <div className="flex justify-between text-xs font-medium text-slate-700">
              <span>{item.label}</span>
              <span className="font-semibold text-slate-900">
                {unit === '₹' ? `₹${item.value.toLocaleString('en-IN')}` : `${item.value} ${unit}`}
              </span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  item.color || 'bg-emerald-600'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const DemandPipelineVisual: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const steps = [
    {
      num: '01',
      title: 'Farmer Activity',
      icon: Sprout,
      color: 'bg-emerald-500 text-white',
      border: 'border-emerald-200',
      bg: 'bg-emerald-50/60',
      desc: 'Crop sowing declarations, input searches, and direct quantity requirements.',
      metric: '184 local farmers active'
    },
    {
      num: '02',
      title: 'Central Database',
      icon: Database,
      color: 'bg-teal-500 text-white',
      border: 'border-teal-200',
      bg: 'bg-teal-50/60',
      desc: 'Encrypted spatial aggregation by district, soil type, and crop calendar.',
      metric: 'Real-time telemetry'
    },
    {
      num: '03',
      title: 'Data Science',
      icon: LineChartIcon,
      color: 'bg-blue-500 text-white',
      border: 'border-blue-200',
      bg: 'bg-blue-50/60',
      desc: 'Correlates IMD monsoon grids, historical retail sales, and agro-climatic factors.',
      metric: 'Multi-variate regression'
    },
    {
      num: '04',
      title: 'ML Demand Prediction',
      icon: BrainCircuit,
      color: 'bg-purple-600 text-white',
      border: 'border-purple-200',
      bg: 'bg-purple-50/60',
      desc: 'Calculates upcoming input consumption 14 to 30 days before purchase occurs.',
      metric: '92.4% forecast accuracy'
    },
    {
      num: '05',
      title: 'AI Recommendations',
      icon: Sparkles,
      color: 'bg-amber-500 text-white',
      border: 'border-amber-200',
      bg: 'bg-amber-50/60',
      desc: 'Generates reorder alerts, stock-out warnings, and expiry risk mitigations.',
      metric: 'Automated reorder hints'
    },
    {
      num: '06',
      title: 'Better Decisions',
      icon: CheckCircle2,
      color: 'bg-emerald-700 text-white',
      border: 'border-emerald-300',
      bg: 'bg-emerald-50/70',
      desc: 'Shops stock accurately ahead of time; farmers get authentic inputs without shortages.',
      metric: 'Zero stock-outs'
    }
  ];

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <div
              key={idx}
              className={`relative rounded-2xl border ${step.border} ${step.bg} p-4 flex flex-col justify-between shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold text-slate-400">{step.num}</span>
                  <div className={`p-2 rounded-xl ${step.color} shadow-sm`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <h4 className="text-sm font-bold text-slate-900 mb-1">{step.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{step.desc}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/60">
                <span className="inline-block text-[11px] font-semibold text-slate-700 bg-white/80 px-2 py-0.5 rounded-md border border-slate-200/50">
                  {step.metric}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
