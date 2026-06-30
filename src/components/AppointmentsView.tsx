/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Plus,
  Search,
  Trash2,
  User,
  AlertCircle,
  CheckCircle2,
  Play
} from 'lucide-react';
import { Appointment, Patient } from '../types';

interface AppointmentsViewProps {
  appointments: Appointment[];
  patients: Patient[];
  onAddAppointment: (appt: Omit<Appointment, 'id'>) => void;
  onUpdateAppointmentStatus: (id: string, status: Appointment['status']) => void;
  onDeleteAppointment: (id: string) => void;
  selectedPatientId?: string | null;
}

export default function AppointmentsView({
  appointments,
  patients,
  onAddAppointment,
  onUpdateAppointmentStatus,
  onDeleteAppointment,
  selectedPatientId = null,
}: AppointmentsViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form Fields State
  const [patientId, setPatientId] = useState(selectedPatientId || patients[0]?.id || '');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('09:00 AM');
  const [purpose, setPurpose] = useState('');

  const timeSlots = [
    '08:00 AM', '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '12:00 PM', '01:00 PM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '05:00 PM'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId || !date || !time || !purpose.trim()) return;

    onAddAppointment({
      patientId,
      date,
      time,
      purpose,
      status: 'Pending',
    });

    setPurpose('');
    setIsModalOpen(false);
  };

  // Status style
  const getStatusColor = (status: Appointment['status']) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-800 border border-green-200';
      case 'In Progress':
        return 'bg-blue-100 text-blue-800 border border-blue-200 animate-pulse';
      case 'Pending':
        return 'bg-amber-100 text-amber-800 border border-amber-200';
      case 'Cancelled':
        return 'bg-red-100 text-red-800 border border-red-200';
    }
  };

  // Filters
  const filteredAppointments = appointments.filter((appt) => {
    const patient = patients.find(p => p.id === appt.patientId);
    const pName = patient ? patient.name.toLowerCase() : '';
    const purp = appt.purpose.toLowerCase();
    const query = searchTerm.toLowerCase();

    const matchesSearch = pName.includes(query) || purp.includes(query);
    const matchesDate = !dateFilter || appt.date === dateFilter;

    return matchesSearch && matchesDate;
  });

  // Sort chronological
  const sortedAppointments = [...filteredAppointments].sort((a, b) => {
    // Sort by date then by time slot roughly
    const dateComp = a.date.localeCompare(b.date);
    if (dateComp !== 0) return dateComp;
    return a.time.localeCompare(b.time);
  });

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 p-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Appointments Scheduler</h2>
          <p className="text-gray-500 text-sm mt-0.5">Manage patient therapeutic schedules and slots</p>
        </div>
        <button
          onClick={() => {
            if (selectedPatientId) setPatientId(selectedPatientId);
            setIsModalOpen(true);
          }}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Book Appointment</span>
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 absolute left-3 top-3.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by patient name or purpose..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:bg-white"
          />
        </div>

        <div>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white font-semibold text-gray-700"
          />
        </div>

        <div>
          <button
            onClick={() => {
              setDateFilter('');
              setSearchTerm('');
            }}
            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-600 py-2.5 rounded-lg text-xs font-bold transition-all"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {/* Slots List */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-4 bg-gray-50 border-b border-gray-100 grid grid-cols-12 text-xs font-bold text-gray-500 uppercase tracking-wider">
          <div className="col-span-3">Patient</div>
          <div className="col-span-2">Date</div>
          <div className="col-span-2">Scheduled Time</div>
          <div className="col-span-3">Therapeutic Purpose</div>
          <div className="col-span-2 text-right">Administrative Actions</div>
        </div>

        <div className="divide-y divide-gray-100">
          {sortedAppointments.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              <Calendar className="w-12 h-12 mx-auto text-gray-300 mb-2" />
              <p className="text-sm">No scheduled appointments logged.</p>
            </div>
          ) : (
            sortedAppointments.map((appt) => {
              const patient = patients.find(p => p.id === appt.patientId);
              return (
                <div key={appt.id} className="p-4 grid grid-cols-12 items-center text-xs hover:bg-gray-50/50 transition-colors">
                  
                  {/* Patient */}
                  <div className="col-span-3 flex items-center space-x-3">
                    <div className="w-7 h-7 bg-emerald-100 text-emerald-800 font-extrabold rounded-full flex items-center justify-center text-[10px]">
                      {patient ? patient.name.split(' ').map(n => n[0]).join('').substring(0, 2) : '??'}
                    </div>
                    <div>
                      <span className="font-bold text-gray-800 block">{patient?.name || 'Deleted Patient'}</span>
                      <span className="text-[10px] text-gray-400">{patient?.phone || 'No phone'}</span>
                    </div>
                  </div>

                  {/* Date */}
                  <div className="col-span-2 font-mono text-gray-600 font-semibold">
                    {appt.date.split('-').reverse().join('/')}
                  </div>

                  {/* Time */}
                  <div className="col-span-2 flex items-center space-x-1.5 text-emerald-900 font-bold font-mono">
                    <Clock className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{appt.time}</span>
                  </div>

                  {/* Purpose */}
                  <div className="col-span-3 font-medium text-gray-700 leading-relaxed">
                    {appt.purpose}
                  </div>

                  {/* Status / Controls */}
                  <div className="col-span-2 flex items-center justify-end space-x-2">
                    
                    {/* Status Dropdown selector */}
                    <select
                      value={appt.status}
                      onChange={(e) => onUpdateAppointmentStatus(appt.id, e.target.value as any)}
                      className={`text-[10px] font-extrabold border rounded px-2 py-1 outline-none cursor-pointer ${getStatusColor(appt.status)}`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>

                    <button
                      onClick={() => {
                        if (confirm('Are you sure you want to cancel and remove this appointment?')) {
                          onDeleteAppointment(appt.id);
                        }
                      }}
                      className="p-1.5 hover:bg-red-50 text-red-500 hover:text-red-700 rounded transition-all"
                      title="Delete appointment"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Booking Form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full border border-gray-100 flex flex-col">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-emerald-50">
              <h3 className="font-bold text-emerald-950 text-base flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-emerald-700" />
                <span>Book Patient Appointment</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-700 font-bold text-lg p-1"
              >
                &times;
              </button>
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              
              {/* Select Patient */}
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

              {/* Date */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block">Appointment Date *</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono"
                />
              </div>

              {/* Time Slots selector */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block">Preferred Time Slot *</label>
                <select
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white font-mono"
                >
                  {timeSlots.map((slot) => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>

              {/* Purpose */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block">Therapeutic / Clinical Purpose *</label>
                <textarea
                  rows={2}
                  required
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="e.g., Steam cabin therapy with lemon-grass rub-down"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"
                ></textarea>
              </div>

              {/* Action Buttons */}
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
                  Book Slot
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
