import React from 'react';
import { CheckCircle2, Clock, Truck, Package, Check, Store } from 'lucide-react';
import { TrackingStep } from '../../types';

interface OrderTimelineProps {
  steps: TrackingStep[];
  deliveryType?: string;
  orderNumber: string;
}

export const OrderTimeline: React.FC<OrderTimelineProps> = ({
  steps,
  deliveryType,
  orderNumber
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-6 border-b border-slate-100 pb-4">
        <div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Live Tracking</span>
          <h3 className="text-lg font-bold text-slate-900">{orderNumber}</h3>
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
          {deliveryType?.includes('Pickup') ? <Store className="w-4 h-4" /> : <Truck className="w-4 h-4" />}
          <span>{deliveryType || 'Standard Delivery'}</span>
        </div>
      </div>

      {/* Stepper */}
      <div className="relative">
        <div className="space-y-8 relative before:absolute before:inset-0 before:left-4 before:h-full before:w-0.5 before:bg-slate-200">
          {steps.map((step, idx) => {
            const isCompleted = step.completed;
            const isCurrent = step.current;

            return (
              <div key={idx} className="relative flex items-start gap-4">
                {/* Step Circle */}
                <div
                  className={`relative z-10 flex items-center justify-center w-8 h-8 rounded-full border-2 transition-all ${
                    isCompleted
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                      : isCurrent
                      ? 'bg-white border-emerald-600 text-emerald-600 ring-4 ring-emerald-100'
                      : 'bg-white border-slate-300 text-slate-400'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4 stroke-[3]" />
                  ) : isCurrent ? (
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" />
                  ) : (
                    <span className="text-xs font-semibold">{idx + 1}</span>
                  )}
                </div>

                {/* Step Content */}
                <div className="flex-1 pt-0.5">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <h4
                      className={`text-sm font-bold ${
                        isCurrent ? 'text-emerald-700' : isCompleted ? 'text-slate-900' : 'text-slate-500'
                      }`}
                    >
                      {step.label}
                    </h4>
                    <span className="text-xs text-slate-400">{step.timestamp}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
