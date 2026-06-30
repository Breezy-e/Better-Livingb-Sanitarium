/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import {
  Database,
  Download,
  Upload,
  RefreshCw,
  AlertOctagon,
  CheckCircle2,
  FileCode,
  HardDriveUpload,
  HardDriveDownload,
  Plus
} from 'lucide-react';
import { Patient, MedicalRecord, TreatmentPlan, Appointment, HerbItem, BillingTransaction, SanitariumSettings } from '../types';

interface BackupViewProps {
  onImportDatabase: (data: {
    patients: Patient[];
    medicalRecords: MedicalRecord[];
    treatmentPlans: TreatmentPlan[];
    appointments: Appointment[];
    herbs: HerbItem[];
    billingTransactions: BillingTransaction[];
    settings: SanitariumSettings;
  }) => void;
  onResetDatabase: () => void;
  onClearDatabase: () => void;
  // Get current states
  patients: Patient[];
  medicalRecords: MedicalRecord[];
  treatmentPlans: TreatmentPlan[];
  appointments: Appointment[];
  herbs: HerbItem[];
  billingTransactions: BillingTransaction[];
  settings: SanitariumSettings;
  isInstallable?: boolean;
  triggerPWAInstall?: () => void;
}

export default function BackupView({
  onImportDatabase,
  onResetDatabase,
  onClearDatabase,
  patients,
  medicalRecords,
  treatmentPlans,
  appointments,
  herbs,
  billingTransactions,
  settings,
  isInstallable = false,
  triggerPWAInstall,
}: BackupViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // 1. Export entire database to a JSON file on desktop
  const handleExport = () => {
    try {
      const dbPayload = {
        patients,
        medicalRecords,
        treatmentPlans,
        appointments,
        herbs,
        billingTransactions,
        settings,
        exportDate: new Date().toISOString(),
        appVersion: "1.0.0"
      };

      const jsonStr = JSON.stringify(dbPayload, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      // Beautiful naming format: bl_sanitarium_backup_YYYY-MM-DD.json
      const dateStr = new Date().toISOString().split('T')[0];
      link.download = `bl_sanitarium_backup_${dateStr}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setSuccessMsg('Database backup JSON file generated and downloaded successfully!');
      setTimeout(() => setSuccessMsg(null), 5000);
    } catch (err) {
      setErrorMsg('Failed to compile database backup.');
    }
  };

  // 2. Import a JSON file from desktop
  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        
        // Basic schema verification
        if (
          Array.isArray(parsed.patients) &&
          Array.isArray(parsed.medicalRecords) &&
          Array.isArray(parsed.treatmentPlans) &&
          Array.isArray(parsed.appointments) &&
          Array.isArray(parsed.herbs) &&
          Array.isArray(parsed.billingTransactions) &&
          parsed.settings
        ) {
          onImportDatabase({
            patients: parsed.patients,
            medicalRecords: parsed.medicalRecords,
            treatmentPlans: parsed.treatmentPlans,
            appointments: parsed.appointments,
            herbs: parsed.herbs,
            billingTransactions: parsed.billingTransactions,
            settings: parsed.settings,
          });

          setSuccessMsg('Database has been fully restored from the selected JSON backup file!');
          setTimeout(() => setSuccessMsg(null), 6000);
          if (fileInputRef.current) fileInputRef.current.value = '';
        } else {
          setErrorMsg('Invalid file schema. Make sure this is a JSON file exported from Better Living Sanitarium Management System.');
        }
      } catch (err) {
        setErrorMsg('Failed to parse file. Make sure the selected file is a valid JSON.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 p-6 space-y-6">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Database Backup & Recovery</h2>
        <p className="text-gray-500 text-sm mt-0.5">Archive clinical and financial files onto your desktop for durable long-term storage</p>
      </div>

      {/* Info Notice card explaining local storage database architecture */}
      <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-xl flex items-start space-x-4">
        <Database className="w-8 h-8 text-emerald-700 flex-shrink-0 mt-0.5" />
        <div className="text-xs text-emerald-950 leading-relaxed space-y-1.5">
          <h4 className="font-bold text-[#0a3a24] text-sm">Where is my sanitarium data saved?</h4>
          <p>
            This system runs **locally on your desktop computer**. All patient records, EMR files, 
            inventory balances, and expenses are saved directly in your web browser's isolated local sandbox. 
            There is **no internet cloud hosting database required**, ensuring absolute patient privacy.
          </p>
          <p className="font-semibold text-emerald-800">
            * IMPORTANT: To prevent accidental data loss (due to clearing browser cookies/cache or changing devices), 
            please regularly download a backup file using the "Export Database" button below and save it safely on your desktop.
          </p>
        </div>
      </div>

      {/* Success / Error notification strips */}
      {successMsg && (
        <div className="bg-green-50 border border-green-200 text-green-900 px-4 py-3 rounded-lg text-xs font-bold flex items-center space-x-2 shadow-inner">
          <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-900 px-4 py-3 rounded-lg text-xs font-bold flex items-center space-x-2 shadow-inner">
          <AlertOctagon className="w-4 h-4 text-red-600 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Grid: Export and Import panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Export Panel */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h3 className="font-extrabold text-gray-800 text-base flex items-center space-x-2">
              <HardDriveDownload className="w-5 h-5 text-emerald-600" />
              <span>Export Database to Desktop</span>
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Compile all registered patients, medical timelines, herbal treatment programs, invoices, and expenses 
              into a single database backup file (.json) and download it onto your PC.
            </p>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 text-xs font-mono text-gray-500 space-y-1">
            <p>Patients Count: <strong className="text-gray-800">{patients.length}</strong></p>
            <p>EMR Records: <strong className="text-gray-800">{medicalRecords.length}</strong></p>
            <p>Treatments Protocols: <strong className="text-gray-800">{treatmentPlans.length}</strong></p>
            <p>Total Billing items: <strong className="text-gray-800">{billingTransactions.length}</strong></p>
          </div>

          <button
            onClick={handleExport}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded-lg text-xs font-bold shadow-sm transition-all flex items-center justify-center space-x-1.5"
          >
            <Download className="w-4 h-4" />
            <span>Generate Backup File (.json)</span>
          </button>
        </div>

        {/* Import Panel */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <h3 className="font-extrabold text-gray-800 text-base flex items-center space-x-2">
              <HardDriveUpload className="w-5 h-5 text-emerald-600" />
              <span>Import Database from Desktop</span>
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Restore previously saved data onto this computer. Please select a valid `.json` file generated 
              by Better Living Sanitarium. This operation will override the current local database state.
            </p>
          </div>

          {/* Drag & Drop mockup styled area */}
          <div className="border-2 border-dashed border-gray-200 hover:border-emerald-500 bg-gray-50/50 hover:bg-emerald-50/10 p-5 rounded-lg text-center cursor-pointer transition-all">
            <input
              type="file"
              ref={fileInputRef}
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center space-y-2 mx-auto"
            >
              <Upload className="w-8 h-8 text-emerald-600" />
              <span className="text-xs font-bold text-emerald-950 block">Select Backup JSON File</span>
              <span className="text-[10px] text-gray-400">bl_sanitarium_backup_*.json</span>
            </button>
          </div>

          <p className="text-[10px] text-gray-400 italic text-center">
            * Overwrites current patients and invoices in local sandbox. Make sure to back up current files beforehand.
          </p>
        </div>

      </div>

      {/* PWA & Desktop Offline Deployment Instructions */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="flex items-center space-x-2.5 pb-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100">
            <Download className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wider">Desktop Installation & Offline Deployment</h3>
            <p className="text-slate-400 text-[10px] uppercase font-mono tracking-widest mt-0.5">Run 100% locally with zero internet dependencies</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs text-slate-600">
          {/* Method 1: PWA */}
          <div className="space-y-3 bg-slate-50/50 p-4 border border-slate-100 rounded-lg flex flex-col justify-between">
            <div className="space-y-2">
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded text-[9px] font-bold uppercase tracking-wider">Method 1</span>
              <h4 className="font-bold text-slate-800 text-xs">Progressive Web App (PWA)</h4>
              <p className="text-slate-500 leading-relaxed text-[11px]">
                Install this app directly to your desktop via your web browser. Once installed, it loads instantly from local storage cache, running entirely offline without ever requiring an internet connection.
              </p>
            </div>
            <div className="pt-2">
              {isInstallable ? (
                <button
                  onClick={triggerPWAInstall}
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-2 rounded-lg text-xs transition-all shadow-sm flex items-center justify-center space-x-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Install to Desktop Now</span>
                </button>
              ) : (
                <div className="text-center p-2 bg-slate-100 rounded text-[11px] text-slate-500 font-semibold border border-slate-200">
                  Ready to install via browser menu
                </div>
              )}
            </div>
          </div>

          {/* Method 2: Browser Manual Install */}
          <div className="space-y-3 bg-slate-50/50 p-4 border border-slate-100 rounded-lg flex flex-col justify-between">
            <div className="space-y-2">
              <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded text-[9px] font-bold uppercase tracking-wider">Method 2</span>
              <h4 className="font-bold text-slate-800 text-xs">Browser Installation Guides</h4>
              <ul className="space-y-1.5 text-[11px] text-slate-500 list-disc list-inside">
                <li>
                  <strong className="text-slate-700">Google Chrome / Edge:</strong> Open the app in a new browser window, click the <strong className="text-emerald-700">Install App</strong> icon (right side of URL address bar), or select <strong className="text-slate-700">"Install Better Living..."</strong> in browser settings.
                </li>
                <li>
                  <strong className="text-slate-700">Apple Safari (macOS):</strong> Go to <strong className="text-slate-700">File</strong> &gt; <strong className="text-slate-700">Add to Dock...</strong>.
                </li>
                <li>
                  <strong className="text-slate-700">iOS (iPhone/iPad):</strong> Tap Share &gt; <strong className="text-slate-700">Add to Home Screen</strong>.
                </li>
              </ul>
            </div>
            <div className="text-[10px] text-slate-400 italic bg-white p-2 rounded border border-slate-100">
              * Note: For local browser installation, open the app in a dedicated tab rather than the AI Studio sandbox.
            </div>
          </div>

          {/* Method 3: Offline Package */}
          <div className="space-y-3 bg-slate-50/50 p-4 border border-slate-100 rounded-lg flex flex-col justify-between">
            <div className="space-y-2">
              <span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded text-[9px] font-bold uppercase tracking-wider">Method 3</span>
              <h4 className="font-bold text-slate-800 text-xs">Offline ZIP Package Export</h4>
              <p className="text-slate-500 leading-relaxed text-[11px]">
                Export the entire source code and built files. You can open the settings menu in the AI Studio sidebar/top-right console and click <strong className="text-slate-800">"Export as ZIP"</strong> or <strong className="text-slate-800">"Export to GitHub"</strong>. This gives you a standalone package to launch on any private PC.
              </p>
            </div>
            <div className="p-2 bg-amber-50/40 border border-amber-100 text-[10px] text-amber-800 rounded flex items-start space-x-1.5">
              <span>⚠️</span>
              <span>All patient data is stored locally in the browser sandbox. Remember to download a backup JSON frequently to preserve your clinical records!</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dangerous Reset and Clear Panel */}
      <div className="bg-white rounded-xl border border-red-100 p-6 shadow-sm space-y-4">
        <h3 className="font-bold text-red-800 text-sm flex items-center space-x-2">
          <AlertOctagon className="w-5 h-5 text-red-600 animate-pulse" />
          <span>Physician Administrative Utilities (Danger Area)</span>
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-gray-600">
          <div className="bg-red-50/30 p-4 border border-red-100/50 rounded-lg space-y-3 flex flex-col justify-between">
            <div>
              <h4 className="font-bold text-red-900">Reset Database to Demonstration Mode</h4>
              <p className="text-gray-500 mt-1 leading-relaxed">
                Revert the local storage database back to default mock sanitarium records (Peter Mwangi, Grace Wanjiku, etc.) 
                for testing purposes or demonstrations.
              </p>
            </div>
            <button
              onClick={() => {
                if (confirm('Are you sure you want to reset the database to default demo mode? All custom registered patients and logs since setup will be lost.')) {
                  onResetDatabase();
                  setSuccessMsg('Database has been reset to default clinical demo data.');
                  setTimeout(() => setSuccessMsg(null), 4000);
                }
              }}
              className="w-max px-4 py-2 bg-red-100 hover:bg-red-200 text-red-800 font-bold rounded-lg text-xs border border-red-200 transition-all"
            >
              Reset to Demo Records
            </button>
          </div>

          <div className="bg-red-50/30 p-4 border border-red-100/50 rounded-lg space-y-3 flex flex-col justify-between">
            <div>
              <h4 className="font-bold text-red-900">Clear Entire Database (Empty Slate)</h4>
              <p className="text-gray-500 mt-1 leading-relaxed">
                Completely erase all patient files, clinical EMR timelines, schedules, invoices, and stock logs 
                to start fresh with a completely clean slate. This is irreversible!
              </p>
            </div>
            <button
              onClick={() => {
                const response1 = confirm('WARNING: You are about to permanently delete all files in the database. Proceed?');
                if (response1) {
                  const response2 = confirm('DOUBLE CONFIRMATION REQUIRED: This will erase everything. Are you absolutely certain?');
                  if (response2) {
                    onClearDatabase();
                    setSuccessMsg('The local database has been completely cleared. You now have a clean EMR.');
                    setTimeout(() => setSuccessMsg(null), 4000);
                  }
                }
              }}
              className="w-max px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg text-xs shadow-sm transition-all"
            >
              Erase Entire Database
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
