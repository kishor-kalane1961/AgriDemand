import React, { useState } from 'react';
import { SAMPLE_INVOICE } from '../../data/mockData';
import { InvoiceView } from '../../components/shared/InvoiceView';
import { Receipt, Download, Printer } from 'lucide-react';

export const InvoicesPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">GST Agricultural Invoices</h1>
        <p className="text-xs text-slate-500">
          Standardized tax billing with GST compliance, dealer license metadata, and HSN crop input classifications.
        </p>
      </div>

      <InvoiceView invoice={SAMPLE_INVOICE} />
    </div>
  );
};
