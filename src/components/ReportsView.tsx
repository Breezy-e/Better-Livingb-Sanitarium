/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import {
  BarChart2,
  Download,
  Printer,
  TrendingUp,
  FileText,
  Users,
  Activity,
  Calendar,
  Layers,
  Leaf,
  AlertTriangle,
  Cloud,
  ExternalLink,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { Patient, MedicalRecord, TreatmentPlan, Appointment, HerbItem, BillingTransaction } from '../types';
import { exportToGoogleSheet } from '../utils/googleWorkspace';
import { User } from 'firebase/auth';

interface ReportsViewProps {
  patients: Patient[];
  medicalRecords: MedicalRecord[];
  treatmentPlans: TreatmentPlan[];
  appointments: Appointment[];
  herbs: HerbItem[];
  billingTransactions: BillingTransaction[];
  isGoogleLinked: boolean;
  googleUser: User | null;
  onGoogleConnect: () => void;
  onGoogleDisconnect: () => void;
}

export default function ReportsView({
  patients,
  medicalRecords,
  treatmentPlans,
  appointments,
  herbs,
  billingTransactions,
  isGoogleLinked,
  googleUser,
  onGoogleConnect,
  onGoogleDisconnect
}: ReportsViewProps) {
  const [reportType, setReportType] = useState<'Operational' | 'Financial' | 'Inventory'>('Operational');

  // Google Sheets exporter states
  const [isExporting, setIsExporting] = useState(false);
  const [exportUrl, setExportUrl] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  // Math Calculations
  const totalPatients = patients.length;
  const totalVisits = medicalRecords.length;
  const activePlansCount = treatmentPlans.filter(p => p.status === 'Active').length;
  const totalAppointments = appointments.length;
  
  // Financial math
  const totalIncome = billingTransactions
    .filter(t => t.type === 'Income' && t.status === 'Paid')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalOutstanding = billingTransactions
    .filter(t => t.type === 'Income' && t.status === 'Pending')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = billingTransactions
    .filter(t => t.type === 'Expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netCashflow = totalIncome - totalExpenses;

  // Average patient age
  const avgAge = patients.length > 0 
    ? Math.round(patients.reduce((sum, p) => sum + p.age, 0) / patients.length) 
    : 0;

  // Top Herbs in stock
  const sortedHerbs = [...herbs].sort((a,b) => b.stockQty - a.stockQty);

  // Google Sheets Export Logic
  const handleExportToGoogleSheets = async () => {
    setIsExporting(true);
    setExportUrl(null);
    setExportError(null);
    try {
      let title = '';
      let headers: string[] = [];
      let rows: any[][] = [];

      if (reportType === 'Operational') {
        title = `Operational Demographic Directory - ${new Date().toLocaleDateString()}`;
        headers = ["Index", "Patient Name", "Age", "Gender", "Phone / WhatsApp", "Resident Address", "Registered Date"];
        rows = patients.map((p, i) => [
          i + 1,
          p.name,
          p.age,
          p.gender,
          p.phone,
          p.address,
          p.createdAt ? new Date(p.createdAt).toLocaleDateString() : new Date().toLocaleDateString()
        ]);
      } else if (reportType === 'Financial') {
        title = `Financial Ledger Account - ${new Date().toLocaleDateString()}`;
        headers = ["Transaction Date", "Type", "Ledger Category", "Record Name / Description", "Amount"];
        rows = billingTransactions.map(t => {
          const pat = t.patientId ? patients.find(p => p.id === t.patientId) : null;
          const name = t.type === 'Income' ? (pat?.name || 'Patient Ledger') : `Expenditure - ${t.category}`;
          const formattedDate = t.date.split('-').reverse().join('/');
          return [
            formattedDate,
            t.type.toUpperCase(),
            t.category,
            name,
            `${t.type === 'Income' ? '+' : '-'} ${t.amount}`
          ];
        });
      } else {
        title = `Apothecary Herb Stock Ledger - ${new Date().toLocaleDateString()}`;
        headers = ["Index", "Botanical Name", "Scientific Name", "In-Stock Quantity", "Minimum Stock Limit", "Status"];
        rows = sortedHerbs.map((h, i) => {
          const isLow = h.stockQty <= h.minQty;
          return [
            i + 1,
            h.name,
            h.scientificName || 'N/A',
            `${h.stockQty} ${h.unit}`,
            `${h.minQty} ${h.unit}`,
            isLow ? 'LOW STOCK' : 'OK'
          ];
        });
      }

      const url = await exportToGoogleSheet(title, headers, rows);
      setExportUrl(url);
    } catch (err: any) {
      console.error('Google Sheets export failed:', err);
      setExportError(err?.message || 'Failed to export report to Google Sheets.');
    } finally {
      setIsExporting(false);
    }
  };

  // File Generator: Create status summary TXT to download to desktop
  const handleDownloadTxtReport = () => {
    let reportContent = `====================================================\n`;
    reportContent += `BETTER LIVING SANITARIUM - CLINICAL STATUS REPORT\n`;
    reportContent += `Generated: ${new Date().toLocaleDateString('en-US')} ${new Date().toLocaleTimeString('en-US')}\n`;
    reportContent += `Practitioner: Dr. Better Living (Resident Physician)\n`;
    reportContent += `====================================================\n\n`;

    reportContent += `I. OPERATIONAL METRICS SUMMARY\n`;
    reportContent += `----------------------------------------------------\n`;
    reportContent += `- Total Patients Registered: ${totalPatients}\n`;
    reportContent += `- Average Patient Age: ${avgAge} Years Old\n`;
    reportContent += `- Total Clinical Consultations Logged: ${totalVisits}\n`;
    reportContent += `- Active Therapeutic Protocols Running: ${activePlansCount}\n`;
    reportContent += `- Total Booked Appointments Count: ${totalAppointments}\n\n`;

    reportContent += `II. FINANCIAL ACCOUNTS STANDING\n`;
    reportContent += `----------------------------------------------------\n`;
    reportContent += `- Settle Revenue Received: KSh ${totalIncome.toLocaleString()}\n`;
    reportContent += `- Total Outstanding Receivables: KSh ${totalOutstanding.toLocaleString()}\n`;
    reportContent += `- Total Sanitarium Expenses: KSh ${totalExpenses.toLocaleString()}\n`;
    reportContent += `- Net Operational Cashflow Margin: KSh ${netCashflow.toLocaleString()}\n\n`;

    reportContent += `III. BOTANICAL HERB STOCK BALANCES\n`;
    reportContent += `----------------------------------------------------\n`;
    herbs.forEach((herb) => {
      const isLow = herb.stockQty <= herb.minQty;
      reportContent += `- [${isLow ? 'ALERT - LOW' : 'HEALTHY'}] ${herb.name} (${herb.scientificName || 'Botanical'}): ${herb.stockQty} ${herb.unit} (Min limit: ${herb.minQty} ${herb.unit})\n`;
    });
    reportContent += `\n\n`;
    reportContent += `IV. REGISTERED PATIENTS DIRECTORY\n`;
    reportContent += `----------------------------------------------------\n`;
    patients.forEach((p, idx) => {
      reportContent += `${idx + 1}. ${p.name} (${p.gender}, ${p.age} Yrs) - Tel: ${p.phone} - Town: ${p.address}\n`;
    });

    reportContent += `\n\n====================================================\n`;
    reportContent += `End of Report • Prepared on Local Desktop Database \n`;
    reportContent += `====================================================\n`;

    // Download flow
    const element = document.createElement("a");
    const file = new Blob([reportContent], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `Better_Living_Sanitarium_Report_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 p-6 space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-xl border border-gray-100 shadow-sm print:hidden">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Reports & Clinical Analytics</h2>
          <p className="text-gray-500 text-sm mt-0.5">Synthesize patient care summaries, operational data and accounts sheets</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isGoogleLinked ? (
            <button
              onClick={handleExportToGoogleSheets}
              disabled={isExporting}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer"
            >
              {isExporting ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Cloud className="w-4 h-4" />
              )}
              <span>{isExporting ? 'Syncing...' : `Sync Active Table to Google Sheets`}</span>
            </button>
          ) : (
            <button
              onClick={onGoogleConnect}
              className="bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Cloud className="w-4 h-4 text-gray-400" />
              <span>Link Google Sheets</span>
            </button>
          )}

          <button
            onClick={handleDownloadTxtReport}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Desktop File (.txt)</span>
          </button>
          <button
            onClick={() => window.print()}
            className="border border-gray-200 hover:bg-gray-50 text-gray-600 px-4 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Report tabs navigation */}
      <div className="flex space-x-2 bg-white p-1 rounded-xl border border-gray-100 shadow-sm max-w-md print:hidden">
        {(['Operational', 'Financial', 'Inventory'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setReportType(tab);
              setExportUrl(null);
              setExportError(null);
            }}
            className={`flex-1 text-center py-2 text-xs font-extrabold rounded-lg transition-all ${
              reportType === tab
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            {tab} Report
          </button>
        ))}
      </div>

      {/* Export Success/Error Banner */}
      {exportUrl && (
        <div className="bg-blue-50 border border-blue-200 text-blue-900 px-4 py-3 rounded-xl text-xs font-bold flex items-center justify-between shadow-sm animate-fade-in print:hidden">
          <div className="flex items-center space-x-2">
            <Cloud className="w-4.5 h-4.5 text-blue-600 flex-shrink-0" />
            <span>Active report table successfully synchronized to a new Google Sheets spreadsheet!</span>
          </div>
          <a
            href={exportUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-extrabold text-[11px] shadow transition-all uppercase tracking-wider"
          >
            <span>Open Sheet</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}

      {exportError && (
        <div className="bg-red-50 border border-red-200 text-red-900 px-4 py-3 rounded-xl text-xs font-bold flex items-center space-x-2 shadow-sm print:hidden">
          <AlertCircle className="w-4.5 h-4.5 text-red-600 flex-shrink-0" />
          <span>{exportError}</span>
        </div>
      )}

      {/* REPORT CONTENT WRAPPER */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8 space-y-6 print:border-none print:shadow-none print:p-0">
        
        {/* Report Cover details */}
        <div className="flex justify-between items-center border-b border-gray-100 pb-5">
          <div>
            <h3 className="text-lg font-black text-[#0a3a24]">{reportType} Status Ledger Summary</h3>
            <p className="text-xs text-gray-400 mt-0.5">Better Living Sanitarium natural remedies, therapies, and clinical accounting audits</p>
          </div>
          <div className="text-right text-xs font-mono text-gray-400">
            <span className="block font-bold text-gray-600">CONFIDENTIAL</span>
            <span>Date: {new Date().toLocaleDateString()}</span>
          </div>
        </div>

        {/* 1. OPERATIONAL REPORT VIEW */}
        {reportType === 'Operational' && (
          <div className="space-y-6">
            
            {/* Numeric Indicators */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-center">
                <Users className="w-5 h-5 text-emerald-600 mx-auto mb-1.5" />
                <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Patients Registered</span>
                <span className="text-2xl font-black text-emerald-950 block mt-1">{totalPatients}</span>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-center">
                <Activity className="w-5 h-5 text-teal-600 mx-auto mb-1.5" />
                <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Clinical Consultations</span>
                <span className="text-2xl font-black text-teal-950 block mt-1">{totalVisits}</span>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-center">
                <Layers className="w-5 h-5 text-[#0a3a24] mx-auto mb-1.5" />
                <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Active Protocols</span>
                <span className="text-2xl font-black text-emerald-950 block mt-1">{activePlansCount}</span>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-center">
                <Calendar className="w-5 h-5 text-amber-600 mx-auto mb-1.5" />
                <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Average Patient Age</span>
                <span className="text-2xl font-black text-amber-950 block mt-1">{avgAge} Yrs</span>
              </div>
            </div>

            {/* Patients list audit */}
            <div className="space-y-3">
              <h4 className="font-extrabold text-xs text-gray-800 uppercase tracking-wider">Clinical Care Demographics Directory</h4>
              <div className="border border-gray-100 rounded-xl overflow-hidden divide-y divide-gray-100">
                {patients.map((p, i) => (
                  <div key={p.id} className="p-3 grid grid-cols-12 text-xs text-gray-600 items-center hover:bg-gray-50/50">
                    <span className="col-span-1 font-mono text-gray-400">{i+1}.</span>
                    <span className="col-span-3 font-bold text-gray-800">{p.name}</span>
                    <span className="col-span-2">{p.gender}, {p.age} yrs</span>
                    <span className="col-span-3 font-mono">{p.phone}</span>
                    <span className="col-span-3 text-right">{p.address}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* 2. FINANCIAL STATUS VIEW */}
        {reportType === 'Financial' && (
          <div className="space-y-6">
            
            {/* Balances overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-center">
                <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Revenue Settled</span>
                <span className="text-xl font-extrabold text-emerald-700 block mt-1 font-mono">KSh {totalIncome.toLocaleString()}</span>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-center">
                <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Outflow Expenditure</span>
                <span className="text-xl font-extrabold text-amber-800 block mt-1 font-mono">KSh {totalExpenses.toLocaleString()}</span>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-center">
                <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Outstanding Invoices</span>
                <span className="text-xl font-extrabold text-red-600 block mt-1 font-mono">KSh {totalOutstanding.toLocaleString()}</span>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-center">
                <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Net Surplus Balance</span>
                <span className={`text-xl font-extrabold block mt-1 font-mono ${netCashflow >= 0 ? 'text-teal-700' : 'text-red-700'}`}>
                  KSh {netCashflow.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Financial transactions audit */}
            <div className="space-y-3">
              <h4 className="font-extrabold text-xs text-gray-800 uppercase tracking-wider">Ledger Accounts Breakdown</h4>
              <div className="border border-gray-100 rounded-xl overflow-hidden divide-y divide-gray-100">
                {billingTransactions.map((t, idx) => {
                  const pat = t.patientId ? patients.find(p => p.id === t.patientId) : null;
                  return (
                    <div key={t.id} className="p-3 grid grid-cols-12 text-xs items-center">
                      <span className="col-span-2 font-mono text-gray-400">{t.date.split('-').reverse().join('/')}</span>
                      <span className="col-span-4 font-bold text-gray-800">
                        {t.type === 'Income' ? (pat?.name || 'Patient Ledger') : `Expenditure - ${t.category}`}
                      </span>
                      <span className="col-span-2 text-gray-400 italic">{t.category}</span>
                      <span className="col-span-2 font-mono font-bold text-gray-500">
                        {t.type === 'Income' ? 'INCOME' : 'EXPENSE'}
                      </span>
                      <span className={`col-span-2 font-mono font-extrabold text-right ${t.type === 'Income' ? 'text-emerald-700' : 'text-amber-800'}`}>
                        {t.type === 'Income' ? '+' : '-'} KSh {t.amount.toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

        {/* 3. INVENTORY VIEW */}
        {reportType === 'Inventory' && (
          <div className="space-y-6">
            
            {/* Status overview */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-center">
                <Leaf className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
                <span className="text-[10px] text-gray-400 uppercase font-bold block">Varieties in Catalog</span>
                <span className="text-xl font-extrabold text-emerald-950 mt-1 block">{herbs.length} Varieties</span>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-center">
                <AlertTriangle className="w-5 h-5 text-amber-500 mx-auto mb-1 animate-pulse" />
                <span className="text-[10px] text-gray-400 uppercase font-bold block">Low Stock Alert Items</span>
                <span className="text-xl font-extrabold text-amber-950 mt-1 block">
                  {herbs.filter(h => h.stockQty <= h.minQty).length} Varieties
                </span>
              </div>
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 text-center">
                <FileText className="w-5 h-5 text-[#0a3a24] mx-auto mb-1" />
                <span className="text-[10px] text-gray-400 uppercase font-bold block">Pricing Capital</span>
                <span className="text-xl font-extrabold text-emerald-950 mt-1 block font-mono">
                  KSh {herbs.reduce((sum, h) => sum + (h.stockQty * h.pricePerUnit), 0).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Herbs inventory table audit */}
            <div className="space-y-3">
              <h4 className="font-extrabold text-xs text-gray-800 uppercase tracking-wider">Herbal stocks balances ledger</h4>
              <div className="border border-gray-100 rounded-xl overflow-hidden divide-y divide-gray-100 text-xs">
                {sortedHerbs.map((h, i) => {
                  const isLow = h.stockQty <= h.minQty;
                  return (
                    <div key={h.id} className="p-3.5 grid grid-cols-12 items-center">
                      <span className="col-span-1 text-gray-400 font-mono">{i+1}.</span>
                      <div className="col-span-4">
                        <span className="font-extrabold text-gray-800 block">{h.name}</span>
                        <span className="text-[10px] text-gray-400 italic font-medium">{h.scientificName || 'N/A'}</span>
                      </div>
                      <span className="col-span-3 font-mono text-gray-600 font-bold">Qty: {h.stockQty} {h.unit}</span>
                      <span className="col-span-2 text-gray-400">Min limit: {h.minQty}</span>
                      <span className="col-span-2 text-right">
                        <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${
                          isLow ? 'bg-red-50 text-red-700 border border-red-100' : 'bg-emerald-50 text-emerald-700'
                        }`}>
                          {isLow ? 'LOW STOCK' : 'OK'}
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

        {/* Bottom sign block */}
        <div className="pt-8 border-t border-gray-100 flex justify-between items-center text-xs text-gray-400 font-mono">
          <span>Better Living Sanitarium - Local Operational Ledger System</span>
          <span>v1.0.0</span>
        </div>

      </div>

    </div>
  );
}
