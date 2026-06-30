/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Patient, MedicalRecord, TreatmentPlan, Appointment, HerbItem, BillingTransaction, SanitariumSettings } from './types';

export const INITIAL_SETTINGS: SanitariumSettings = {
  sanitariumName: "Better Living Sanitarium",
  doctorName: "Dr. David Omato",
  currency: "KSh",
  baseConsultationPrice: 1500,
  baseSteamTherapyPrice: 2500,
};

export const INITIAL_PATIENTS: Patient[] = [
  {
    id: "pat-1",
    name: "Peter Mwangi",
    age: 48,
    gender: "Male",
    phone: "0712 345678",
    email: "peter.mwangi@example.com",
    address: "Nairobi, Kilimani Estate",
    emergencyContact: {
      name: "Lucy Mwangi",
      relationship: "Spouse",
      phone: "0722 987654",
    },
    medicalHistory: "Diagnosed with Type 2 Diabetes 3 years ago. Prefers dietary management and herbal support over synthetic medicine.",
    createdAt: "2026-05-01",
  },
  {
    id: "pat-2",
    name: "Grace Wanjiku",
    age: 55,
    gender: "Female",
    phone: "0723 456789",
    email: "grace.wanjiku@example.com",
    address: "Limuru, Kiambu County",
    emergencyContact: {
      name: "David Kiarie",
      relationship: "Son",
      phone: "0733 111222",
    },
    medicalHistory: "History of mild hypertension. Responds well to lavender-infused steam therapy and garlic supplementation.",
    createdAt: "2026-05-10",
  },
  {
    id: "pat-3",
    name: "James Otieno",
    age: 62,
    gender: "Male",
    phone: "0734 567890",
    email: "james.otieno@example.com",
    address: "Kisumu, Milimani",
    emergencyContact: {
      name: "Sarah Otieno",
      relationship: "Daughter",
      phone: "0711 333444",
    },
    medicalHistory: "Chronic osteoarthritis in both knees. Severe joint pain in cold weather. Responds nicely to eucalyptus steam baths.",
    createdAt: "2026-05-15",
  },
  {
    id: "pat-4",
    name: "Mary Achieng",
    age: 39,
    gender: "Female",
    phone: "0745 678901",
    email: "mary.achieng@example.com",
    address: "Nairobi, Westlands",
    emergencyContact: {
      name: "Francis Ochieng",
      relationship: "Brother",
      phone: "0722 555666",
    },
    medicalHistory: "Enrolled in natural weight management and body detox program. Uses Moringa smoothies and metabolic stimulant steam.",
    createdAt: "2026-05-20",
  },
  {
    id: "pat-5",
    name: "John Kamau",
    age: 45,
    gender: "Male",
    phone: "0756 789012",
    email: "john.kamau@example.com",
    address: "Thika, Landless Area",
    emergencyContact: {
      name: "Mary Kamau",
      relationship: "Spouse",
      phone: "0712 888999",
    },
    medicalHistory: "Chronic lower back pain from heavy lifting. Receives bi-weekly steam therapy and lemongrass massage rubs.",
    createdAt: "2026-05-25",
  }
];

