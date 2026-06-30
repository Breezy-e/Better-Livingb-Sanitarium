/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import {
  Users,
  Calendar,
  Activity,
  Leaf,
  CreditCard,
  Plus,
  ArrowRight,
  TrendingUp,
  Clock,
  HeartPulse,
} from 'lucide-react';
import { Patient, Appointment, HerbItem, BillingTransaction, TreatmentPlan, ActiveTab, MedicalRecord } from '../types';
import logoUrl from '../assets/logo.jpg';

interface DashboardViewProps {
  patients: Patient[];
  appointments: Appointment[];
  treatmentPlans: TreatmentPlan[];
  herbs: HerbItem[];
  billingTransactions: BillingTransaction[];
  medicalRecords: MedicalRecord[];
  setActiveTab: (tab: ActiveTab) => void;
  openAddPatientModal: () => void;
  openAddAppointmentModal: () => void;
  openAddTreatmentPlanModal: () => void;
  openRecordPaymentModal: () => void;
  openAdjustInventoryModal: () => void;
  openGenerateReportModal: () => void;
  isInstallable?: boolean;
  triggerPWAInstall?: () => void;
}

export default function DashboardView({
  patients,
  appointments,
  treatmentPlans,
  herbs,
  billingTransactions,
  medicalRecords,
  setActiveTab,
  openAddPatientModal,
  openAddAppointmentModal,
  openAddTreatmentPlanModal,
  openRecordPaymentModal,
  openAdjustInventoryModal,
  openGenerateReportModal,
  isInstallable = false,
  triggerPWAInstall,
}: DashboardViewProps) {
  // Dynamic Real-time clock
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  // 1. Calculate dynamic statistics
  const totalPatientsCount = patients.length;
  
  // Hardcoded or dynamically check today (let's assume "today" matches the sample or is June 28, 2026)
  const todayStr = "2026-06-28";
  const todayAppointments = appointments.filter(a => a.date === todayStr || a.date === currentTime.toISOString().split('T')[0]);
  const appointmentsCount = todayAppointments.length > 0 ? todayAppointments.length : appointments.length;

  const activeTreatmentsCount = treatmentPlans.filter(tp => tp.status === 'Active').length;
  
  const lowStockHerbs = herbs.filter(h => h.stockQty <= h.minQty);
  const lowStockCount = lowStockHerbs.length;

  // Outstanding balances (sum of Pending Income transactions)
  const outstandingBalance = billingTransactions
    .filter(t => t.type === 'Income' && t.status === 'Pending')
    .reduce((sum, t) => sum + t.amount, 0);

  // 2. Format Currency
  const formatCurrency = (val: number) => {
    return `KSh ${val.toLocaleString('en-US')}`;
  };

  // 3. Status pills styling
  const getAppointmentStatusStyle = (status: Appointment['status']) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-800 border border-green-200';
      case 'In Progress':
        return 'bg-blue-100 text-blue-800 border border-blue-200 animate-pulse';
      case 'Pending':
        return 'bg-amber-100 text-amber-800 border border-amber-200';
      case 'Cancelled':
        return 'bg-red-100 text-red-800 border border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  // 4. Initial colors for avatars
  const avatarColors = [
    'bg-teal-500 text-white',
    'bg-blue-500 text-white',
    'bg-purple-500 text-white',
    'bg-amber-500 text-white',
    'bg-indigo-500 text-white',
  ];

  // SVG Chart Dimensions & Coordinates calculation (Jan - Jun)
  // Data matching MONTHLY_OVERVIEW_CHART:
  // Jan: 12 pat, 45k rev
  // Feb: 18 pat, 62k rev
  // Mar: 35 pat, 110k rev
  // Apr: 22 pat, 85k rev
  // May: 28 pat, 105k rev
  // Jun: 32 pat, 128.75k rev
  const chartData = [
    { label: 'Jan', patients: 12, revenue: 45000 },
    { label: 'Feb', patients: 18, revenue: 62000 },
    { label: 'Mar', patients: 35, revenue: 110000 },
    { label: 'Apr', patients: 22, revenue: 85000 },
    { label: 'May', patients: 28, revenue: 105000 },
    { label: 'Jun', patients: 32, revenue: 128750 },
  ];

  // Chart width: 500, height: 180
  const width = 500;
  const height = 150;
  const paddingX = 40;
  const paddingY = 20;

  // Max bounds
  const maxPatients = 40;
  const maxRevenue = 200000;

  const getPatientCoords = (idx: number, val: number) => {
    const x = paddingX + (idx / (chartData.length - 1)) * (width - 2 * paddingX);
    const y = height - paddingY - (val / maxPatients) * (height - 2 * paddingY);
    return { x, y };
  };

  const getRevenueCoords = (idx: number, val: number) => {
    const x = paddingX + (idx / (chartData.length - 1)) * (width - 2 * paddingX);
    const y = height - paddingY - (val / maxRevenue) * (height - 2 * paddingY);
    return { x, y };
  };

  // Build SVG paths
  const patientPoints = chartData.map((d, i) => getPatientCoords(i, d.patients));
  const revenuePoints = chartData.map((d, i) => getRevenueCoords(i, d.revenue));

  const patientPath = patientPoints.reduce((acc, p, i) => i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`, '');
  const revenuePath = revenuePoints.reduce((acc, p, i) => i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`, '');

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-5 md:p-6 space-y-6 scrollbar-thin">
      
      {/* Dashboard Top Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-slate-800 uppercase tracking-tight">Clinical Operations Dashboard</h2>
          <p className="text-slate-500 text-xs mt-0.5">Real-time status monitoring, patient records, and botanical inventory indicators</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Real-time Dynamic Clock Panel */}
          <div className="flex items-center space-x-2.5 bg-slate-50 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg shadow-sm">
            <Clock className="w-4 h-4 text-emerald-700 animate-spin-slow" />
            <div className="text-right">
              <p className="text-[9px] font-bold text-slate-500 tracking-wider uppercase leading-none">{formatDate(currentTime)}</p>
              <p className="text-xs font-bold font-mono tracking-tight text-emerald-800 mt-1 leading-none">{formatTime(currentTime)}</p>
            </div>
          </div>
        </div>
      </div>


      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Patients */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-3xl font-light tracking-tight text-slate-900">{totalPatientsCount}</p>
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Total Patients</h4>
            </div>
            <div className="p-2.5 bg-emerald-50 rounded-lg text-emerald-700 border border-emerald-100">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <button
            onClick={() => setActiveTab('patients')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 flex items-center mt-4 group"
          >
            <span>View all files</span>
            <ArrowRight className="w-3 h-3 ml-1 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        {/* Appointments Today */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-3xl font-light tracking-tight text-slate-900">{appointmentsCount}</p>
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Appointments Today</h4>
            </div>
            <div className="p-2.5 bg-blue-50 rounded-lg text-blue-700 border border-blue-100">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <button
            onClick={() => setActiveTab('appointments')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 flex items-center mt-4 group"
          >
            <span>View today's schedule</span>
            <ArrowRight className="w-3 h-3 ml-1 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        {/* Active Treatments */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-3xl font-light tracking-tight text-slate-900">{activeTreatmentsCount}</p>
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Active Treatments</h4>
            </div>
            <div className="p-2.5 bg-purple-50 rounded-lg text-purple-700 border border-purple-100">
              <HeartPulse className="w-4 h-4" />
            </div>
          </div>
          <button
            onClick={() => setActiveTab('treatment-plans')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 flex items-center mt-4 group"
          >
            <span>View treatment logs</span>
            <ArrowRight className="w-3 h-3 ml-1 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        {/* Low Stock Items */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className={`text-3xl font-light tracking-tight ${lowStockCount > 0 ? 'text-red-600' : 'text-slate-900'}`}>{lowStockCount}</p>
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Low Stock Herbs</h4>
            </div>
            <div className={`p-2.5 rounded-lg border ${lowStockCount > 0 ? 'bg-red-50 text-red-700 border-red-100' : 'bg-amber-50 text-amber-700 border-amber-100'}`}>
              <Leaf className="w-4 h-4" />
            </div>
          </div>
          <button
            onClick={() => setActiveTab('inventory')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 flex items-center mt-4 group"
          >
            <span>Botanical inventory</span>
            <ArrowRight className="w-3 h-3 ml-1 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        {/* Outstanding Balances */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition-all">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xl font-bold text-slate-900 font-mono mt-0.5">{formatCurrency(outstandingBalance)}</p>
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-2">Outstanding Balances</h4>
            </div>
            <div className="p-2.5 bg-rose-50 rounded-lg text-rose-700 border border-rose-100">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <button
            onClick={() => setActiveTab('billing')}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-900 flex items-center mt-4 group"
          >
            <span>Financial reports</span>
            <ArrowRight className="w-3 h-3 ml-1 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>

      {/* Grid: Schedule, Recent Patients, Herb Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Today's Schedule */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-col h-[340px]">
          <div className="flex justify-between items-center pb-2.5 border-b border-slate-100">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center space-x-2">
              <Calendar className="w-3.5 h-3.5 text-emerald-700" />
              <span>Today's Schedule</span>
            </h3>
            <span className="text-[10px] text-slate-400 font-mono font-bold">{todayStr}</span>
          </div>

          <div className="flex-1 overflow-y-auto py-2 space-y-2.5 scrollbar-thin">
            {appointments.map((appt) => {
              const patient = patients.find(p => p.id === appt.patientId);
              return (
                <div key={appt.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 transition-colors border border-slate-50">
                  <div className="flex items-start space-x-2.5">
                    <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded w-14 text-center font-mono self-start mt-0.5 border border-emerald-100">
                      {appt.time}
                    </span>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-800">{patient?.name || "Unknown Patient"}</h4>
                      <p className="text-[10px] text-slate-500 line-clamp-1">{appt.purpose}</p>
                    </div>
                  </div>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${getAppointmentStatusStyle(appt.status)}`}>
                    {appt.status}
                  </span>
                </div>
              );
            })}
          </div>

          <button
            onClick={() => setActiveTab('appointments')}
            className="pt-2.5 border-t border-slate-100 text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center justify-center space-x-1 self-center w-full hover:bg-slate-50 py-1 rounded transition-all"
          >
            <span>View full schedule</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Recent Patients */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-col h-[340px]">
          <div className="flex justify-between items-center pb-2.5 border-b border-slate-100">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center space-x-2">
              <Users className="w-3.5 h-3.5 text-emerald-700" />
              <span>Recent Patient Activity</span>
            </h3>
          </div>

          <div className="flex-1 overflow-y-auto py-2 space-y-2.5 scrollbar-thin">
            {patients.slice(0, 5).map((patient, idx) => {
              const initials = patient.name.split(' ').map(n => n[0]).join('').substring(0, 2);
              const colorClass = avatarColors[idx % avatarColors.length];
              
              // Find latest medical record to show condition
              const latestRec = [...medicalRecords]
                .filter(r => r.patientId === patient.id)
                .sort((a,b) => b.date.localeCompare(a.date))[0];

              return (
                <div key={patient.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
                  <div className="flex items-center space-x-2.5">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-[10px] ${colorClass}`}>
                      {initials}
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-800">{patient.name}</h4>
                      <p className="text-[10px] text-slate-500 line-clamp-1">
                        {latestRec ? latestRec.diagnosis : 'No clinical logs yet'}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {patient.createdAt.split('-').reverse().join('/')}
                  </span>
                </div>
              );
            })}
          </div>

          <button
            onClick={() => setActiveTab('patients')}
            className="pt-2.5 border-t border-slate-100 text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center justify-center space-x-1 self-center w-full hover:bg-slate-50 py-1 rounded transition-all"
          >
            <span>View all files</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Inventory Status (Herbs) */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 flex flex-col h-[340px]">
          <div className="flex justify-between items-center pb-2.5 border-b border-slate-100">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider flex items-center space-x-2">
              <Leaf className="w-3.5 h-3.5 text-emerald-700" />
              <span>Botanical Inventory</span>
            </h3>
          </div>

          <div className="flex-1 overflow-y-auto py-2 space-y-3 scrollbar-thin">
            {herbs.slice(0, 5).map((herb) => {
              const isLow = herb.stockQty <= herb.minQty;
              const isVeryLow = herb.stockQty <= Math.ceil(herb.minQty / 3);
              const statusLabel = isVeryLow ? "Very Low" : isLow ? "Low" : "Good";
              const progressPct = Math.min(100, (herb.stockQty / (herb.minQty * 3)) * 100);

              return (
                <div key={herb.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-700">{herb.name}</span>
                    <div className="space-x-1.5 flex items-center">
                      <span className="text-slate-500 font-mono text-[10px]">{herb.stockQty} {herb.unit}</span>
                      <span className={`text-[8px] px-1.5 py-0.2 rounded font-bold uppercase tracking-wider ${
                        isVeryLow ? 'bg-red-50 text-red-700' : isLow ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'
                      }`}>
                        {statusLabel}
                      </span>
                    </div>
                  </div>
                  {/* Progress Bar matching the image */}
                  <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isVeryLow ? 'bg-red-500' : isLow ? 'bg-amber-500' : 'bg-emerald-600'
                      }`}
                      style={{ width: `${progressPct}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={() => setActiveTab('inventory')}
            className="pt-2.5 border-t border-slate-100 text-xs font-bold text-emerald-700 hover:text-emerald-900 flex items-center justify-center space-x-1 self-center w-full hover:bg-slate-50 py-1 rounded transition-all"
          >
            <span>View full inventory</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Bottom Row: Monthly Overview & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Monthly Overview (Custom SVG Line Chart) */}
        <div className="lg:col-span-8 bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col h-[340px]">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <div>
              <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Clinical Trends Overview</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Comparing clinical patient traffic and financial revenue trends</p>
            </div>
            
            {/* Legend Indicators */}
            <div className="flex space-x-3 text-[10px] font-bold uppercase tracking-wider">
              <div className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 block"></span>
                <span className="text-slate-600">Patients</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500 block"></span>
                <span className="text-slate-600">Revenue</span>
              </div>
            </div>
          </div>

          {/* Quick Mini Stats Column Row */}
          <div className="grid grid-cols-4 gap-2 py-2 bg-slate-50 border border-slate-100 rounded-lg my-2 px-2.5">
            <div className="text-center border-r border-slate-200 last:border-none">
              <span className="text-[8px] text-slate-400 font-bold uppercase tracking-widest block">New Patients</span>
              <span className="text-sm font-semibold text-slate-800 font-mono">32</span>
            </div>
            <div className="text-center border-r border-slate-200 last:border-none">
              <span className="text-[8px] text-slate-400 font-bold uppercase tracking-widest block">Completed</span>
              <span className="text-sm font-semibold text-slate-800 font-mono">24</span>
            </div>
            <div className="text-center border-r border-slate-200 last:border-none">
              <span className="text-[8px] text-slate-400 font-bold uppercase tracking-widest block">Revenue (Jun)</span>
              <span className="text-sm font-semibold text-slate-800 font-mono">KSh 128.7k</span>
            </div>
            <div className="text-center last:border-none">
              <span className="text-[8px] text-slate-400 font-bold uppercase tracking-widest block">Visits</span>
              <span className="text-sm font-semibold text-slate-800 font-mono">7</span>
            </div>
          </div>

          {/* Handdrawn Interactive SVG Chart Container */}
          <div className="flex-1 relative flex items-center justify-center pt-1">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full max-h-[160px]">
              {/* Grid Lines */}
              <line x1={paddingX} y1={paddingY} x2={width - paddingX} y2={paddingY} stroke="#f1f5f9" strokeWidth="1" />
              <line x1={paddingX} y1={height / 2} x2={width - paddingX} y2={height / 2} stroke="#f1f5f9" strokeWidth="1" />
              <line x1={paddingX} y1={height - paddingY} x2={width - paddingX} y2={height - paddingY} stroke="#e2e8f0" strokeWidth="1" />

              {/* Patient Line Path */}
              <path d={patientPath} fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              {patientPoints.map((pt, i) => (
                <circle key={`pat-${i}`} cx={pt.x} cy={pt.y} r="3" fill="#ffffff" stroke="#10b981" strokeWidth="1.5" className="cursor-pointer" />
              ))}

              {/* Revenue Line Path */}
              <path d={revenuePath} fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              {revenuePoints.map((pt, i) => (
                <circle key={`rev-${i}`} cx={pt.x} cy={pt.y} r="3" fill="#ffffff" stroke="#3b82f6" strokeWidth="1.5" className="cursor-pointer" />
              ))}

              {/* X Axis Labels */}
              {chartData.map((d, i) => {
                const x = paddingX + (i / (chartData.length - 1)) * (width - 2 * paddingX);
                return (
                  <text key={`lbl-${i}`} x={x} y={height - 4} fontSize="8" fill="#94a3b8" textAnchor="middle" fontWeight="bold">
                    {d.label}
                  </text>
                );
              })}

              {/* Left Y Axis (Patients) */}
              <text x={14} y={paddingY + 3} fontSize="7" fill="#10b981" fontWeight="bold">40</text>
              <text x={14} y={height / 2 + 2} fontSize="7" fill="#10b981" fontWeight="bold">20</text>
              <text x={14} y={height - paddingY + 2} fontSize="7" fill="#10b981" fontWeight="bold">0</text>

              {/* Right Y Axis (Revenue) */}
              <text x={width - 34} y={paddingY + 3} fontSize="7" fill="#3b82f6" fontWeight="bold">200K</text>
              <text x={width - 34} y={height / 2 + 2} fontSize="7" fill="#3b82f6" fontWeight="bold">100K</text>
              <text x={width - 34} y={height - paddingY + 2} fontSize="7" fill="#3b82f6" fontWeight="bold">0</text>
            </svg>
          </div>

          <button
            onClick={() => setActiveTab('reports')}
            className="text-xs font-bold text-center text-emerald-700 hover:text-emerald-900 mt-1 self-center flex items-center space-x-1"
          >
            <span>View detailed reports</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Quick Actions Panel */}
        <div className="lg:col-span-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col h-[340px]">
          <h3 className="font-bold text-slate-800 text-xs pb-2.5 border-b border-slate-100 uppercase tracking-wider flex items-center space-x-2">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-700" />
            <span>Clinical Tools</span>
          </h3>

          <div className="grid grid-cols-2 gap-2 py-3 flex-1">
            {/* Add Patient */}
            <button
              onClick={openAddPatientModal}
              className="flex flex-col items-center justify-center p-2 rounded-lg border border-emerald-100 bg-emerald-50/20 hover:bg-emerald-50 hover:border-emerald-200 transition-all text-center group"
            >
              <div className="p-1.5 bg-emerald-700 text-white rounded-md mb-1 shadow-sm">
                <Plus className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10px] font-bold text-emerald-900">Add Patient</span>
            </button>

            {/* New Appointment */}
            <button
              onClick={openAddAppointmentModal}
              className="flex flex-col items-center justify-center p-2 rounded-lg border border-blue-100 bg-blue-50/20 hover:bg-blue-50 hover:border-blue-200 transition-all text-center group"
            >
              <div className="p-1.5 bg-blue-700 text-white rounded-md mb-1 shadow-sm">
                <Plus className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10px] font-bold text-blue-900">Schedule Appt</span>
            </button>

            {/* Create Treatment Plan */}
            <button
              onClick={openAddTreatmentPlanModal}
              className="flex flex-col items-center justify-center p-2 rounded-lg border border-purple-100 bg-purple-50/20 hover:bg-purple-50 hover:border-purple-200 transition-all text-center group"
            >
              <div className="p-1.5 bg-purple-700 text-white rounded-md mb-1 shadow-sm">
                <Plus className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10px] font-bold text-purple-900 leading-tight">Therapy Plan</span>
            </button>

            {/* Record Payment */}
            <button
              onClick={openRecordPaymentModal}
              className="flex flex-col items-center justify-center p-2 rounded-lg border border-rose-100 bg-rose-50/20 hover:bg-rose-50 hover:border-rose-200 transition-all text-center group"
            >
              <div className="p-1.5 bg-rose-700 text-white rounded-md mb-1 shadow-sm">
                <Plus className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10px] font-bold text-rose-900">Record Fee</span>
            </button>

            {/* Adjust Inventory */}
            <button
              onClick={openAdjustInventoryModal}
              className="flex flex-col items-center justify-center p-2 rounded-lg border border-slate-200 bg-slate-50/40 hover:bg-slate-100 hover:border-slate-300 transition-all text-center group"
            >
              <div className="p-1.5 bg-slate-700 text-white rounded-md mb-1 shadow-sm">
                <Plus className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10px] font-bold text-slate-800">Adjust Herbs</span>
            </button>

            {/* Generate Report */}
            <button
              onClick={openGenerateReportModal}
              className="flex flex-col items-center justify-center p-2 rounded-lg border border-teal-100 bg-teal-50/20 hover:bg-teal-50 hover:border-teal-200 transition-all text-center group"
            >
              <div className="p-1.5 bg-teal-700 text-white rounded-md mb-1 shadow-sm">
                <Plus className="w-3.5 h-3.5" />
              </div>
              <span className="text-[10px] font-bold text-teal-900">Run Reports</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
