/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import {
  Settings,
  Save,
  CheckCircle2,
  DollarSign,
  Heart,
  Briefcase,
  Sliders,
  ShieldAlert,
  Camera,
  User,
  X,
  Cloud,
  FileSpreadsheet,
  FileText
} from 'lucide-react';
import { SanitariumSettings } from '../types';
import { User as FirebaseUser } from 'firebase/auth';

interface SettingsViewProps {
  settings: SanitariumSettings;
  onSaveSettings: (s: SanitariumSettings) => void;
  isGoogleLinked: boolean;
  googleUser: FirebaseUser | null;
  onGoogleConnect: () => void;
  onGoogleDisconnect: () => void;
}

export default function SettingsView({
  settings,
  onSaveSettings,
  isGoogleLinked,
  googleUser,
  onGoogleConnect,
  onGoogleDisconnect
}: SettingsViewProps) {
  const [sanitariumName, setSanitariumName] = useState(settings.sanitariumName);
  const [doctorName, setDoctorName] = useState(settings.doctorName);
  const [currency, setCurrency] = useState(settings.currency);
  const [baseConsultationPrice, setBaseConsultationPrice] = useState(settings.baseConsultationPrice);
  const [baseSteamTherapyPrice, setBaseSteamTherapyPrice] = useState(settings.baseSteamTherapyPrice);
  const [doctorPhoto, setDoctorPhoto] = useState(settings.doctorPhoto || '');
  
  const [showSuccess, setShowSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setDoctorPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = () => {
    setDoctorPhoto('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      sanitariumName,
      doctorName,
      currency,
      baseConsultationPrice: Number(baseConsultationPrice),
      baseSteamTherapyPrice: Number(baseSteamTherapyPrice),
      doctorPhoto,
    });
    
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 4000);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 p-6 space-y-6">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex justify-between items-center print:hidden">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Practice Configurations</h2>
          <p className="text-gray-500 text-sm mt-0.5">Customize default therapeutic rates and practitioner profiles</p>
        </div>
        <Settings className="w-8 h-8 text-gray-300" />
      </div>

      {/* Success Notification */}
      {showSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-900 px-4 py-3 rounded-lg text-xs font-bold flex items-center space-x-2 shadow-inner">
          <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0 animate-bounce-slow" />
          <span>Practice configurations updated and saved onto local desktop storage successfully!</span>
        </div>
      )}

      {/* Main configuration form */}
      <form onSubmit={handleSubmit} className="max-w-2xl bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        
        {/* Card Header section */}
        <div className="p-5 border-b border-gray-100 bg-emerald-50/50 flex items-center space-x-2.5">
          <Briefcase className="w-5 h-5 text-emerald-700" />
          <h3 className="font-extrabold text-emerald-950 text-sm">Practitioner Profile & Facility Details</h3>
        </div>

        {/* Card Body */}
        <div className="p-6 space-y-5 text-xs text-gray-600">
          
          {/* Facility name */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 block">Sanitarium / Clinic Facility Name *</label>
            <input
              type="text"
              required
              value={sanitariumName}
              onChange={(e) => setSanitariumName(e.target.value)}
              placeholder="e.g. Better Living Sanitarium"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Resident Physician Passport / Profile Photo */}
          <div className="space-y-2 border-t border-gray-100 pt-3">
            <label className="text-xs font-bold text-gray-500 block">Resident Physician Passport / Profile Photo</label>
            <div className="flex items-center space-x-4">
              <div className="relative w-16 h-16 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50 overflow-hidden group">
                {doctorPhoto ? (
                  <img src={doctorPhoto} className="w-full h-full object-cover" alt="Doctor" />
                ) : (
                  <div className="text-emerald-800 font-bold text-lg">
                    {doctorName ? doctorName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'DR'}
                  </div>
                )}
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-white" />
                </div>
              </div>
              <div className="flex-1">
                <div 
                  onDragOver={(e) => { e.preventDefault(); }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const file = e.dataTransfer.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => setDoctorPhoto(reader.result as string);
                      reader.readAsDataURL(file);
                    }
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className="border border-dashed border-gray-300 hover:border-emerald-500 rounded-lg p-3 text-center cursor-pointer transition-colors bg-gray-50/50 hover:bg-emerald-50/10"
                >
                  <p className="text-[11px] text-gray-500">
                    <span className="font-bold text-emerald-700">Click to upload passport</span> or drag and drop image here
                  </p>
                  <p className="text-[9px] text-gray-400 mt-0.5">JPG or PNG. (Saved in local database)</p>
                </div>
                {doctorPhoto && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="text-[10px] text-red-600 hover:text-red-800 font-bold mt-1.5 flex items-center gap-1"
                  >
                    <X className="w-3 h-3" />
                    <span>Remove Profile Photo</span>
                  </button>
                )}
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handlePhotoUpload}
                accept="image/*"
                className="hidden"
              />
            </div>
          </div>

          {/* Physician and Currency */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 block">Resident Physician Name (Doctor) *</label>
              <input
                type="text"
                required
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                placeholder="e.g. Dr. Better Living"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-semibold text-gray-800 focus:outline-none"
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 block">System Currency Symbol *</label>
              <input
                type="text"
                required
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                placeholder="e.g. KSh, $, GBP"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono font-bold text-gray-800 focus:outline-none"
              />
            </div>
          </div>

          {/* Pricing defaults */}
          <div className="border-t border-gray-100 pt-5 space-y-3">
            <h4 className="font-extrabold text-[#0a3a24] uppercase tracking-wider flex items-center space-x-1.5 text-[10px]">
              <Sliders className="w-4 h-4 text-emerald-600" />
              <span>Default Billing Rates</span>
            </h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1 bg-gray-50 p-4 rounded-xl border border-gray-200">
                <label className="text-[10px] uppercase font-bold text-gray-400 block">Default Consultation Fee ({currency})</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={baseConsultationPrice}
                  onChange={(e) => setBaseConsultationPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white font-mono font-bold text-gray-800 mt-1 focus:outline-none"
                />
                <p className="text-[10px] text-gray-400 mt-1.5">Automatically pre-filled when writing a new consultation invoice.</p>
              </div>

              <div className="space-y-1 bg-gray-50 p-4 rounded-xl border border-gray-200">
                <label className="text-[10px] uppercase font-bold text-gray-400 block">Default Steam Therapy Fee ({currency})</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={baseSteamTherapyPrice}
                  onChange={(e) => setBaseSteamTherapyPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white font-mono font-bold text-gray-800 mt-1 focus:outline-none"
                />
                <p className="text-[10px] text-gray-400 mt-1.5">Automatically pre-filled when drafting new hydrotherapy session cards.</p>
              </div>
            </div>
          </div>

          {/* Safety Statement */}
          <div className="border-t border-gray-100 pt-5 flex items-start space-x-3 text-gray-400">
            <ShieldAlert className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-[10px] leading-relaxed">
              These settings configure baseline metrics for operations. Rest assured that all configuration profiles 
              reside inside your local machine browser and are protected by absolute patient-practitioner confidentiality regulations.
            </p>
          </div>

        </div>

        {/* Footer actions block */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-sm flex items-center space-x-1.5 transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Save Configurations</span>
          </button>
        </div>

      </form>

      {/* Google Workspace Cloud Sync Card */}
      <div className="max-w-2xl bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        
        {/* Card Header */}
        <div className="p-5 border-b border-gray-100 bg-[#e8f5e9]/50 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <Cloud className="w-5 h-5 text-emerald-700" />
            <h3 className="font-extrabold text-emerald-950 text-sm">Google Workspace Integration</h3>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-[#0a3a24] uppercase">
            {isGoogleLinked ? 'Connected' : 'Offline Mode'}
          </span>
        </div>

        {/* Card Body */}
        <div className="p-6 space-y-5 text-xs text-gray-600">
          <p className="leading-relaxed">
            Link your professional Google Drive account to activate real-time exports. This enables you to sync sanitarium records, clinical charts, and apothecary stocks to <strong>Google Sheets</strong>, and write patient care waivers or botanical instructions directly to editable <strong>Google Docs</strong> files.
          </p>

          {isGoogleLinked ? (
            /* Connected state layout */
            <div className="bg-emerald-50/40 p-4 rounded-xl border border-emerald-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center space-x-3.5">
                <div className="relative flex-shrink-0">
                  {googleUser?.photoURL ? (
                    <img
                      src={googleUser.photoURL}
                      className="w-11 h-11 rounded-full border-2 border-emerald-500 shadow-sm"
                      alt={googleUser.displayName || 'Google User'}
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-emerald-600 text-white font-black flex items-center justify-center text-sm">
                      {googleUser?.displayName ? googleUser.displayName.charAt(0).toUpperCase() : 'G'}
                    </div>
                  )}
                  <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-600 border-2 border-white rounded-full flex items-center justify-center">
                    <span className="block w-1.5 h-1.5 bg-white rounded-full animate-pulse"></span>
                  </span>
                </div>
                <div>
                  <h4 className="font-extrabold text-gray-900 text-xs">{googleUser?.displayName || 'Google Account Linked'}</h4>
                  <p className="text-[10px] text-gray-400 mt-0.5 font-mono">{googleUser?.email}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={onGoogleDisconnect}
                className="px-3.5 py-2 border border-red-200 text-red-600 hover:bg-red-50 hover:text-red-800 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-sm"
              >
                Disconnect Account
              </button>
            </div>
          ) : (
            /* Offline / Disconnected state layout */
            <div className="bg-gray-50 p-5 rounded-xl border border-gray-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="space-y-1">
                <h4 className="font-bold text-gray-800 text-xs">Offline Workspace Standby</h4>
                <p className="text-[11px] text-gray-400">Your exports currently default to local text files. Connect your account to use Cloud templates.</p>
              </div>

              <button
                type="button"
                onClick={onGoogleConnect}
                className="flex items-center space-x-2.5 px-4 py-2.5 border border-gray-300 rounded-lg text-xs font-extrabold text-gray-700 bg-white hover:bg-gray-50 shadow-sm transition-all cursor-pointer"
              >
                <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 48 48">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                </svg>
                <span>Connect Google Account</span>
              </button>
            </div>
          )}

          {/* Quick guide indicators */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="flex items-start space-x-2 text-[11px] text-gray-500">
              <FileSpreadsheet className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" />
              <span><strong>Google Sheets Ready</strong>: Active tables (Patients Directory, Ledger Accounts, Apothecary) sync directly to new worksheets.</span>
            </div>
            <div className="flex items-start space-x-2 text-[11px] text-gray-500">
              <FileText className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
              <span><strong>Google Docs Ready</strong>: Generate pre-formatted hyperthermia waivers or botanical dosage cards inside your Cloud documents.</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
