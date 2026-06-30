/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  CreditCard,
  Plus,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle2,
  AlertCircle,
  Receipt,
  User,
  Trash2
} from 'lucide-react';
import { BillingTransaction, Patient } from '../types';

interface BillingViewProps {
  billingTransactions: BillingTransaction[];
  patients: Patient[];
  onAddTransaction: (t: Omit<BillingTransaction, 'id'>) => void;
  onUpdateTransactionStatus: (id: string, status: BillingTransaction['status']) => void;
  onDeleteTransaction: (id: string) => void;
  selectedPatientId?: string | null;
}

export default function BillingView({
  billingTransactions,
  patients,
  onAddTransaction,
  onUpdateTransactionStatus,
  onDeleteTransaction,
  selectedPatientId = null,
}: BillingViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form Field States
  const [formType, setFormType] = useState<'Income' | 'Expense'>('Income');
  const [patientId, setPatientId] = useState(selectedPatientId || patients[0]?.id || '');
  const [category, setCategory] = useState('Steam Therapy');
  const [amount, setAmount] = useState<number>(2500);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'Paid' | 'Pending'>('Paid');

  const categories = {
    Income: ['Consultation', 'Steam Therapy', 'Herbs', 'Treatment Package'],
    Expense: ['Supplies', 'Utilities', 'Herbs Restock', 'Maintenance', 'Rent']
  };

  const handleTypeChange = (type: 'Income' | 'Expense') => {
    setFormType(type);
    setCategory(categories[type][0]);
    if (type === 'Income') {
      setAmount(2500);
      setStatus('Paid');
    } else {
      setAmount(1000);
      setStatus('Paid'); // Expenses are typically fully paid on logging
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formType === 'Income' && !patientId) return;
    if (amount <= 0) return;

    onAddTransaction({
      patientId: formType === 'Income' ? patientId : undefined,
      type: formType,
      category,
      amount: Number(amount),
      date,
      description: description.trim() || `${category} transaction`,
      status,
    });

    setDescription('');
    setIsModalOpen(false);
  };

  // Calculations
  const totalIncome = billingTransactions
    .filter(t => t.type === 'Income' && t.status === 'Paid')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalOutstanding = billingTransactions
    .filter(t => t.type === 'Income' && t.status === 'Pending')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = billingTransactions
    .filter(t => t.type === 'Expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netProfit = totalIncome - totalExpenses;

  // Filter Transactions
  const filteredTransactions = billingTransactions.filter((trans) => {
    const patient = trans.patientId ? patients.find(p => p.id === trans.patientId) : null;
    const pName = patient ? patient.name.toLowerCase() : '';
    const desc = trans.description.toLowerCase();
    const cat = trans.category.toLowerCase();
    const query = searchTerm.toLowerCase();

    const matchesSearch = pName.includes(query) || desc.includes(query) || cat.includes(query);
    const matchesType = typeFilter === 'All' || trans.type === typeFilter || (typeFilter === 'Pending' && trans.status === 'Pending');

    return matchesSearch && matchesType;
  });

  // Sort by date descending
  const sortedTransactions = [...filteredTransactions].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 p-6 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Ledger & Transaction Logs</h2>
          <p className="text-gray-500 text-sm mt-0.5">Track therapeutic invoices, outstanding patient balances, and sanitarium expenses</p>
        </div>
        <button
          onClick={() => {
            if (selectedPatientId) setPatientId(selectedPatientId);
            setIsModalOpen(true);
          }}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Write Invoice / Expense</span>
        </button>
      </div>

      {/* Financial Bento Summary row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total revenue */}
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Total Received (Revenue)</span>
            <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-xl font-extrabold text-emerald-950 font-mono">KSh {totalIncome.toLocaleString()}</p>
            <p className="text-[10px] text-gray-400 mt-1">Sum of fully settled patient receipts</p>
          </div>
        </div>

        {/* Outstanding Invoices */}
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Outstanding Balances</span>
            <div className="p-2 bg-red-50 rounded-lg text-red-600">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-xl font-extrabold text-red-600 font-mono">KSh {totalOutstanding.toLocaleString()}</p>
            <p className="text-[10px] text-red-400 mt-1">Pending payments to be collected</p>
          </div>
        </div>

        {/* Total expenses */}
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Total Expenditures</span>
            <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-xl font-extrabold text-amber-950 font-mono">KSh {totalExpenses.toLocaleString()}</p>
            <p className="text-[10px] text-gray-400 mt-1">Power bills, herb procurement, upkeep</p>
          </div>
        </div>

        {/* Net Profit */}
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Net Cash Flow</span>
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className={`text-xl font-extrabold font-mono ${netProfit >= 0 ? 'text-teal-700' : 'text-red-700'}`}>
              KSh {netProfit.toLocaleString()}
            </p>
            <p className="text-[10px] text-gray-400 mt-1">Net profit after expenses deduction</p>
          </div>
        </div>
      </div>

      {/* Filters and search bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="md:col-span-3 relative">
          <Search className="w-4 h-4 absolute left-3 top-3.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search transactions by patient, invoice description, or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:bg-white"
          />
        </div>

        <div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 bg-white font-bold text-gray-700"
          >
            <option value="All">All Transactions</option>
            <option value="Income">Income (Payments)</option>
            <option value="Pending">Outstanding Invoices</option>
            <option value="Expense">Expenses (Outflow)</option>
          </select>
        </div>
      </div>

      {/* Transactions Table List */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-4 bg-gray-50 border-b border-gray-100 grid grid-cols-12 text-xs font-bold text-gray-500 uppercase tracking-wider">
          <div className="col-span-2">Date</div>
          <div className="col-span-3">Details / Description</div>
          <div className="col-span-2">Ledger Category</div>
          <div className="col-span-2">Flow Type</div>
          <div className="col-span-2 text-right">Amount (KSh)</div>
          <div className="col-span-1 text-right">Actions</div>
        </div>

        <div className="divide-y divide-gray-100">
          {sortedTransactions.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              <CreditCard className="w-12 h-12 mx-auto text-gray-300 mb-2 animate-bounce-slow" />
              <p className="text-sm">No recorded financial ledger logs found.</p>
            </div>
          ) : (
            sortedTransactions.map((t) => {
              const patient = t.patientId ? patients.find(p => p.id === t.patientId) : null;
              return (
                <div key={t.id} className="p-4 grid grid-cols-12 items-center text-xs hover:bg-gray-50/50 transition-colors">
                  
                  {/* Date */}
                  <div className="col-span-2 font-mono text-gray-500 font-semibold">
                    {t.date.split('-').reverse().join('/')}
                  </div>

                  {/* Description / Patient */}
                  <div className="col-span-3">
                    {t.type === 'Income' ? (
                      <div>
                        <span className="font-bold text-gray-800 block">{patient?.name || 'Deleted Patient'}</span>
                        <span className="text-[10px] text-gray-400 truncate block">{t.description}</span>
                      </div>
                    ) : (
                      <div>
                        <span className="font-bold text-amber-800 block">Sanitarium Expenditure</span>
                        <span className="text-[10px] text-gray-400 truncate block">{t.description}</span>
                      </div>
                    )}
                  </div>

                  {/* Category */}
                  <div className="col-span-2 font-semibold text-gray-600">
                    {t.category}
                  </div>

                  {/* Flow Type */}
                  <div className="col-span-2 flex items-center space-x-2">
                    {t.type === 'Income' ? (
                      t.status === 'Paid' ? (
                        <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-green-200 flex items-center space-x-1">
                          <ArrowUpRight className="w-3 h-3 text-green-600" />
                          <span>Income (Paid)</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            if (confirm(`Do you want to settle the outstanding balance of KSh ${t.amount.toLocaleString()}?`)) {
                              onUpdateTransactionStatus(t.id, 'Paid');
                            }
                          }}
                          className="bg-red-50 hover:bg-red-100 text-red-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-red-200 flex items-center space-x-1 cursor-pointer transition-all"
                          title="Click to settle balance"
                        >
                          <Clock className="w-3 h-3 text-red-500 animate-pulse" />
                          <span>Pending Invoice</span>
                        </button>
                      )
                    ) : (
                      <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-200 flex items-center space-x-1">
                        <ArrowDownRight className="w-3 h-3 text-amber-600" />
                        <span>Expense (Paid)</span>
                      </span>
                    )}
                  </div>

                  {/* Amount */}
                  <div className={`col-span-2 font-mono font-bold text-right text-sm ${t.type === 'Income' ? 'text-emerald-700' : 'text-amber-800'}`}>
                    {t.type === 'Income' ? '+' : '-'} {t.amount.toLocaleString()}
                  </div>

                  {/* Delete Action */}
                  <div className="col-span-1 text-right">
                    <button
                      onClick={() => {
                        if (confirm('Are you sure you want to delete this ledger entry?')) {
                          onDeleteTransaction(t.id);
                        }
                      }}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded transition-all"
                      title="Remove transaction"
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

      {/* Transaction billing form Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full border border-gray-100 flex flex-col">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-emerald-50">
              <h3 className="font-bold text-emerald-950 text-base flex items-center space-x-2">
                <CreditCard className="w-5 h-5 text-emerald-700" />
                <span>Log Financial Ledger Entry</span>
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
              
              {/* Type Switcher: Income (Invoice) or Expense */}
              <div className="flex space-x-3 bg-gray-50 p-1.5 rounded-lg border border-gray-100">
                <button
                  type="button"
                  onClick={() => handleTypeChange('Income')}
                  className={`flex-1 py-2 text-xs font-extrabold rounded-md text-center transition-all ${
                    formType === 'Income'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  Patient Invoice (Income)
                </button>
                <button
                  type="button"
                  onClick={() => handleTypeChange('Expense')}
                  className={`flex-1 py-2 text-xs font-extrabold rounded-md text-center transition-all ${
                    formType === 'Expense'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  Sanitarium Cost (Expense)
                </button>
              </div>

              {/* Form fields conditional */}
              {formType === 'Income' && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 block">Select Patient Profile *</label>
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
              )}

              {/* Category selector */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block">Transaction Category *</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white"
                >
                  {categories[formType].map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Amount and Date */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 block">Amount (KSh) *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 block">Log Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono"
                  />
                </div>
              </div>

              {/* Status (For Income only) */}
              {formType === 'Income' && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 block">Payment Settlement Status *</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white"
                  >
                    <option value="Paid">Paid / Settled instantly</option>
                    <option value="Pending">Pending / Outstanding balance</option>
                  </select>
                </div>
              )}

              {/* Description */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block">Transaction Description Notes</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={formType === 'Income' ? 'e.g., 30-min steam with lavender inhalant' : 'e.g. Electricity bill for steam boilers'}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none"
                ></textarea>
              </div>

              {/* Actions */}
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
                  Save Entry
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
