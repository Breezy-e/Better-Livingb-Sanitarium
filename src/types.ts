/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  phone: string;
  email: string;
  address: string;
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  medicalHistory: string; // Known allergies, chronic conditions, etc.
  createdAt: string;
  profilePhoto?: string; // base64 encoded photo
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  date: string;
  symptoms: string;
  bloodPressure: string; // e.g. "120/80"
  pulse: number; // bpm
  temperature: number; // °C
  diagnosis: string;
  prescribedRemedies: string; // Herbal decoctions, powders, etc.
  steamTherapyNotes: string; // Duration, herbs added to steam generator, temperature level
  notes: string;
}

export interface SteamTherapyConfig {
  durationMinutes: number;
  temperatureLevel: 'Low' | 'Medium' | 'High';
  herbsUsed: string[];
}

export interface TreatmentPlan {
  id: string;
  patientId: string;
  title: string;
  description: string;
  herbalRemedies: {
    herbId: string;
    dosage: string; // e.g., "1 cup morning/evening"
  }[];
  steamTherapy: SteamTherapyConfig;
  startDate: string;
  endDate: string;
  status: 'Active' | 'Completed' | 'Suspended';
}

export interface Appointment {
  id: string;
  patientId: string;
  date: string;
  time: string; // e.g., "09:00 AM"
  purpose: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Cancelled';
}

export interface HerbItem {
  id: string;
  name: string;
  scientificName?: string;
  stockQty: number; // in unit
  minQty: number; // threshold for "Low" status
  unit: string; // e.g., "Kg", "Pcs", "Liters"
  pricePerUnit: number; // in KSh
}

export interface BillingTransaction {
  id: string;
  patientId?: string; // Optional if general expense
  type: 'Income' | 'Expense';
  category: string; // Treatment, Herbs, Steam Therapy, Consultation, Utilities, Supplies
  amount: number;
  date: string;
  description: string;
  status: 'Paid' | 'Pending';
}

export interface SanitariumSettings {
  sanitariumName: string;
  doctorName: string;
  currency: string;
  baseConsultationPrice: number;
  baseSteamTherapyPrice: number;
  doctorPhoto?: string; // base64 encoded photo
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  operator: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'SYSTEM';
  entityType: 'Patient' | 'Medical Record' | 'Treatment Plan' | 'Billing' | 'System';
  entityId: string;
  description: string;
  details: string; // JSON string or text representation of changes/state
  previousHash: string;
  hash: string;
}

export type ActiveTab =
  | 'dashboard'
  | 'patients'
  | 'medical-records'
  | 'treatment-plans'
  | 'appointments'
  | 'inventory'
  | 'billing'
  | 'reports'
  | 'documents'
  | 'backup'
  | 'settings'
  | 'audit-log';