export const INITIAL_MEDICAL_RECORDS: MedicalRecord[] = [
  {
    id: "rec-1",
    patientId: "pat-1",
    date: "2026-06-01",
    symptoms: "Mild fatigue, fasting blood sugar level of 7.2 mmol/L.",
    bloodPressure: "128/82",
    pulse: 74,
    temperature: 36.6,
    diagnosis: "Diabetes Type 2 - Glycemic fluctuation",
    prescribedRemedies: "Moringa capsules (500mg morning/night). Cinnamon infusion tea twice daily. Strictly no refined carbohydrates.",
    steamTherapyNotes: "30-minute steam cabin session infused with Eucalyptus and Rosemary. Pulse post-steam: 82. Patient reported feeling deeply energized.",
    notes: "Patient is complying well with dietary guidelines. Recommending a checkup in two weeks."
  },
  {
    id: "rec-2",
    patientId: "pat-2",
    date: "2026-06-01",
    symptoms: "Occasional morning headaches, mild neck stiffness.",
    bloodPressure: "145/92",
    pulse: 78,
    temperature: 36.8,
    diagnosis: "Moderate Hypertension flare-up",
    prescribedRemedies: "Garlic oil pearls (1000mg daily). Hibiscus flower (sour tea) - 2 cups daily. Stress management protocols.",
    steamTherapyNotes: "40-minute steam therapy with lavender extract to promote vasodilation and mental relaxation. Vitals post-therapy: BP dropped to 135/86.",
    notes: "Advised to continue active salt restriction and daily walking exercises."
  },
  {
    id: "rec-3",
    patientId: "pat-3",
    date: "2026-05-31",
    symptoms: "Bilateral knee swelling, stiffness after sleeping.",
    bloodPressure: "132/80",
    pulse: 72,
    temperature: 36.5,
    diagnosis: "Rheumatoid Arthritis - Active inflammation",
    prescribedRemedies: "Ginger-turmeric decoction twice daily with black pepper. Lemongrass ointment for localized joint rubs.",
    steamTherapyNotes: "35-minute concentrated steam pack on knees with Ginger and Lemongrass oils.",
    notes: "Patient reported warmth in joint and increased range of motion post-therapy."
  },
  {
    id: "rec-4",
    patientId: "pat-4",
    date: "2026-05-31",
    symptoms: "Sluggish metabolism, sugar cravings, weight plateau.",
    bloodPressure: "118/75",
    pulse: 68,
    temperature: 36.4,
    diagnosis: "Weight Management & Detox program",
    prescribedRemedies: "Moringa powder - 1 tsp daily in warm water. Green tea + lemon infusion. Fennel seeds after lunch.",
    steamTherapyNotes: "45-minute thermo-detox steam cabin. High sweating level achieved.",
    notes: "Weight decreased by 1.2kg since baseline. Happy with results."
  },
  {
    id: "rec-5",
    patientId: "pat-5",
    date: "2026-05-31",
    symptoms: "Soreness in the lumbar L4-L5 region, restricted bending.",
    bloodPressure: "122/81",
    pulse: 70,
    temperature: 36.7,
    diagnosis: "Lower Back Pain - Muscle strain",
    prescribedRemedies: "Cayenne pepper-infused warming salve. Ashwagandha powder 1 tsp with warm milk at night.",
    steamTherapyNotes: "30-minute steam with peppermint extract to relieve spasm, followed by manual acupressure rub.",
    notes: "Stretching schedule provided. Advised against spinal compression loads."
  }
];

export const INITIAL_TREATMENT_PLANS: TreatmentPlan[] = [
  {
    id: "plan-1",
    patientId: "pat-1",
    title: "Diabetes Glycemic Control",
    description: "6-week natural management targeting fasting blood glucose under 6.0 mmol/L using bitter gourd, Moringa, and metabolic circulation steam.",
    herbalRemedies: [
      { herbId: "herb-1", dosage: "Moringa Leaves tea - 1 cup twice daily before meals" },
      { herbId: "herb-3", dosage: "Ginger root powder - 1/2 tsp in hot water" }
    ],
    steamTherapy: {
      durationMinutes: 30,
      temperatureLevel: "Medium",
      herbsUsed: ["Moringa Leaves", "Ginger Root"]
    },
    startDate: "2026-06-01",
    endDate: "2026-07-15",
    status: "Active"
  },
  {
    id: "plan-2",
    patientId: "pat-2",
    title: "Vascular Relaxation & Calm",
    description: "4-week pressure regulation program focusing on autonomic calming through Lavender steam baths and Garlic/Hawthorn dietary support.",
    herbalRemedies: [
      { herbId: "herb-4", dosage: "Garlic Bulbs - Eat 1 raw crushed clove daily with honey" },
      { herbId: "herb-2", dosage: "Neem Leaves tea - 1/2 cup in the morning (bitter tonic)" }
    ],
    steamTherapy: {
      durationMinutes: 40,
      temperatureLevel: "Low",
      herbsUsed: ["Neem Leaves"]
    },
    startDate: "2026-06-01",
    endDate: "2026-06-30",
    status: "Active"
  }
];

export const INITIAL_APPOINTMENTS: Appointment[] = [
  {
    id: "appt-1",
    patientId: "pat-1",
    date: "2026-06-28", // Matches "Today" in our runtime mockup
    time: "09:00 AM",
    purpose: "Diabetes Management checkup",
    status: "Completed"
  },
  {
    id: "appt-2",
    patientId: "pat-2",
    date: "2026-06-28",
    time: "10:30 AM",
    purpose: "Hypertension review & Lavender Steam",
    status: "In Progress"
  },
  {
    id: "appt-3",
    patientId: "pat-3",
    date: "2026-06-28",
    time: "11:30 AM",
    purpose: "Arthritis ginger pack follow-up",
    status: "Pending"
  },
  {
    id: "appt-4",
    patientId: "pat-4",
    date: "2026-06-28",
    time: "02:00 PM",
    purpose: "Weight Management & Detox review",
    status: "Pending"
  },
  {
    id: "appt-5",
    patientId: "pat-5",
    date: "2026-06-28",
    time: "03:30 PM",
    purpose: "Back Pain spinal steam therapy",
    status: "Pending"
  }
];

