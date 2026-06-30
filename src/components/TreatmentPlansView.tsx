/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Sprout,
  Plus,
  Trash2,
  Calendar,
  Thermometer,
  BookOpen,
  Search,
  Filter,
  User,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Patient, TreatmentPlan, HerbItem } from '../types';

interface TreatmentPlansViewProps {
  treatmentPlans: TreatmentPlan[];
  patients: Patient[];
  herbs: HerbItem[];
  onAddTreatmentPlan: (plan: Omit<TreatmentPlan, 'id'>) => void;
  onUpdatePlanStatus: (id: string, status: TreatmentPlan['status']) => void;
  onDeletePlan: (id: string) => void;
  selectedPatientId?: string | null;
}

export default function TreatmentPlansView({
  treatmentPlans,
  patients,
  herbs,
  onAddTreatmentPlan,
  onUpdatePlanStatus,
  onDeletePlan,
  selectedPatientId = null,
}: TreatmentPlansViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form Fields State
  const [patientId, setPatientId] = useState(selectedPatientId || patients[0]?.id || '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('');
  const [steamDuration, setSteamDuration] = useState<number>(30);
  const [steamTemp, setSteamTemp] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [steamHerbs, setSteamHerbs] = useState<string[]>([]);
  
  // Custom herbal prescriptions
  const [prescribedHerbs, setPrescribedHerbs] = useState<{ herbId: string; dosage: string }[]>([
    { herbId: herbs[0]?.id || '', dosage: '1 cup twice daily before meals' }
  ]);

  const handleAddHerbRow = () => {
    setPrescribedHerbs([...prescribedHerbs, { herbId: herbs[0]?.id || '', dosage: '' }]);
  };

  const handleRemoveHerbRow = (idx: number) => {
    const list = [...prescribedHerbs];
    list.splice(idx, 1);
    setPrescribedHerbs(list);
  };

  const handleHerbRowChange = (idx: number, field: 'herbId' | 'dosage', value: string) => {
    const list = [...prescribedHerbs];
    list[idx][field] = value;
    setPrescribedHerbs(list);
  };

  const handleSteamHerbToggle = (herbName: string) => {
    if (steamHerbs.includes(herbName)) {
      setSteamHerbs(steamHerbs.filter(h => h !== herbName));
    } else {
      setSteamHerbs([...steamHerbs, herbName]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !title || !endDate) return;

    onAddTreatmentPlan({
      patientId,
      title,
      description,
      startDate,
      endDate,
      herbalRemedies: prescribedHerbs.filter(ph => ph.herbId !== ''),
      steamTherapy: {
        durationMinutes: Number(steamDuration),
        temperatureLevel: steamTemp,
        herbsUsed: steamHerbs,
      },
      status: 'Active',
    });

    // Reset states
    setTitle('');
    setDescription('');
    setEndDate('');
    setSteamHerbs([]);
    setPrescribedHerbs([{ herbId: herbs[0]?.id || '', dosage: '1 cup twice daily before meals' }]);
    setIsModalOpen(false);
  };

  // Filters
  const filteredPlans = treatmentPlans.filter((plan) => {
    const patient = patients.find(p => p.id === plan.patientId);
    const pName = patient ? patient.name.toLowerCase() : '';
    const titleMatch = plan.title.toLowerCase().includes(searchTerm.toLowerCase());
    const descMatch = plan.description.toLowerCase().includes(searchTerm.toLowerCase());
    const queryMatch = pName.includes(searchTerm.toLowerCase()) || titleMatch || descMatch;

    const statusMatch = statusFilter === 'All' || plan.status === statusFilter;
    return queryMatch && statusMatch;
  });

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 p-6 space-y-6">
      
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Therapy Treatment Plans</h2>
          <p className="text-gray-500 text-sm mt-0.5">Holistic herbal and steam-bath wellness protocols</p>
        </div>
        <button
          onClick={() => {
            if (selectedPatientId) setPatientId(selectedPatientId);
            setIsModalOpen(true);
          }}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Build Therapy Plan</span>
        </button>
      </div>

      {/* Filter and Search controls */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="md:col-span-3 relative">
          <Search className="w-4 h-4 absolute left-3 top-3.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by plan name, therapy description or patient..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:bg-white"
          />
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white font-bold text-gray-700"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active Plans</option>
            <option value="Completed">Completed</option>
            <option value="Suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Plans Bento List */}
      {filteredPlans.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-12 text-center text-gray-400 max-w-lg mx-auto">
          <Sprout className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <p className="text-sm font-semibold">No therapy treatment plans matching filters.</p>
          <p className="text-xs text-gray-400 mt-1">Press 'Build Therapy Plan' to draft a customized natural health program.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredPlans.map((plan) => {
            const patient = patients.find(p => p.id === plan.patientId);
            return (
              <div key={plan.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 space-y-4 hover:shadow-md transition-all flex flex-col justify-between">
                
                {/* Plan Header */}
                <div className="space-y-1">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] uppercase font-mono bg-emerald-50 text-emerald-800 border border-emerald-100 px-2 py-0.5 rounded font-bold">
                      Protocol
                    </span>
                    
                    {/* Status Select dropdown directly in the card */}
                    <select
                      value={plan.status}
                      onChange={(e) => onUpdatePlanStatus(plan.id, e.target.value as any)}
                      className={`text-[10px] font-bold border rounded-full px-2.5 py-0.5 outline-none bg-white cursor-pointer ${
                        plan.status === 'Active'
                          ? 'text-emerald-700 border-emerald-200 bg-emerald-50'
                          : plan.status === 'Completed'
                          ? 'text-blue-700 border-blue-200 bg-blue-50'
                          : 'text-red-700 border-red-200 bg-red-50'
                      }`}
                    >
                      <option value="Active">Active</option>
                      <option value="Completed">Completed</option>
                      <option value="Suspended">Suspended</option>
                    </select>
                  </div>

                  <h3 className="font-extrabold text-gray-900 text-base">{plan.title}</h3>
                  <div className="flex items-center space-x-1.5 text-xs text-emerald-800 font-bold bg-emerald-50/50 p-1 px-2.5 rounded-lg w-max">
                    <User className="w-3.5 h-3.5" />
                    <span>{patient?.name || 'Deleted Patient'}</span>
                  </div>
                </div>

                {/* Plan Description */}
                <p className="text-xs text-gray-600 leading-relaxed bg-gray-50 p-3 rounded-lg border border-gray-100">
                  {plan.description}
                </p>

                {/* Herbal Decoctions List */}
                <div className="space-y-2 border-t border-gray-100 pt-3 flex-1">
                  <h4 className="text-[10px] uppercase font-bold text-gray-400 flex items-center space-x-1">
                    <BookOpen className="w-3 h-3 text-emerald-600" />
                    <span>Dietary Herb Recipes & Dosage</span>
                  </h4>
                  <ul className="space-y-1.5 text-xs text-gray-700">
                    {plan.herbalRemedies.map((ph, idx) => {
                      const herb = herbs.find(h => h.id === ph.herbId);
                      return (
                        <li key={idx} className="flex justify-between p-1 hover:bg-gray-50 rounded">
                          <span className="font-bold text-gray-800">{herb?.name || 'Herb Supplement'}</span>
                          <span className="text-gray-500 text-right">{ph.dosage}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* Steam therapy details */}
                <div className="bg-emerald-50/40 p-3.5 rounded-lg border border-emerald-100/50 space-y-1">
                  <h4 className="text-[10px] uppercase font-bold text-emerald-800 flex items-center space-x-1">
                    <Thermometer className="w-3 h-3" />
                    <span>Steam Hydro-Climatology</span>
                  </h4>
                  <div className="flex justify-between text-xs text-emerald-950 font-semibold font-mono">
                    <span>Duration: {plan.steamTherapy.durationMinutes} mins</span>
                    <span>Level: {plan.steamTherapy.temperatureLevel} Heat</span>
                  </div>
                  {plan.steamTherapy.herbsUsed.length > 0 && (
                    <div className="text-[10px] text-emerald-700 leading-none pt-1">
                      <strong>Inhalants:</strong> {plan.steamTherapy.herbsUsed.join(', ')}
                    </div>
                  )}
                </div>

                {/* Dates & Actions */}
                <div className="flex justify-between items-center border-t border-gray-100 pt-3 mt-2 text-[10px] text-gray-400 font-mono">
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{plan.startDate.split('-').reverse().join('/')} - {plan.endDate.split('-').reverse().join('/')}</span>
                  </div>
                  <button
                    onClick={() => {
                      if (confirm('Are you sure you want to delete this treatment plan?')) {
                        onDeletePlan(plan.id);
                      }
                    }}
                    className="p-1.5 hover:bg-red-50 text-red-500 hover:text-red-700 rounded transition-all"
                    title="Delete plan"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Build Therapy Plan Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-100 flex flex-col">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-emerald-50">
              <h3 className="font-bold text-emerald-950 text-base flex items-center space-x-2">
                <Sprout className="w-5 h-5 text-emerald-700" />
                <span>Build New Natural Therapy Plan</span>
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
              
              {/* Row 1: Patient and Plan Title */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 block">Patient Profile *</label>
                  <select
                    required
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white"
                  >
                    <option value="" disabled>-- Select patient --</option>
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 block">Plan Program Title *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Chronic Hypertension Management"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                  />
                </div>
              </div>

              {/* Row 2: Program Description */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block">Program Protocol Summary</label>
                <textarea
                  rows={2}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Outline the health goal and holistic approach..."
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"
                ></textarea>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 block">Start Date</label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 block">End Date *</label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono"
                  />
                </div>
              </div>

              {/* Herbal recipes (Dynamic row listing) */}
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-extrabold text-emerald-900 uppercase tracking-wider">Dietary Herbs & Decoctions</h4>
                  <button
                    type="button"
                    onClick={handleAddHerbRow}
                    className="text-xs font-bold text-emerald-600 hover:text-emerald-800"
                  >
                    + Add Herb
                  </button>
                </div>
                
                <div className="space-y-2">
                  {prescribedHerbs.map((ph, idx) => (
                    <div key={idx} className="flex gap-2 items-center">
                      <select
                        value={ph.herbId}
                        onChange={(e) => handleHerbRowChange(idx, 'herbId', e.target.value)}
                        className="flex-1 px-2.5 py-1.5 border border-gray-200 bg-white rounded text-xs"
                      >
                        <option value="" disabled>-- Select Herb --</option>
                        {herbs.map(h => (
                          <option key={h.id} value={h.id}>{h.name}</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="e.g. 1 cup morning and evening"
                        value={ph.dosage}
                        required
                        onChange={(e) => handleHerbRowChange(idx, 'dosage', e.target.value)}
                        className="flex-1 px-2.5 py-1.5 border border-gray-200 rounded text-xs"
                      />
                      {prescribedHerbs.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveHerbRow(idx)}
                          className="text-red-500 text-xs font-bold px-1"
                        >
                          &times;
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Steam therapy config */}
              <div className="bg-emerald-50/20 p-4 rounded-xl border border-emerald-100 space-y-3">
                <h4 className="text-xs font-extrabold text-emerald-900 uppercase tracking-wider">Steam cabin specifications</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500 block">Cabin Duration (Minutes)</label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="120"
                      value={steamDuration}
                      onChange={(e) => setSteamDuration(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 border border-gray-200 rounded text-xs"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500 block">Heat Intensity Level</label>
                    <select
                      value={steamTemp}
                      onChange={(e) => setSteamTemp(e.target.value as any)}
                      className="w-full px-2.5 py-1.5 border border-gray-200 bg-white rounded text-xs"
                    >
                      <option value="Low">Low Heat</option>
                      <option value="Medium">Medium Heat</option>
                      <option value="High">High Heat</option>
                    </select>
                  </div>
                </div>

                {/* Steam herbs selector tags */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-500 block">Vaporizing Herbs (Click to include in generator)</label>
                  <div className="flex flex-wrap gap-1.5">
                    {herbs.map((h) => {
                      const isSelected = steamHerbs.includes(h.name);
                      return (
                        <button
                          key={h.id}
                          type="button"
                          onClick={() => handleSteamHerbToggle(h.name)}
                          className={`px-2 py-1 text-[10px] font-semibold rounded-md border transition-all ${
                            isSelected
                              ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                              : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {h.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Actions Footer */}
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
                  Build Protocol
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
