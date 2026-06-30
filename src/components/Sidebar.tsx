/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  LayoutDashboard,
  Users,
  FileText,
  Sprout,
  Calendar,
  Leaf,
  CreditCard,
  BarChart2,
  FolderOpen,
  Database,
  Settings,
  Power,
  ShieldCheck,
} from 'lucide-react';
import { ActiveTab } from '../types';
import logoUrl from '../assets/logo.jpg';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  doctorName: string;
  doctorPhoto?: string;
  onExitApp?: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, doctorName, doctorPhoto, onExitApp }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'patients', label: 'Patients', icon: Users },
    { id: 'medical-records', label: 'Medical Records', icon: FileText },
    { id: 'treatment-plans', label: 'Treatment Plans', icon: Sprout },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'inventory', label: 'Inventory (Herbs)', icon: Leaf },
    { id: 'billing', label: 'Billing & Payments', icon: CreditCard },
    { id: 'reports', label: 'Reports', icon: BarChart2 },
    { id: 'documents', label: 'Documents', icon: FolderOpen },
    { id: 'backup', label: 'Backup & Restore', icon: Database },
    { id: 'audit-log', label: 'Security Audit Log', icon: ShieldCheck },
    { id: 'settings', label: 'Settings', icon: Settings },
  ] as const;

  return (
    <div className="w-60 bg-slate-50 text-slate-900 flex flex-col h-full border-r border-slate-200">
      {/* Brand Header */}
      <div className="p-4 flex flex-col items-center justify-center border-b border-slate-200 bg-white">
        <div className="w-12 h-12 rounded-full overflow-hidden flex items-center justify-center shadow-md border border-emerald-600 mb-2">
          <img src={logoUrl} className="w-full h-full object-cover" alt="Better Living Logo" referrerPolicy="no-referrer" />
        </div>
        <h1 className="text-sm font-bold tracking-wide text-center leading-tight text-slate-800">Better Living</h1>
        <p className="text-[10px] text-emerald-700 font-mono tracking-widest uppercase mt-0.5">Sanitarium</p>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1 scrollbar-thin">
        <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2.5 px-3">Main Menu</div>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`sidebar-btn-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-2.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 group ${
                isActive
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}

        {/* Exit Button */}
        <button
          id="sidebar-btn-exit"
          onClick={() => {
            if (confirm('Are you sure you want to exit the application and lock the physician console?')) {
              if (onExitApp) {
                onExitApp();
              } else {
                window.close();
              }
            }
          }}
          className="w-full flex items-center space-x-2.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 text-red-600 hover:bg-red-50 hover:text-red-800 mt-4 cursor-pointer"
        >
          <Power className="w-4 h-4 flex-shrink-0 text-red-500" />
          <span>Exit App</span>
        </button>
      </nav>

      {/* Doctor Status Footer */}
      <div className="p-3 bg-white border-t border-slate-200 text-xs space-y-2">
        <div className="flex items-center space-x-2">
          {doctorPhoto ? (
            <img src={doctorPhoto} className="w-6 h-6 object-cover rounded-full border border-slate-200" alt="Doctor avatar" />
          ) : (
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
          )}
          <span className="text-slate-700 font-semibold truncate text-[11px]" title={doctorName}>
            {doctorName}
          </span>
        </div>
        <div className="flex items-center justify-between text-slate-400 font-mono text-[9px]">
          <span>DB: Local Desktop</span>
          <span>v1.0.0</span>
        </div>
      </div>
    </div>
  );
}
