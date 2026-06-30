/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  FileText,
  Search,
  Plus,
  Activity,
  HeartPulse,
  Thermometer,
  Sparkles,
  Printer,
  ChevronRight,
  ClipboardList
} from 'lucide-react';
import { Patient, MedicalRecord, HerbItem } from '../types';

interface MedicalRecordsViewProps {
  medicalRecords: MedicalRecord[];
  patients: Patient[];
  herbs: HerbItem[];
  onAddMedicalRecord: (r: Omit<MedicalRecord, 'id'>) => void;
  selectedPatientId?: string | null;
}

export default function MedicalRecordsView({
  medicalRecords,
  patients,
  herbs,
  onAddMedicalRecord,
  selectedPatientId = null,
}: MedicalRecordsViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeRecordId, setActiveRecordId] = useState<string | null>(medicalRecords[0]?.id || null);

  // Form Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [patientId, setPatientId] = useState(selectedPatientId || patients[0]?.id || '');
  const [symptoms, setSymptoms] = useState('');
  const [bloodPressure, setBloodPressure] = useState('120/80');
  const [pulse, setPulse] = useState<number>(72);
  const [temperature, setTemperature] = useState<number>(36.6);
  const [diagnosis, setDiagnosis] = useState('');
  const [prescribedRemedies, setPrescribedRemedies] = useState('');
  const [steamTherapyNotes, setSteamTherapyNotes] = useState('');
  const [notes, setNotes] = useState('');

  // Handle Log submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !diagnosis) return;

    onAddMedicalRecord({
      patientId,
      date: new Date().toISOString().split('T')[0],
      symptoms,
      bloodPressure,
      pulse: Number(pulse),
      temperature: Number(temperature),
      diagnosis,
      prescribedRemedies,
      steamTherapyNotes,
      notes,
    });

    // Reset states
    setSymptoms('');
    setBloodPressure('120/80');
    setPulse(72);
    setTemperature(36.6);
    setDiagnosis('');
    setPrescribedRemedies('');
    setSteamTherapyNotes('');
    setNotes('');
    setIsModalOpen(false);
  };

  // Filters
  const filteredRecords = medicalRecords.filter((rec) => {
    const patient = patients.find(p => p.id === rec.patientId);
    const pName = patient ? patient.name.toLowerCase() : '';
    const diag = rec.diagnosis.toLowerCase();
    const sym = rec.symptoms.toLowerCase();
    const query = searchTerm.toLowerCase();

    return pName.includes(query) || diag.includes(query) || sym.includes(query) || rec.date.includes(query);
  });

  const activeRecord = medicalRecords.find(r => r.id === activeRecordId) || filteredRecords[0] || null;
  const activePatient = activeRecord ? patients.find(p => p.id === activeRecord.patientId) : null;

  // Printable layout trigger
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row h-screen bg-gray-50 overflow-hidden">
      
      {/* Left List Pane: Log Index */}
      <div className="w-full lg:w-96 bg-white border-r border-gray-200 flex flex-col h-full flex-shrink-0">
        
        {/* Search header */}
        <div className="p-4 border-b border-gray-100 space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-gray-800 text-lg flex items-center space-x-1.5">
              <ClipboardList className="w-5 h-5 text-emerald-600" />
              <span>Consultation Notes</span>
            </h3>
            <button
              onClick={() => {
                if (selectedPatientId) setPatientId(selectedPatientId);
                setIsModalOpen(true);
              }}
              className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-lg text-xs font-bold flex items-center space-x-1 shadow-sm transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Log Visit</span>
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search by patient, symptom or diagnosis..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white"
            />
          </div>
        </div>

        {/* Records Listing */}
        <div className="flex-1 overflow-y-auto divide-y divide-gray-100 scrollbar-thin">
          {filteredRecords.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-sm">
              No medical consultations logged yet.
            </div>
          ) : (
            filteredRecords.map((rec) => {
              const pat = patients.find(p => p.id === rec.patientId);
              const isActive = activeRecord?.id === rec.id;
              return (
                <div
                  key={rec.id}
                  onClick={() => setActiveRecordId(rec.id)}
                  className={`p-4 cursor-pointer transition-all flex justify-between items-center ${
                    isActive ? 'bg-emerald-50/70 border-l-4 border-emerald-600' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="space-y-1 truncate">
                    <h4 className="font-bold text-sm text-gray-800 truncate">{pat?.name || 'Deleted Patient'}</h4>
                    <p className="text-xs text-emerald-700 font-medium truncate">{rec.diagnosis}</p>
                    <p className="text-[10px] text-gray-400 font-mono">
                      BP: {rec.bloodPressure} | {rec.date.split('-').reverse().join('/')}
                    </p>
                  </div>
                  <ChevronRight className={`w-4 h-4 text-gray-400 ${isActive ? 'translate-x-1 text-emerald-600' : ''}`} />
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Pane: EMR Printable Folder Page */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 print:bg-white print:p-0">
        
        {activeRecord && activePatient ? (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8 space-y-6 max-w-3xl mx-auto print:border-none print:shadow-none print:p-0">
            
            {/* Header / Brand block */}
            <div className="flex justify-between items-start border-b border-gray-100 pb-6 print:border-b-2 print:border-gray-800">
              <div className="space-y-1.5">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    BL
                  </div>
                  <h1 className="text-xl font-black text-gray-900 tracking-tight">Better Living Sanitarium</h1>
                </div>
                <p className="text-xs text-gray-500 font-mono">
                  Natural Remedies, Hydrotherapy & Steam Cabin Protocols
                </p>
                <p className="text-[10px] text-gray-400">P.O. Box Limuru, Kenya • Tel: +254 700 000 000</p>
              </div>

              <div className="text-right space-y-1.5 flex flex-col items-end">
                <button
                  onClick={handlePrint}
                  className="px-3 py-1.5 text-xs font-bold border border-gray-200 text-gray-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg flex items-center space-x-1.5 transition-all shadow-sm print:hidden"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Clinical Copy</span>
                </button>
                <div className="bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100 text-[11px] text-gray-500 font-mono text-center print:bg-white print:border-none">
                  <span className="block font-bold text-emerald-800">CONSULTATION RECORD</span>
                  <span>Ref: {activeRecord.id}</span>
                </div>
              </div>
            </div>

            {/* Patient Meta info */}
            <div className="bg-gray-50/50 rounded-xl p-5 border border-gray-100 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs text-gray-600 print:bg-white print:border-2 print:border-gray-800">
              <div>
                <span className="text-gray-400 block font-bold uppercase tracking-wider text-[9px]">Patient Name</span>
                <span className="font-bold text-gray-900 text-sm mt-0.5 block">{activePatient.name}</span>
              </div>
              <div>
                <span className="text-gray-400 block font-bold uppercase tracking-wider text-[9px]">Age / Gender</span>
                <span className="font-semibold text-gray-800 mt-1 block">{activePatient.age} Yrs, {activePatient.gender}</span>
              </div>
              <div>
                <span className="text-gray-400 block font-bold uppercase tracking-wider text-[9px]">Consultation Date</span>
                <span className="font-mono text-gray-800 mt-1 block">{activeRecord.date.split('-').reverse().join('/')}</span>
              </div>
              <div>
                <span className="text-gray-400 block font-bold uppercase tracking-wider text-[9px]">Physician / Doctor</span>
                <span className="font-semibold text-emerald-800 mt-1 block">Dr. Better Living</span>
              </div>
            </div>

            {/* Vitals Grid Block */}
            <div className="space-y-3">
              <h3 className="font-bold text-gray-900 text-xs uppercase tracking-wider border-b border-gray-100 pb-1 flex items-center space-x-1.5">
                <Activity className="w-4 h-4 text-emerald-600" />
                <span>Objective Clinical Vitals</span>
              </h3>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-teal-50 border border-teal-100/50 p-3.5 rounded-xl text-center print:bg-white print:border-gray-300">
                  <HeartPulse className="w-5 h-5 text-teal-600 mx-auto mb-1" />
                  <span className="text-[10px] uppercase font-bold text-teal-700 block">Blood Pressure</span>
                  <span className="text-base font-extrabold text-teal-950 font-mono">{activeRecord.bloodPressure}</span>
                </div>

                <div className="bg-red-50 border border-red-100/50 p-3.5 rounded-xl text-center print:bg-white print:border-gray-300">
                  <HeartPulse className="w-5 h-5 text-red-500 mx-auto mb-1 animate-pulse" />
                  <span className="text-[10px] uppercase font-bold text-red-700 block">Heart Rate</span>
                  <span className="text-base font-extrabold text-red-950 font-mono">{activeRecord.pulse} <span className="text-xs font-normal">bpm</span></span>
                </div>

                <div className="bg-amber-50 border border-amber-100/50 p-3.5 rounded-xl text-center print:bg-white print:border-gray-300">
                  <Thermometer className="w-5 h-5 text-amber-500 mx-auto mb-1" />
                  <span className="text-[10px] uppercase font-bold text-amber-700 block">Body Temperature</span>
                  <span className="text-base font-extrabold text-amber-950 font-mono">{activeRecord.temperature} <span className="text-xs font-normal">°C</span></span>
                </div>
              </div>
            </div>

            {/* Diagnosis and Symptoms */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-700">
              <div className="space-y-2">
                <h4 className="font-extrabold text-gray-900 uppercase tracking-wide text-[10px] text-emerald-800 border-b border-gray-100 pb-1">
                  Patient Symptoms (Subjective)
                </h4>
                <p className="bg-gray-50 p-3 rounded-lg border border-gray-100/50 leading-relaxed min-h-24 print:bg-white">
                  {activeRecord.symptoms}
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-extrabold text-gray-900 uppercase tracking-wide text-[10px] text-emerald-800 border-b border-gray-100 pb-1">
                  Clinical Diagnosis (Assessment)
                </h4>
                <p className="bg-emerald-50/20 p-3 rounded-lg border border-emerald-100/30 leading-relaxed font-bold text-emerald-950 min-h-24 print:bg-white print:border-gray-300">
                  {activeRecord.diagnosis}
                </p>
              </div>
            </div>

            {/* Prescribed herbal recipes and Steam */}
            <div className="space-y-5">
              
              {/* Prescribed Remedies */}
              <div className="space-y-2 text-xs">
                <h3 className="font-extrabold text-gray-900 uppercase tracking-wide text-[10px] text-emerald-800 border-b border-gray-100 pb-1 flex items-center space-x-1">
                  <Sparkles className="w-4.5 h-4.5 text-emerald-600" />
                  <span>Prescribed Natural Remedies & Botanical Formulas</span>
                </h3>
                <p className="bg-gray-50 p-4 rounded-lg border border-gray-100 leading-relaxed whitespace-pre-line print:bg-white print:border-gray-300">
                  {activeRecord.prescribedRemedies}
                </p>
              </div>

              {/* Steam Therapy Program */}
              {activeRecord.steamTherapyNotes && (
                <div className="space-y-2 text-xs">
                  <h3 className="font-extrabold text-[#0a3a24] uppercase tracking-wide text-[10px] border-b border-emerald-100 pb-1">
                    Steam Therapy & Hydro-Climatology Configs
                  </h3>
                  <div className="bg-emerald-50/40 p-4 rounded-lg border border-emerald-100 leading-relaxed print:bg-white print:border-gray-300">
                    {activeRecord.steamTherapyNotes}
                  </div>
                </div>
              )}

              {/* Physician Comments */}
              {activeRecord.notes && (
                <div className="space-y-2 text-xs">
                  <h3 className="font-extrabold text-gray-400 uppercase tracking-wide text-[9px] border-b border-gray-100 pb-1">
                    Physician's Private Comments / Prognosis
                  </h3>
                  <p className="italic text-gray-500 leading-normal pl-3 border-l-2 border-gray-300">
                    "{activeRecord.notes}"
                  </p>
                </div>
              )}
            </div>

            {/* Doctor's Signature space for printing */}
            <div className="hidden print:block pt-12">
              <div className="flex justify-between items-end">
                <div className="text-xs text-gray-400">
                  <p>Better Living Sanitarium - Electronic Health Record</p>
                  <p>Certified Desktop Backup System</p>
                </div>
                <div className="text-center w-48 border-t-2 border-gray-800 pt-1.5 text-xs text-gray-800 font-bold">
                  Dr. Better Living
                  <span className="block font-normal text-[10px] text-gray-500">Resident Physician Signature</span>
                </div>
              </div>
            </div>

          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400 space-y-3">
            <FileText className="w-12 h-12 text-gray-300" />
            <p className="text-sm">Please select a consultation record from the list to preview or print the files.</p>
          </div>
        )}
      </div>

      {/* Log Visit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-100 flex flex-col">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-emerald-50">
              <h3 className="font-bold text-emerald-950 text-base flex items-center space-x-2">
                <FileText className="w-5 h-5 text-emerald-700" />
                <span>Log New Patient Consultation Visit</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-700 font-bold text-lg p-1"
              >
                &times;
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              
              {/* Patient Selection */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block">Select Patient *</label>
                <select
                  required
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="" disabled>-- Select patient --</option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.gender}, {p.age} yrs)
                    </option>
                  ))}
                </select>
              </div>

              {/* Vitals row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 p-4 rounded-xl border border-gray-200">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 block">Blood Pressure (mmHg)</label>
                  <input
                    type="text"
                    required
                    value={bloodPressure}
                    onChange={(e) => setBloodPressure(e.target.value)}
                    placeholder="e.g. 120/80"
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 block">Pulse Rate (bpm)</label>
                  <input
                    type="number"
                    required
                    value={pulse}
                    onChange={(e) => setPulse(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 block">Temperature (°C)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={temperature}
                    onChange={(e) => setTemperature(Number(e.target.value))}
                    className="w-full px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Subjective symptoms */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block">Subjective Symptoms Reported</label>
                <textarea
                  rows={2}
                  required
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  placeholder="Describe pains, fatigue levels, digestion, sleep patterns..."
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"
                ></textarea>
              </div>

              {/* Assessment diagnosis */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block">Assessment / Clinical Diagnosis *</label>
                <input
                  type="text"
                  required
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="e.g. Diabetes Type 2 management checkup"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"
                />
              </div>

              {/* Prescriptions */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block">Prescribed Natural Remedies & Herbs</label>
                <textarea
                  rows={2}
                  value={prescribedRemedies}
                  onChange={(e) => setPrescribedRemedies(e.target.value)}
                  placeholder="e.g., Moringa decoction, Ginger root tea twice daily..."
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"
                ></textarea>
              </div>

              {/* Steam therapy notes */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block">Steam Cabin Therapy Session Details</label>
                <textarea
                  rows={2}
                  value={steamTherapyNotes}
                  onChange={(e) => setSteamTherapyNotes(e.target.value)}
                  placeholder="e.g. 30 minutes medium level steam with eucalyptus herbs added to the generator."
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"
                ></textarea>
              </div>

              {/* Private notes */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block">Physician's Private Notes</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Private notes, follow-up timelines..."
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"
                />
              </div>

              {/* Footer */}
              <div className="pt-4 border-t border-gray-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg text-xs font-bold hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 shadow-sm"
                >
                  Log Visit
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
