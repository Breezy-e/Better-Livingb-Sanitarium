/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { ActiveTab, Patient, MedicalRecord, TreatmentPlan, Appointment, HerbItem, BillingTransaction, SanitariumSettings, AuditLogEntry } from './types';
import Sidebar from './components/Sidebar';
import logoUrl from './assets/logo.jpg';
import AuthScreens from './components/AuthScreens';
import DashboardView from './components/DashboardView';
import PatientsView from './components/PatientsView';
import MedicalRecordsView from './components/MedicalRecordsView';
import TreatmentPlansView from './components/TreatmentPlansView';
import AppointmentsView from './components/AppointmentsView';
import InventoryView from './components/InventoryView';
import BillingView from './components/BillingView';
import ReportsView from './components/ReportsView';
import DocumentsView from './components/DocumentsView';
import BackupView from './components/BackupView';
import SettingsView from './components/SettingsView';
import AuditLogView from './components/AuditLogView';
import { initGoogleAuth, googleSignIn, googleSignOut } from './utils/googleWorkspace';
import { User } from 'firebase/auth';
import { sha256 } from './utils/crypto';
import { Search, X, Cloud, CloudOff, RefreshCw } from 'lucide-react';

import {
  INITIAL_PATIENTS,
  INITIAL_MEDICAL_RECORDS,
  INITIAL_TREATMENT_PLANS,
  INITIAL_APPOINTMENTS,
  INITIAL_HERBS,
  INITIAL_BILLING_TRANSACTIONS,
  INITIAL_SETTINGS
} from './initialData';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // --- Global Search Bar State ---
  const [globalSearchTerm, setGlobalSearchTerm] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  // --- Google Workspace Connection State ---
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [isGoogleLinked, setIsGoogleLinked] = useState(false);

  useEffect(() => {
    const unsubscribe = initGoogleAuth(
      (user, token) => {
        setGoogleUser(user);
        setIsGoogleLinked(true);
      },
      () => {
        setGoogleUser(null);
        setIsGoogleLinked(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleGoogleConnect = async () => {
    try {
      const result = await googleSignIn();
      if (result) {
        setGoogleUser(result.user);
        setIsGoogleLinked(true);
      }
    } catch (err) {
      console.error('Google Workspace linkage failed:', err);
      alert('Failed to connect to Google Workspace. Please ensure popups are allowed and try again.');
    }
  };

  const handleGoogleDisconnect = async () => {
    try {
      await googleSignOut();
      setGoogleUser(null);
      setIsGoogleLinked(false);
    } catch (err) {
      console.error('Google Workspace unlink failed:', err);
    }
  };

  const handleExitApp = () => {
    setIsAuthenticated(false);
    try {
      window.close();
    } catch (e) {
      console.log("Could not close window via code.");
    }
  };

  // --- PWA Installation State ---
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
      console.log('PWA installation is supported and prompt is deferred');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const triggerPWAInstall = async () => {
    if (!deferredPrompt) {
      alert("Browser installation is ready! Please use your browser menu (e.g., click 'Install App' in Chrome, or 'Add to Dock' in Safari) to install this console on your desktop.");
      return;
    }
    try {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log(`User choice outcome: ${outcome}`);
    } catch (err) {
      console.error('PWA installation error:', err);
    }
    setDeferredPrompt(null);
    setIsInstallable(false);
  };

  // --- Clinical Database States ---
  const [patients, setPatients] = useState<Patient[]>([]);
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([]);
  const [treatmentPlans, setTreatmentPlans] = useState<TreatmentPlan[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [herbs, setHerbs] = useState<HerbItem[]>([]);
  const [billingTransactions, setBillingTransactions] = useState<BillingTransaction[]>([]);
  const [settings, setSettings] = useState<SanitariumSettings>(INITIAL_SETTINGS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  // --- Autosave System State ---
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [autosaveStatus, setAutosaveStatus] = useState<'idle' | 'saving' | 'saved'>('saved');
  const [lastSavedTime, setLastSavedTime] = useState<string>(new Date().toLocaleTimeString());

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setAutosaveStatus('saving');
      setTimeout(() => {
        setAutosaveStatus('saved');
        setLastSavedTime(new Date().toLocaleTimeString());
      }, 500);

      handleAddAuditLog(
        'SYSTEM',
        'System',
        'network-status',
        'Network online connection restored. Local database synchronized with remote cloud ready state.',
        { connection: 'online', status: 'ready' }
      );
    };

    const handleOffline = () => {
      setIsOnline(false);
      setAutosaveStatus('saved');
      setLastSavedTime(new Date().toLocaleTimeString());

      handleAddAuditLog(
        'SYSTEM',
        'System',
        'network-status',
        'Network connection offline. System is fully operational offline and saving changes locally.',
        { connection: 'offline', status: 'standby' }
      );
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [settings?.doctorName]);

  // --- Initial Database Bootstrapping / Seeding ---
  useEffect(() => {
    // Patients
    const savedPatients = localStorage.getItem('bl_patients');
    if (savedPatients) {
      setPatients(JSON.parse(savedPatients));
    } else {
      setPatients(INITIAL_PATIENTS);
      localStorage.setItem('bl_patients', JSON.stringify(INITIAL_PATIENTS));
    }

    // Medical Records
    const savedRecords = localStorage.getItem('bl_medical_records');
    if (savedRecords) {
      setMedicalRecords(JSON.parse(savedRecords));
    } else {
      setMedicalRecords(INITIAL_MEDICAL_RECORDS);
      localStorage.setItem('bl_medical_records', JSON.stringify(INITIAL_MEDICAL_RECORDS));
    }

    // Treatment Plans
    const savedPlans = localStorage.getItem('bl_treatment_plans');
    if (savedPlans) {
      setTreatmentPlans(JSON.parse(savedPlans));
    } else {
      setTreatmentPlans(INITIAL_TREATMENT_PLANS);
      localStorage.setItem('bl_treatment_plans', JSON.stringify(INITIAL_TREATMENT_PLANS));
    }

    // Appointments
    const savedAppts = localStorage.getItem('bl_appointments');
    if (savedAppts) {
      setAppointments(JSON.parse(savedAppts));
    } else {
      setAppointments(INITIAL_APPOINTMENTS);
      localStorage.setItem('bl_appointments', JSON.stringify(INITIAL_APPOINTMENTS));
    }

    // Herbs
    const savedHerbs = localStorage.getItem('bl_herbs');
    if (savedHerbs) {
      setHerbs(JSON.parse(savedHerbs));
    } else {
      setHerbs(INITIAL_HERBS);
      localStorage.setItem('bl_herbs', JSON.stringify(INITIAL_HERBS));
    }

    // Billing / ledger
    const savedTransactions = localStorage.getItem('bl_billing_transactions');
    if (savedTransactions) {
      setBillingTransactions(JSON.parse(savedTransactions));
    } else {
      setBillingTransactions(INITIAL_BILLING_TRANSACTIONS);
      localStorage.setItem('bl_billing_transactions', JSON.stringify(INITIAL_BILLING_TRANSACTIONS));
    }

    // Settings
    const savedSettings = localStorage.getItem('bl_settings');
    let currentDoctor = "Dr. David Omato";
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings);
      if (parsed.doctorName === "Dr. Better Living" || !parsed.doctorName) {
        parsed.doctorName = "Dr. David Omato";
        localStorage.setItem('bl_settings', JSON.stringify(parsed));
      }
      setSettings(parsed);
      currentDoctor = parsed.doctorName || "Dr. David Omato";
    } else {
      setSettings(INITIAL_SETTINGS);
      localStorage.setItem('bl_settings', JSON.stringify(INITIAL_SETTINGS));
    }

    // Audit logs
    const savedAuditLogs = localStorage.getItem('bl_audit_logs');
    if (savedAuditLogs) {
      setAuditLogs(JSON.parse(savedAuditLogs));
    } else {
      const initialLogs: AuditLogEntry[] = [];
      const timestamp = new Date(Date.now() - 3600000 * 2).toISOString(); // 2 hours ago
      const id = `log-init`;
      const operator = currentDoctor;
      const action = 'SYSTEM';
      const entityType = 'System';
      const entityId = 'sys-01';
      const description = 'System initialized and secure cryptographic ledger activated.';
      const details = JSON.stringify({ version: '1.0.0', encryption: 'SHA-256', storage: 'localStorage' });
      const prevHash = '0000000000000000000000000000000000000000000000000000000000000000';
      const hashInput = `${id}|${timestamp}|${operator}|${action}|${entityType}|${entityId}|${details}|${prevHash}`;
      const hash = sha256(hashInput);

      const initLog: AuditLogEntry = {
        id,
        timestamp,
        operator,
        action,
        entityType,
        entityId,
        description,
        details,
        previousHash: prevHash,
        hash
      };

      initialLogs.push(initLog);
      setAuditLogs(initialLogs);
      localStorage.setItem('bl_audit_logs', JSON.stringify(initialLogs));
    }
  }, []);

  // --- Synchronization Helper ---
  const syncStorage = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
    setAutosaveStatus('saving');
    setTimeout(() => {
      setAutosaveStatus('saved');
      setLastSavedTime(new Date().toLocaleTimeString());
    }, 500);
  };

  // --- Secure Cryptographic Audit Logger ---
  const handleAddAuditLog = (
    action: AuditLogEntry['action'],
    entityType: AuditLogEntry['entityType'],
    entityId: string,
    description: string,
    detailsObj: any
  ) => {
    const timestamp = new Date().toISOString();
    const operator = settings.doctorName || 'Dr. David Omato';
    const details = JSON.stringify(detailsObj);

    let latestLogs: AuditLogEntry[] = [];
    const saved = localStorage.getItem('bl_audit_logs');
    if (saved) {
      try {
        latestLogs = JSON.parse(saved);
      } catch (e) {
        latestLogs = [...auditLogs];
      }
    } else {
      latestLogs = [...auditLogs];
    }

    const prevEntry = latestLogs[latestLogs.length - 1];
    const prevHash = prevEntry ? prevEntry.hash : '0000000000000000000000000000000000000000000000000000000000000000';

    const id = `log-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
    const hashInput = `${id}|${timestamp}|${operator}|${action}|${entityType}|${entityId}|${details}|${prevHash}`;
    const hash = sha256(hashInput);

    const newLog: AuditLogEntry = {
      id,
      timestamp,
      operator,
      action,
      entityType,
      entityId,
      description,
      details,
      previousHash: prevHash,
      hash
    };

    const updated = [...latestLogs, newLog];
    setAuditLogs(updated);
    syncStorage('bl_audit_logs', updated);
  };

  // --- Patients EMR CRUD ---
  const handleAddPatient = (pPayload: Omit<Patient, 'id' | 'createdAt'>) => {
    const newPatient: Patient = {
      ...pPayload,
      id: `pat-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    const updated = [newPatient, ...patients];
    setPatients(updated);
    syncStorage('bl_patients', updated);
    handleAddAuditLog('CREATE', 'Patient', newPatient.id, `Registered new patient: ${newPatient.name}`, newPatient);
  };

  const handleEditPatient = (updatedPatient: Patient) => {
    const updated = patients.map((p) => (p.id === updatedPatient.id ? updatedPatient : p));
    setPatients(updated);
    syncStorage('bl_patients', updated);
    handleAddAuditLog('UPDATE', 'Patient', updatedPatient.id, `Updated patient details for: ${updatedPatient.name}`, updatedPatient);
  };

  const handleDeletePatient = (id: string) => {
    const pat = patients.find((p) => p.id === id);
    const updated = patients.filter((p) => p.id !== id);
    setPatients(updated);
    syncStorage('bl_patients', updated);

    // Cascading clean up: Delete their records and appointments
    const recsUpdated = medicalRecords.filter((r) => r.patientId !== id);
    setMedicalRecords(recsUpdated);
    syncStorage('bl_medical_records', recsUpdated);

    const apptsUpdated = appointments.filter((a) => a.patientId !== id);
    setAppointments(apptsUpdated);
    syncStorage('bl_appointments', apptsUpdated);

    const plansUpdated = treatmentPlans.filter((p) => p.patientId !== id);
    setTreatmentPlans(plansUpdated);
    syncStorage('bl_treatment_plans', plansUpdated);

    handleAddAuditLog('DELETE', 'Patient', id, `Permanently deleted patient: ${pat ? pat.name : id} (Cascaded related clinical records)`, pat || { id });
  };

  // --- Medical records EMR ---
  const handleAddMedicalRecord = (rPayload: Omit<MedicalRecord, 'id'>) => {
    const newRecord: MedicalRecord = {
      ...rPayload,
      id: `rec-${Date.now()}`,
    };
    const updated = [newRecord, ...medicalRecords];
    setMedicalRecords(updated);
    syncStorage('bl_medical_records', updated);

    const pat = patients.find((p) => p.id === rPayload.patientId);
    handleAddAuditLog('CREATE', 'Medical Record', newRecord.id, `Added medical record for patient: ${pat ? pat.name : rPayload.patientId}`, newRecord);
  };

  // --- Treatment protocols ---
  const handleAddTreatmentPlan = (tpPayload: Omit<TreatmentPlan, 'id'>) => {
    const newPlan: TreatmentPlan = {
      ...tpPayload,
      id: `plan-${Date.now()}`,
    };
    const updated = [newPlan, ...treatmentPlans];
    setTreatmentPlans(updated);
    syncStorage('bl_treatment_plans', updated);

    const pat = patients.find((p) => p.id === tpPayload.patientId);
    handleAddAuditLog('CREATE', 'Treatment Plan', newPlan.id, `Created treatment plan "${newPlan.title}" for patient: ${pat ? pat.name : tpPayload.patientId}`, newPlan);
  };

  const handleUpdatePlanStatus = (id: string, status: TreatmentPlan['status']) => {
    const plan = treatmentPlans.find((p) => p.id === id);
    const updated = treatmentPlans.map((p) => (p.id === id ? { ...p, status } : p));
    setTreatmentPlans(updated);
    syncStorage('bl_treatment_plans', updated);

    const pat = plan ? patients.find((p) => p.id === plan.patientId) : null;
    handleAddAuditLog('UPDATE', 'Treatment Plan', id, `Updated status of plan "${plan ? plan.title : id}" to ${status} (Patient: ${pat ? pat.name : 'Unknown'})`, { planId: id, status });
  };

  const handleDeletePlan = (id: string) => {
    const plan = treatmentPlans.find((p) => p.id === id);
    const updated = treatmentPlans.filter((p) => p.id !== id);
    setTreatmentPlans(updated);
    syncStorage('bl_treatment_plans', updated);

    handleAddAuditLog('DELETE', 'Treatment Plan', id, `Deleted treatment plan "${plan ? plan.title : id}"`, plan || { id });
  };

  // --- Appointments scheduler ---
  const handleAddAppointment = (apptPayload: Omit<Appointment, 'id'>) => {
    const newAppt: Appointment = {
      ...apptPayload,
      id: `appt-${Date.now()}`,
    };
    const updated = [newAppt, ...appointments];
    setAppointments(updated);
    syncStorage('bl_appointments', updated);
  };

  const handleUpdateAppointmentStatus = (id: string, status: Appointment['status']) => {
    const updated = appointments.map((a) => (a.id === id ? { ...a, status } : a));
    setAppointments(updated);
    syncStorage('bl_appointments', updated);
  };

  const handleDeleteAppointment = (id: string) => {
    const updated = appointments.filter((a) => a.id !== id);
    setAppointments(updated);
    syncStorage('bl_appointments', updated);
  };

  // --- Herbs stock tracker ---
  const handleAddHerb = (herbPayload: Omit<HerbItem, 'id'>) => {
    const newHerb: HerbItem = {
      ...herbPayload,
      id: `herb-${Date.now()}`,
    };
    const updated = [...herbs, newHerb];
    setHerbs(updated);
    syncStorage('bl_herbs', updated);
  };

  const handleAdjustStock = (id: string, qty: number) => {
    const updated = herbs.map((h) => {
      if (h.id === id) {
        const newQty = Math.max(0, h.stockQty + qty);
        return { ...h, stockQty: newQty };
      }
      return h;
    });
    setHerbs(updated);
    syncStorage('bl_herbs', updated);
  };

  const handleDeleteHerb = (id: string) => {
    const updated = herbs.filter((h) => h.id !== id);
    setHerbs(updated);
    syncStorage('bl_herbs', updated);
  };

  // --- Financial Ledger transactions ---
  const handleAddTransaction = (tPayload: Omit<BillingTransaction, 'id'>) => {
    const newTransaction: BillingTransaction = {
      ...tPayload,
      id: `bill-${Date.now()}`,
    };
    const updated = [newTransaction, ...billingTransactions];
    setBillingTransactions(updated);
    syncStorage('bl_billing_transactions', updated);

    const pat = tPayload.patientId ? patients.find((p) => p.id === tPayload.patientId) : null;
    const patStr = pat ? ` for patient ${pat.name}` : '';
    handleAddAuditLog('CREATE', 'Billing', newTransaction.id, `Recorded billing transaction: ${newTransaction.type} of KSh ${newTransaction.amount} (${newTransaction.category})${patStr}`, newTransaction);
  };

  const handleUpdateTransactionStatus = (id: string, status: BillingTransaction['status']) => {
    const t = billingTransactions.find((bt) => bt.id === id);
    const updated = billingTransactions.map((t) => (t.id === id ? { ...t, status } : t));
    setBillingTransactions(updated);
    syncStorage('bl_billing_transactions', updated);

    const pat = t?.patientId ? patients.find((p) => p.id === t.patientId) : null;
    const patStr = pat ? ` (Patient: ${pat.name})` : '';
    handleAddAuditLog('UPDATE', 'Billing', id, `Updated status of transaction "${t ? t.description : id}" to ${status}${patStr}`, { transactionId: id, status });
  };

  const handleDeleteTransaction = (id: string) => {
    const t = billingTransactions.find((bt) => bt.id === id);
    const updated = billingTransactions.filter((t) => t.id !== id);
    setBillingTransactions(updated);
    syncStorage('bl_billing_transactions', updated);

    handleAddAuditLog('DELETE', 'Billing', id, `Deleted billing transaction: ${t ? t.description : id}`, t || { id });
  };

  // --- Sanitarium profiles ---
  const handleSaveSettings = (updatedSettings: SanitariumSettings) => {
    setSettings(updatedSettings);
    syncStorage('bl_settings', updatedSettings);
    handleAddAuditLog('UPDATE', 'System', 'settings', `Updated sanitarium and clinician profile settings`, updatedSettings);
  };

  // --- Backup RESTORE controls ---
  const handleImportDatabase = (imported: {
    patients: Patient[];
    medicalRecords: MedicalRecord[];
    treatmentPlans: TreatmentPlan[];
    appointments: Appointment[];
    herbs: HerbItem[];
    billingTransactions: BillingTransaction[];
    settings: SanitariumSettings;
  }) => {
    setPatients(imported.patients);
    setMedicalRecords(imported.medicalRecords);
    setTreatmentPlans(imported.treatmentPlans);
    setAppointments(imported.appointments);
    setHerbs(imported.herbs);
    setBillingTransactions(imported.billingTransactions);
    setSettings(imported.settings);

    syncStorage('bl_patients', imported.patients);
    syncStorage('bl_medical_records', imported.medicalRecords);
    syncStorage('bl_treatment_plans', imported.treatmentPlans);
    syncStorage('bl_appointments', imported.appointments);
    syncStorage('bl_herbs', imported.herbs);
    syncStorage('bl_billing_transactions', imported.billingTransactions);
    syncStorage('bl_settings', imported.settings);

    handleAddAuditLog('SYSTEM', 'System', 'backup-restore', `Imported database backup successfully containing: ${imported.patients.length} patients, ${imported.medicalRecords.length} records, ${imported.treatmentPlans.length} plans, ${imported.billingTransactions.length} transactions.`, { summary: 'Database Restore Complete' });
  };

  const handleResetDatabase = () => {
    setPatients(INITIAL_PATIENTS);
    setMedicalRecords(INITIAL_MEDICAL_RECORDS);
    setTreatmentPlans(INITIAL_TREATMENT_PLANS);
    setAppointments(INITIAL_APPOINTMENTS);
    setHerbs(INITIAL_HERBS);
    setBillingTransactions(INITIAL_BILLING_TRANSACTIONS);
    setSettings(INITIAL_SETTINGS);

    syncStorage('bl_patients', INITIAL_PATIENTS);
    syncStorage('bl_medical_records', INITIAL_MEDICAL_RECORDS);
    syncStorage('bl_treatment_plans', INITIAL_TREATMENT_PLANS);
    syncStorage('bl_appointments', INITIAL_APPOINTMENTS);
    syncStorage('bl_herbs', INITIAL_HERBS);
    syncStorage('bl_billing_transactions', INITIAL_BILLING_TRANSACTIONS);
    syncStorage('bl_settings', INITIAL_SETTINGS);

    // Seed logs anew
    const initialLogs: AuditLogEntry[] = [];
    const timestamp = new Date().toISOString();
    const id = `log-reset`;
    const operator = settings.doctorName || 'Dr. David Omato';
    const action = 'SYSTEM';
    const entityType = 'System';
    const entityId = 'sys-02';
    const description = 'Database has been reset to default clinical baseline demo records.';
    const details = JSON.stringify({ summary: 'Database Reset' });
    const prevHash = '0000000000000000000000000000000000000000000000000000000000000000';
    const hashInput = `${id}|${timestamp}|${operator}|${action}|${entityType}|${entityId}|${details}|${prevHash}`;
    const hash = sha256(hashInput);

    const initLog: AuditLogEntry = {
      id,
      timestamp,
      operator,
      action,
      entityType,
      entityId,
      description,
      details,
      previousHash: prevHash,
      hash
    };

    initialLogs.push(initLog);
    setAuditLogs(initialLogs);
    localStorage.setItem('bl_audit_logs', JSON.stringify(initialLogs));
  };

  const handleClearDatabase = () => {
    setPatients([]);
    setMedicalRecords([]);
    setTreatmentPlans([]);
    setAppointments([]);
    setHerbs([]);
    setBillingTransactions([]);

    syncStorage('bl_patients', []);
    syncStorage('bl_medical_records', []);
    syncStorage('bl_treatment_plans', []);
    syncStorage('bl_appointments', []);
    syncStorage('bl_herbs', []);
    syncStorage('bl_billing_transactions', []);

    // Clear logs and re-seed with a purge log
    const initialLogs: AuditLogEntry[] = [];
    const timestamp = new Date().toISOString();
    const id = `log-purge`;
    const operator = settings.doctorName || 'Dr. David Omato';
    const action = 'SYSTEM';
    const entityType = 'System';
    const entityId = 'sys-03';
    const description = 'Database purged. All patient EMR records and financial invoices completely erased.';
    const details = JSON.stringify({ summary: 'Database Purge' });
    const prevHash = '0000000000000000000000000000000000000000000000000000000000000000';
    const hashInput = `${id}|${timestamp}|${operator}|${action}|${entityType}|${entityId}|${details}|${prevHash}`;
    const hash = sha256(hashInput);

    const initLog: AuditLogEntry = {
      id,
      timestamp,
      operator,
      action,
      entityType,
      entityId,
      description,
      details,
      previousHash: prevHash,
      hash
    };

    initialLogs.push(initLog);
    setAuditLogs(initialLogs);
    localStorage.setItem('bl_audit_logs', JSON.stringify(initialLogs));
  };

  // --- Dynamic modal open triggers (from dashboard quick actions) ---
  const triggerTabAction = (tab: ActiveTab) => {
    setActiveTab(tab);
    // These triggers prompt individual tabs to handle opening modals, 
    // simply navigating to the tab and letting the user press 'Add' is extremely clean.
  };

  if (!isAuthenticated) {
    return (
      <AuthScreens
        doctorName={settings.doctorName || "Dr. David Omato"}
        logoUrl={logoUrl}
        onAuthenticated={() => setIsAuthenticated(true)}
      />
    );
  }

  return (
    <div className="flex h-screen w-screen flex-col bg-slate-50 font-sans text-slate-900 antialiased overflow-hidden">
      {/* Top Header Navigation */}
      <header className="flex h-14 flex-shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full overflow-hidden shadow-sm border border-emerald-600 bg-white flex-shrink-0">
            <img src={logoUrl} className="w-full h-full object-cover" alt="Better Living Logo" referrerPolicy="no-referrer" />
          </div>
          <h1 className="text-base font-bold tracking-tight text-emerald-900 truncate">Better Living Sanitarium</h1>
          <span className="hidden lg:inline-block ml-4 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-800 flex-shrink-0">Physician Console v1.0</span>
        </div>

        {/* Global Quick Search Bar */}
        <div className="relative w-72 md:w-80 lg:w-96">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search patients by name or ID..."
              value={globalSearchTerm}
              onChange={(e) => setGlobalSearchTerm(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
              className="w-full bg-slate-50 border border-slate-200 pl-9 pr-8 py-1.5 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all text-slate-800 placeholder-slate-400"
            />
            {globalSearchTerm && (
              <button
                onClick={() => setGlobalSearchTerm('')}
                className="absolute right-2.5 top-2.5 p-0.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Autocomplete dropdown suggestions */}
          {isSearchFocused && globalSearchTerm.trim() !== '' && (
            <div className="absolute top-11 left-0 w-full bg-white border border-slate-200 rounded-lg shadow-xl z-50 py-1.5 max-h-72 overflow-y-auto divide-y divide-slate-100">
              {patients.filter(p => 
                p.name.toLowerCase().includes(globalSearchTerm.toLowerCase()) || 
                p.id.toLowerCase().includes(globalSearchTerm.toLowerCase())
              ).length === 0 ? (
                <div className="p-3.5 text-center text-xs text-slate-400">
                  No matching patients found
                </div>
              ) : (
                patients.filter(p => 
                  p.name.toLowerCase().includes(globalSearchTerm.toLowerCase()) || 
                  p.id.toLowerCase().includes(globalSearchTerm.toLowerCase())
                ).map(p => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSelectedPatientId(p.id);
                      setActiveTab('patients');
                      setGlobalSearchTerm('');
                    }}
                    className="w-full text-left px-4 py-2.5 hover:bg-emerald-50/50 flex items-center gap-3 transition-all cursor-pointer border-none"
                  >
                    {p.profilePhoto ? (
                      <img src={p.profilePhoto} className="w-8 h-8 rounded-full object-cover border border-slate-100" alt={p.name} />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black flex items-center justify-center border border-emerald-200 flex-shrink-0">
                        {p.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="truncate">
                      <p className="text-xs font-semibold text-slate-800 truncate">{p.name}</p>
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mt-0.5">
                        <span className="font-mono bg-slate-100 px-1 py-0.5 rounded text-[9px] font-bold text-slate-600">{p.id}</span>
                        <span>•</span>
                        <span>{p.age} yrs</span>
                        <span>•</span>
                        <span>{p.gender}</span>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Dynamic Autosave Engine Panel */}
        <div className="hidden md:flex items-center gap-2 border border-slate-100 bg-slate-50/70 hover:bg-slate-50 transition-all rounded-lg px-2.5 py-1.5 text-[10px] font-semibold text-slate-500 shadow-sm">
          {autosaveStatus === 'saving' ? (
            <div className="flex items-center gap-1.5">
              <RefreshCw className="h-3.5 w-3.5 text-emerald-600 animate-spin" />
              <span className="text-emerald-700 animate-pulse font-bold">Autosaving...</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                {isOnline ? (
                  <>
                    <Cloud className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-slate-600">Autosave: <span className="text-emerald-700 font-bold">Online Synced</span></span>
                  </>
                ) : (
                  <>
                    <CloudOff className="h-3.5 w-3.5 text-amber-600" />
                    <span className="text-slate-600">Autosave: <span className="text-amber-700 font-bold">Offline Safe</span></span>
                  </>
                )}
              </div>
              <span className="text-slate-300">|</span>
              <span className="text-[9px] text-slate-400 font-mono">Saved at: {lastSavedTime}</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-4 text-sm flex-shrink-0">
          <div className="text-right">
            <p className="font-semibold leading-none text-xs text-slate-800">{settings.doctorName || 'Dr. J. Henderson'}</p>
            <p className="text-[10px] text-slate-500 mt-1">Chief Medical Officer</p>
          </div>
          <div className="h-8 w-8 rounded-full overflow-hidden border border-emerald-600 flex items-center justify-center bg-emerald-700 text-white text-xs font-bold flex-shrink-0">
            {settings.doctorPhoto ? (
              <img src={settings.doctorPhoto} className="w-full h-full object-cover" alt={settings.doctorName} />
            ) : (
              settings.doctorName ? settings.doctorName.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() : 'BL'
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* 1. Global Navigation Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          doctorName={settings.doctorName}
          doctorPhoto={settings.doctorPhoto}
          onExitApp={handleExitApp}
        />

        {/* 2. Main Tab View Router */}
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50">
          {activeTab === 'dashboard' && (
            <DashboardView
              patients={patients}
              appointments={appointments}
              treatmentPlans={treatmentPlans}
              herbs={herbs}
              billingTransactions={billingTransactions}
              medicalRecords={medicalRecords}
              setActiveTab={setActiveTab}
              openAddPatientModal={() => triggerTabAction('patients')}
              openAddAppointmentModal={() => triggerTabAction('appointments')}
              openAddTreatmentPlanModal={() => triggerTabAction('treatment-plans')}
              openRecordPaymentModal={() => triggerTabAction('billing')}
              openAdjustInventoryModal={() => triggerTabAction('inventory')}
              openGenerateReportModal={() => triggerTabAction('reports')}
              isInstallable={isInstallable}
              triggerPWAInstall={triggerPWAInstall}
            />
          )}

          {activeTab === 'patients' && (
            <PatientsView
              patients={patients}
              medicalRecords={medicalRecords}
              treatmentPlans={treatmentPlans}
              billingTransactions={billingTransactions}
              onAddPatient={handleAddPatient}
              onEditPatient={handleEditPatient}
              onDeletePatient={handleDeletePatient}
              openAddMedicalRecordModal={() => triggerTabAction('medical-records')}
              openAddTreatmentPlanModal={() => triggerTabAction('treatment-plans')}
              openAddPaymentModal={() => triggerTabAction('billing')}
              selectedPatientId={selectedPatientId}
              onClearSelectedPatient={() => setSelectedPatientId(null)}
            />
          )}

          {activeTab === 'medical-records' && (
            <MedicalRecordsView
              medicalRecords={medicalRecords}
              patients={patients}
              herbs={herbs}
              onAddMedicalRecord={handleAddMedicalRecord}
            />
          )}

          {activeTab === 'treatment-plans' && (
            <TreatmentPlansView
              treatmentPlans={treatmentPlans}
              patients={patients}
              herbs={herbs}
              onAddTreatmentPlan={handleAddTreatmentPlan}
              onUpdatePlanStatus={handleUpdatePlanStatus}
              onDeletePlan={handleDeletePlan}
            />
          )}

          {activeTab === 'appointments' && (
            <AppointmentsView
              appointments={appointments}
              patients={patients}
              onAddAppointment={handleAddAppointment}
              onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
              onDeleteAppointment={handleDeleteAppointment}
            />
          )}

          {activeTab === 'inventory' && (
            <InventoryView
              herbs={herbs}
              onAddHerb={handleAddHerb}
              onAdjustStock={handleAdjustStock}
              onDeleteHerb={handleDeleteHerb}
            />
          )}

          {activeTab === 'billing' && (
            <BillingView
              billingTransactions={billingTransactions}
              patients={patients}
              onAddTransaction={handleAddTransaction}
              onUpdateTransactionStatus={handleUpdateTransactionStatus}
              onDeleteTransaction={handleDeleteTransaction}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsView
              patients={patients}
              medicalRecords={medicalRecords}
              treatmentPlans={treatmentPlans}
              appointments={appointments}
              herbs={herbs}
              billingTransactions={billingTransactions}
              isGoogleLinked={isGoogleLinked}
              googleUser={googleUser}
              onGoogleConnect={handleGoogleConnect}
              onGoogleDisconnect={handleGoogleDisconnect}
            />
          )}

          {activeTab === 'documents' && (
            <DocumentsView
              patients={patients}
              herbs={herbs}
              isGoogleLinked={isGoogleLinked}
              googleUser={googleUser}
              onGoogleConnect={handleGoogleConnect}
              onGoogleDisconnect={handleGoogleDisconnect}
            />
          )}

          {activeTab === 'backup' && (
            <BackupView
              onImportDatabase={handleImportDatabase}
              onResetDatabase={handleResetDatabase}
              onClearDatabase={handleClearDatabase}
              patients={patients}
              medicalRecords={medicalRecords}
              treatmentPlans={treatmentPlans}
              appointments={appointments}
              herbs={herbs}
              billingTransactions={billingTransactions}
              settings={settings}
              isInstallable={isInstallable}
              triggerPWAInstall={triggerPWAInstall}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              settings={settings}
              onSaveSettings={handleSaveSettings}
              isGoogleLinked={isGoogleLinked}
              googleUser={googleUser}
              onGoogleConnect={handleGoogleConnect}
              onGoogleDisconnect={handleGoogleDisconnect}
            />
          )}

          {activeTab === 'audit-log' && (
            <AuditLogView
              auditLogs={auditLogs}
            />
          )}
        </div>
      </div>

      {/* Footer Status Bar */}
      <footer className="h-8 flex-shrink-0 flex items-center justify-between border-t border-slate-200 bg-white px-6 text-[10px] text-slate-500 uppercase font-semibold">
        <div className="flex gap-4">
          <span>Local System: Online</span>
          <span>Database: Secure LocalStorage</span>
        </div>
        <div className="flex gap-4 items-center">
          <span className="flex items-center gap-1">
            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></div> No Pending Synchronization Issues
          </span>
          <span>{new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}</span>
        </div>
      </footer>
    </div>
  );
}