export const INITIAL_HERBS: HerbItem[] = [
  {
    id: "herb-1",
    name: "Moringa Leaves",
    scientificName: "Moringa oleifera",
    stockQty: 15,
    minQty: 5,
    unit: "Kg",
    pricePerUnit: 1200
  },
  {
    id: "herb-2",
    name: "Neem Leaves",
    scientificName: "Azadirachta indica",
    stockQty: 3,
    minQty: 5,
    unit: "Kg",
    pricePerUnit: 800
  },
  {
    id: "herb-3",
    name: "Ginger Root",
    scientificName: "Zingiber officinale",
    stockQty: 12,
    minQty: 4,
    unit: "Kg",
    pricePerUnit: 600
  },
  {
    id: "herb-4",
    name: "Garlic Bulbs",
    scientificName: "Allium sativum",
    stockQty: 1,
    minQty: 3,
    unit: "Kg",
    pricePerUnit: 900
  },
  {
    id: "herb-5",
    name: "Turmeric Root",
    scientificName: "Curcuma longa",
    stockQty: 4,
    minQty: 6,
    unit: "Kg",
    pricePerUnit: 1100
  }
];

export const INITIAL_BILLING_TRANSACTIONS: BillingTransaction[] = [
  {
    id: "bill-1",
    patientId: "pat-1",
    type: "Income",
    category: "Consultation",
    amount: 1500,
    date: "2026-06-28",
    description: "Standard natural therapy consultation fee",
    status: "Paid"
  },
  {
    id: "bill-2",
    patientId: "pat-1",
    type: "Income",
    category: "Steam Therapy",
    amount: 2500,
    date: "2026-06-28",
    description: "30-min steam therapy with eucalyptus and rosemary",
    status: "Paid"
  },
  {
    id: "bill-3",
    patientId: "pat-2",
    type: "Income",
    category: "Herbs",
    amount: 1800,
    date: "2026-06-27",
    description: "Purchase of Moringa powder + Garlic pills supply",
    status: "Paid"
  },
  {
    id: "bill-4",
    patientId: "pat-3",
    type: "Income",
    category: "Steam Therapy",
    amount: 2500,
    date: "2026-06-25",
    description: "Osteoarthritis ginger-pack steam session",
    status: "Pending" // Outstanding balance!
  },
  {
    id: "bill-5",
    patientId: "pat-2",
    type: "Income",
    category: "Consultation",
    amount: 1500,
    date: "2026-06-24",
    description: "Consultation and vitals assessment",
    status: "Paid"
  },
  {
    id: "bill-6",
    patientId: "pat-4",
    type: "Income",
    category: "Treatment",
    amount: 12000,
    date: "2026-06-20",
    description: "Detox and Weight Management package pre-payment",
    status: "Paid"
  },
  // Outstanding balances to total KSh 48,750 as shown in UI:
  {
    id: "bill-7",
    patientId: "pat-3",
    type: "Income",
    category: "Treatment",
    amount: 15000,
    date: "2026-06-15",
    description: "6-Week Arthritis holistic bundle pack",
    status: "Pending"
  },
  {
    id: "bill-8",
    patientId: "pat-5",
    type: "Income",
    category: "Treatment",
    amount: 31250,
    date: "2026-06-12",
    description: "Full Spine Decompression + Herbal Therapy bundle",
    status: "Pending"
  },
  // Add some mock expenses to represent money outflows for inventory and utilities:
  {
    id: "bill-exp-1",
    type: "Expense",
    category: "Supplies",
    amount: 4500,
    date: "2026-06-10",
    description: "Purchase of organic honey and local essential oils",
    status: "Paid"
  },
  {
    id: "bill-exp-2",
    type: "Expense",
    category: "Utilities",
    amount: 6000,
    date: "2026-06-15",
    description: "Power bill for steam generation chambers",
    status: "Paid"
  },
  {
    id: "bill-exp-3",
    type: "Expense",
    category: "Herbs",
    amount: 8000,
    date: "2026-06-18",
    description: "Replenished Neem leaves and Turmeric root from local organic farmer",
    status: "Paid"
  }
];

// Historical database stat chart matching: Patients vs Revenue (KSh)
export const MONTHLY_OVERVIEW_CHART = [
  { month: "Jan", patients: 12, revenue: 45000 },
  { month: "Feb", patients: 18, revenue: 62000 },
  { month: "Mar", patients: 35, revenue: 110000 },
  { month: "Apr", patients: 22, revenue: 85000 },
  { month: "May", patients: 28, revenue: 105000 },
  { month: "Jun", patients: 32, revenue: 128750 },
];
