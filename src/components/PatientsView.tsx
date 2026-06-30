/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  UserPlus,
  Phone,
  Mail,
  MapPin,
  Heart,
  Plus,
  Trash2,
  Edit2,
  Activity,
  ChevronRight,
  User,
  Clock,
  BriefcaseMedical,
  Receipt,
  FileSpreadsheet,
  Camera,
  X,
  AlertTriangle
} from 'lucide-react';
import { Patient, MedicalRecord, TreatmentPlan, BillingTransaction } from '../types';

interface PatientsViewProps {
  patients: Patient[];
  medicalRecords: MedicalRecord[];
  treatmentPlans: TreatmentPlan[];
  billingTransactions: BillingTransaction[];
  onAddPatient: (p: Omit<Patient, 'id' | 'createdAt'>) => void;
  onEditPatient: (p: Patient) => void;
  onDeletePatient: (id: string) => void;
  openAddMedicalRecordModal: (patientId: string) => void;
  openAddTreatmentPlanModal: (patientId: string) => void;
  openAddPaymentModal: (patientId: string) => void;
  selectedPatientId?: string | null;
  onClearSelectedPatient?: () => void;
}

export default function PatientsView({
  patients,
  medicalRecords,
  treatmentPlans,
  billingTransactions,
  onAddPatient,
  onEditPatient,
  onDeletePatient,
  openAddMedicalRecordModal,
  openAddTreatmentPlanModal,
  openAddPaymentModal,
  selectedPatientId,
  onClearSelectedPatient,
}: PatientsViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGender, setSelectedGender] = useState<string>('All');
  const [activePatientId, setActivePatientId] = useState<string | null>(patients[0]?.id || null);

  useEffect(() => {
    if (selectedPatientId) {
      setActivePatientId(selectedPatientId);
      if (onClearSelectedPatient) {
        onClearSelectedPatient();
      }
    }
  }, [selectedPatientId, onClearSelectedPatient]);

  // Form states for Add/Edit
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [patientToDelete, setPatientToDelete] = useState<Patient | null>(null);

  // Form fields
  const [name, setName] = useState('');
  const [age, setAge] = useState<number>(30);
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyRel, setEmergencyRel] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [medHistory, setMedHistory] = useState('');
  const [profilePhoto, setProfilePhoto] = useState('');

  const patientFileInputRef = useRef<HTMLInputElement>(null);

  const openAddForm = () => {
    setEditingPatient(null);
    setName('');
    setAge(35);
    setGender('Male');
    setPhone('');
    setEmail('');
    setAddress('');
    setEmergencyName('');
    setEmergencyRel('');
    setEmergencyPhone('');
    setMedHistory('');
    setProfilePhoto('');
    setIsFormOpen(true);
  };

  const openEditForm = (p: Patient) => {
    setEditingPatient(p);
    setName(p.name);
    setAge(p.age);
    setGender(p.gender);
    setPhone(p.phone);
    setEmail(p.email);
    setAddress(p.address);
    setEmergencyName(p.emergencyContact.name);
    setEmergencyRel(p.emergencyContact.relationship);
    setEmergencyPhone(p.emergencyContact.phone);
    setMedHistory(p.medicalHistory);
    setProfilePhoto(p.profilePhoto || '');
    setIsFormOpen(true);
  };

  const handlePatientPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const patientPayload = {
      name,
      age: Number(age),
      gender,
      phone,
      email,
      address,
      emergencyContact: {
        name: emergencyName,
        relationship: emergencyRel,
        phone: emergencyPhone,
      },
      medicalHistory: medHistory,
      profilePhoto,
    };

    if (editingPatient) {
      onEditPatient({
        ...editingPatient,
        ...patientPayload,
      });
    } else {
      onAddPatient(patientPayload);
    }
    setIsFormOpen(false);
  };

  // Filters
  const filteredPatients = patients.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.phone.includes(searchTerm) ||
                          p.address.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGender = selectedGender === 'All' || p.gender === selectedGender;
    return matchesSearch && matchesGender;
  });

  const activePatient = patients.find(p => p.id === activePatientId) || filteredPatients[0] || null;

  // Patient Sub-details
  const patientRecords = activePatient ? medicalRecords.filter(r => r.patientId === activePatient.id) : [];
  const patientPlans = activePatient ? treatmentPlans.filter(p => p.patientId === activePatient.id) : [];
  const patientBills = activePatient ? billingTransactions.filter(b => b.patientId === activePatient.id) : [];
  const outstandingBal = patientBills.filter(b => b.type === 'Income' && b.status === 'Pending').reduce((sum, b) => sum + b.amount, 0);

  return (
    <div className="flex-1 flex flex-col lg:flex-row h-screen bg-gray-50 overflow-hidden">
      
      {/* Left Pane: Patients List */}
      <div className="w-full lg:w-96 bg-white border-r border-gray-200 flex flex-col h-full flex-shrink-0">
        
        {/* Header Search Area */}
        <div className="p-4 border-b border-gray-100 space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-gray-800 text-lg">Patients Directory</h3>
            <button
              onClick={openAddForm}
              className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-lg text-xs font-bold flex items-center space-x-1 shadow-sm transition-all"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add New</span>
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, phone or town..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>

          {/* Gender Filter Buttons */}
          <div className="flex space-x-1.5 bg-gray-50 p-1 rounded-lg">
            {['All', 'Male', 'Female'].map((g) => (
              <button
                key={g}
                onClick={() => setSelectedGender(g)}
                className={`flex-1 text-center py-1 text-xs font-bold rounded transition-all ${
                  selectedGender === g
                    ? 'bg-white text-emerald-800 shadow-sm'
                    : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* Patients Scroller */}
        <div className="flex-1 overflow-y-auto divide-y divide-gray-100 scrollbar-thin">
          {filteredPatients.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-sm">
              No patients found.
            </div>
          ) : (
            filteredPatients.map((p) => {
              const isActive = activePatient?.id === p.id;
              const outstanding = billingTransactions
                .filter(b => b.patientId === p.id && b.type === 'Income' && b.status === 'Pending')
                .reduce((sum, b) => sum + b.amount, 0);

              return (
                <div
                  key={p.id}
                  onClick={() => setActivePatientId(p.id)}
                  className={`p-4 cursor-pointer transition-all flex items-center justify-between gap-3 ${
                    isActive ? 'bg-emerald-50/70 border-l-4 border-emerald-600' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3 truncate">
                    {p.profilePhoto ? (
                      <img 
                        src={p.profilePhoto} 
                        className="w-10 h-10 object-cover rounded-full border border-gray-200 flex-shrink-0" 
                        alt={p.name} 
                      />
                    ) : (
                      <div className="w-10 h-10 bg-emerald-100 text-emerald-800 font-extrabold text-xs rounded-full flex items-center justify-center border border-emerald-200 flex-shrink-0">
                        {p.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="space-y-0.5 truncate">
                      <h4 className="font-bold text-sm text-gray-800 truncate">{p.name}</h4>
                      <div className="flex items-center space-x-1.5 text-xs text-gray-500">
                        <span>{p.gender}, {p.age} yrs</span>
                        <span>•</span>
                        <span className="truncate">{p.address}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0 ml-3">
                    {outstanding > 0 ? (
                      <span className="bg-red-50 text-red-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-red-100">
                        KSh {outstanding.toLocaleString()}
                      </span>
                    ) : (
                      <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-100">
                        No Bal
                      </span>
                    )}
                    <ChevronRight className={`w-4 h-4 ml-2 inline text-gray-400 transition-transform ${isActive ? 'translate-x-1' : ''}`} />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Pane: Patient Complete Folder */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {activePatient ? (
          <>
            {/* Folder Header Cover Card */}
            <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full -mr-10 -mt-10"></div>
              
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="flex items-center space-x-4">
                  {activePatient.profilePhoto ? (
                    <img 
                      src={activePatient.profilePhoto} 
                      className="w-16 h-16 object-cover rounded-full border-2 border-emerald-200 flex-shrink-0" 
                      alt={activePatient.name} 
                    />
                  ) : (
                    <div className="w-16 h-16 bg-emerald-100 text-emerald-800 font-bold text-2xl rounded-full flex items-center justify-center border-2 border-emerald-200 flex-shrink-0">
                      {activePatient.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center space-x-3">
                      <h2 className="text-2xl font-bold text-gray-900">{activePatient.name}</h2>
                      <span className="bg-gray-100 text-gray-600 text-xs px-2.5 py-0.5 rounded-full font-bold">
                        ID: {activePatient.id}
                      </span>
                    </div>
                    <p className="text-gray-500 text-sm mt-1">
                      Registered on {activePatient.createdAt.split('-').reverse().join('/')}
                    </p>
                  </div>
                </div>

                {/* Patient Admin Actions */}
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => openEditForm(activePatient)}
                    className="p-2 text-gray-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg border border-gray-200 transition-all text-xs font-bold flex items-center space-x-1"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Edit Profile</span>
                  </button>
                  <button
                    onClick={() => {
                      setPatientToDelete(activePatient);
                    }}
                    className="p-2 text-red-600 hover:text-white hover:bg-red-600 rounded-lg border border-red-100 transition-all text-xs font-bold flex items-center space-x-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>

              {/* Grid Contact Details */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-100 text-xs text-gray-600">
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-emerald-600" />
                  <span><strong>Age/Gender:</strong> {activePatient.age} Yrs old, {activePatient.gender}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Phone className="w-4 h-4 text-emerald-600" />
                  <span><strong>Phone:</strong> {activePatient.phone || 'N/A'}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-emerald-600" />
                  <span><strong>Email:</strong> {activePatient.email || 'N/A'}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                  <span><strong>Address:</strong> {activePatient.address || 'N/A'}</span>
                </div>
              </div>
            </div>

            {/* Split Grid: Left Details (History & Vitals) / Right Logs (Timeline, Plans) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Intake History & Emergency Contacts */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* Medical intake notes */}
                <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-3">
                  <h3 className="font-bold text-gray-800 text-sm flex items-center space-x-2 border-b border-gray-100 pb-2.5">
                    <Activity className="w-4 h-4 text-teal-600" />
                    <span>Baseline History</span>
                  </h3>
                  <div className="text-xs text-gray-600 leading-relaxed bg-gray-50 p-3.5 rounded-lg border border-gray-100 whitespace-pre-line">
                    {activePatient.medicalHistory || "No historical baseline medical data reported."}
                  </div>
                </div>

                {/* Emergency Contact Card */}
                <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-3">
                  <h3 className="font-bold text-gray-800 text-sm flex items-center space-x-2 border-b border-gray-100 pb-2.5">
                    <Heart className="w-4 h-4 text-red-500" />
                    <span>Emergency Contact</span>
                  </h3>
                  <div className="text-xs space-y-2">
                    <p className="flex justify-between">
                      <span className="text-gray-400">Name:</span>
                      <span className="font-bold text-gray-700">{activePatient.emergencyContact.name || 'N/A'}</span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-gray-400">Relationship:</span>
                      <span className="font-bold text-gray-700">{activePatient.emergencyContact.relationship || 'N/A'}</span>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-gray-400">Phone:</span>
                      <span className="font-mono font-bold text-gray-700">{activePatient.emergencyContact.phone || 'N/A'}</span>
                    </p>
                  </div>
                </div>

                {/* Finances Overview */}
                <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
                  <h3 className="font-bold text-gray-800 text-sm flex items-center space-x-2 border-b border-gray-100 pb-2.5">
                    <Receipt className="w-4 h-4 text-amber-500" />
                    <span>Billing Summary</span>
                  </h3>
                  <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-gray-400 block">Total Ledger Items</span>
                      <span className="text-sm font-bold text-gray-800">{patientBills.length} Invoices</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] uppercase font-bold text-red-400 block">Outstanding Balance</span>
                      <span className="text-sm font-bold text-red-600">KSh {outstandingBal.toLocaleString()}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => openAddPaymentModal(activePatient.id)}
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white py-2 rounded-lg text-xs font-bold shadow-sm transition-all flex items-center justify-center space-x-1"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create Invoice / Ledger</span>
                  </button>
                </div>
              </div>

              {/* Right Column: Treatment Plans & Clinical Timeline */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* Active Treatment Protocol */}
                <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm flex flex-col">
                  <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                    <h3 className="font-bold text-gray-800 text-sm flex items-center space-x-2">
                      <BriefcaseMedical className="w-4 h-4 text-indigo-600" />
                      <span>Active Protocols & Treatments</span>
                    </h3>
                    <button
                      onClick={() => openAddTreatmentPlanModal(activePatient.id)}
                      className="text-xs font-bold text-indigo-600 hover:bg-indigo-50 px-2 py-1 rounded border border-indigo-100 transition-all flex items-center space-x-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>New Protocol</span>
                    </button>
                  </div>

                  <div className="py-2 divide-y divide-gray-100 max-h-56 overflow-y-auto scrollbar-thin">
                    {patientPlans.length === 0 ? (
                      <p className="text-xs text-gray-400 text-center py-6">No custom treatment plans built yet.</p>
                    ) : (
                      patientPlans.map((plan) => (
                        <div key={plan.id} className="py-3 first:pt-1 last:pb-1 flex justify-between items-start">
                          <div className="space-y-1">
                            <h4 className="font-bold text-xs text-gray-800">{plan.title}</h4>
                            <p className="text-[11px] text-gray-500 leading-relaxed max-w-lg">{plan.description}</p>
                            <div className="flex space-x-4 text-[10px] text-emerald-700 font-mono pt-1">
                              <span>Steam: {plan.steamTherapy.durationMinutes} mins ({plan.steamTherapy.temperatureLevel})</span>
                              <span>•</span>
                              <span>Ends: {plan.endDate.split('-').reverse().join('/')}</span>
                            </div>
                          </div>
                          <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${
                            plan.status === 'Active' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' : 'bg-gray-100 text-gray-600'
                          }`}>
                            {plan.status}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* EMR Clinical Timeline */}
                <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm">
                  <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                    <h3 className="font-bold text-gray-800 text-sm flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-emerald-600" />
                      <span>Clinical Visit History Timeline</span>
                    </h3>
                    <button
                      onClick={() => openAddMedicalRecordModal(activePatient.id)}
                      className="text-xs font-bold text-emerald-600 hover:bg-emerald-50 px-2 py-1 rounded border border-emerald-100 transition-all flex items-center space-x-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Log Visit Notes</span>
                    </button>
                  </div>

                  {/* Visit timeline */}
                  <div className="relative border-l-2 border-emerald-100 ml-4 pl-6 py-4 space-y-6">
                    {patientRecords.length === 0 ? (
                      <p className="text-xs text-gray-400 text-center -ml-6 py-8">No medical logs registered yet. Press 'Log Visit Notes' to create his first file entry.</p>
                    ) : (
                      patientRecords.map((rec) => (
                        <div key={rec.id} className="relative">
                          {/* Dot */}
                          <div className="absolute -left-[31px] top-1 bg-white border-2 border-emerald-500 w-4.5 h-4.5 rounded-full flex items-center justify-center">
                            <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                          </div>

                          <div className="bg-gray-50 rounded-lg p-4 border border-gray-100 space-y-2">
                            <div className="flex justify-between items-center text-xs pb-1.5 border-b border-gray-100">
                              <span className="font-extrabold text-emerald-950">{rec.diagnosis}</span>
                              <span className="text-gray-400 font-mono">{rec.date.split('-').reverse().join('/')}</span>
                            </div>
                            
                            {/* Vitals row */}
                            <div className="grid grid-cols-3 gap-2 py-1.5 text-[10px] font-semibold text-gray-500 font-mono">
                              <span>BP: <strong className="text-gray-800">{rec.bloodPressure}</strong></span>
                              <span>Pulse: <strong className="text-gray-800">{rec.pulse} bpm</strong></span>
                              <span>Temp: <strong className="text-gray-800">{rec.temperature} °C</strong></span>
                            </div>

                            <p className="text-[11px] text-gray-600 leading-relaxed">
                              <strong>Symptoms:</strong> {rec.symptoms}
                            </p>
                            <p className="text-[11px] text-gray-600 leading-relaxed">
                              <strong>Remedies:</strong> {rec.prescribedRemedies}
                            </p>
                            {rec.steamTherapyNotes && (
                              <p className="text-[11px] text-teal-800 bg-teal-50 p-2 rounded leading-relaxed border border-teal-100/50">
                                <strong>Steam Therapy:</strong> {rec.steamTherapyNotes}
                              </p>
                            )}
                            {rec.notes && (
                              <p className="text-[11px] italic text-gray-500 leading-normal">
                                <strong>Physician's Notes:</strong> {rec.notes}
                              </p>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>

            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400 space-y-3">
            <User className="w-12 h-12 text-gray-300" />
            <p className="text-sm">Please select or register a patient from the directory to review his full folder.</p>
          </div>
        )}
      </div>

      {/* Patient Intake Profile Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-100 flex flex-col">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-emerald-50">
              <h3 className="font-bold text-emerald-950 text-base flex items-center space-x-2">
                <User className="w-5 h-5 text-emerald-700" />
                <span>{editingPatient ? 'Modify Patient Intake Profile' : 'New Patient Intake Registration'}</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="text-gray-400 hover:text-gray-700 font-bold text-lg p-1"
              >
                &times;
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              
              {/* Profile Photo Uploader Section */}
              <div className="space-y-1.5 p-4 bg-gray-50 border border-gray-150 rounded-xl">
                <label className="text-xs font-bold text-gray-600 block">Patient Passport / Profile Photo</label>
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="relative w-16 h-16 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center bg-white overflow-hidden flex-shrink-0 group">
                    {profilePhoto ? (
                      <img src={profilePhoto} className="w-full h-full object-cover" alt="Patient passport" />
                    ) : (
                      <div className="text-emerald-800 font-extrabold text-sm uppercase">
                        {name ? name.split(' ').map(n => n[0]).join('').substring(0, 2) : <User className="w-6 h-6 text-gray-400" />}
                      </div>
                    )}
                    <div 
                      onClick={() => patientFileInputRef.current?.click()}
                      className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <Camera className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  
                  <div className="flex-1 w-full">
                    <div 
                      onDragOver={(e) => { e.preventDefault(); }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const file = e.dataTransfer.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => setProfilePhoto(reader.result as string);
                          reader.readAsDataURL(file);
                        }
                      }}
                      onClick={() => patientFileInputRef.current?.click()}
                      className="border border-dashed border-gray-300 hover:border-emerald-500 rounded-lg p-3 text-center cursor-pointer transition-colors bg-white"
                    >
                      <p className="text-xs text-gray-500">
                        <span className="font-bold text-emerald-700">Click to upload passport photo</span> or drag and drop
                      </p>
                    </div>
                    {profilePhoto && (
                      <button
                        type="button"
                        onClick={() => {
                          setProfilePhoto('');
                          if (patientFileInputRef.current) patientFileInputRef.current.value = '';
                        }}
                        className="text-[10px] text-red-600 hover:text-red-800 font-bold mt-1.5 flex items-center gap-1"
                      >
                        <X className="w-3 h-3" />
                        <span>Remove Passport Photo</span>
                      </button>
                    )}
                  </div>
                  <input
                    type="file"
                    ref={patientFileInputRef}
                    onChange={handlePatientPhotoUpload}
                    accept="image/*"
                    className="hidden"
                  />
                </div>
              </div>

              {/* Row 1: Name and Age */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-8 space-y-1">
                  <label className="text-xs font-bold text-gray-500 block">Full Patient Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Samuel Kamau"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div className="md:col-span-4 space-y-1">
                  <label className="text-xs font-bold text-gray-500 block">Age *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="120"
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Row 2: Gender, Phone, Email */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 block">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 block">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 0712 345678"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 block">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. patient@example.com"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Row 3: Address */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block">Residential Address (Town / Estate)</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Kilimani Estate, House 4B"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              {/* Row 4: Emergency Contacts */}
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
                <h4 className="text-xs font-bold text-emerald-900 uppercase tracking-wider">Emergency Contact</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500 block">Contact Person Name</label>
                    <input
                      type="text"
                      value={emergencyName}
                      onChange={(e) => setEmergencyName(e.target.value)}
                      placeholder="e.g. Lucy Mwangi"
                      className="w-full px-2 py-1.5 border border-gray-200 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500 block">Relationship</label>
                    <input
                      type="text"
                      value={emergencyRel}
                      onChange={(e) => setEmergencyRel(e.target.value)}
                      placeholder="e.g. Spouse, Son"
                      className="w-full px-2 py-1.5 border border-gray-200 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500 block">Emergency Phone Number</label>
                    <input
                      type="text"
                      value={emergencyPhone}
                      onChange={(e) => setEmergencyPhone(e.target.value)}
                      placeholder="e.g. 0722 987654"
                      className="w-full px-2 py-1.5 border border-gray-200 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Row 5: Medical baseline */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block">Baseline Medical History / Diagnoses / Allergies</label>
                <textarea
                  rows={3}
                  value={medHistory}
                  onChange={(e) => setMedHistory(e.target.value)}
                  placeholder="Please state details regarding history, allergies, dietary constraints..."
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
                ></textarea>
              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-gray-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg text-xs font-bold hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 shadow-sm"
                >
                  {editingPatient ? 'Save Changes' : 'Register Intake'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
      {patientToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-md bg-white border border-gray-100 rounded-2xl shadow-2xl p-6 space-y-4 animate-scale-up">
            <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
              <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center border border-red-100 flex-shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Confirm Patient Deletion</h3>
                <p className="text-[11px] text-gray-500 uppercase font-mono tracking-wider">Critical EMR Operation</p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-gray-600 leading-relaxed">
                Are you sure you want to delete patient <strong className="text-gray-950">{patientToDelete.name}</strong>?
              </p>
              <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-[11px] text-red-800 space-y-1">
                <p className="font-bold">⚠️ Warning: This action is irreversible!</p>
                <p>This will completely wipe the patient profile and all associated medical history, treatment protocols, appointments, and billing ledgers from the local database.</p>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPatientToDelete(null)}
                className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl text-xs font-bold hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeletePatient(patientToDelete.id);
                  if (activePatientId === patientToDelete.id) {
                    setActivePatientId(null);
                  }
                  setPatientToDelete(null);
                }}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs shadow-sm shadow-red-200 cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
