/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Leaf,
  Plus,
  Search,
  AlertTriangle,
  FileCheck,
  TrendingUp,
  Sliders,
  DollarSign,
  Briefcase
} from 'lucide-react';
import { HerbItem } from '../types';

interface InventoryViewProps {
  herbs: HerbItem[];
  onAddHerb: (herb: Omit<HerbItem, 'id'>) => void;
  onAdjustStock: (id: string, qty: number) => void;
  onDeleteHerb: (id: string) => void;
}

export default function InventoryView({
  herbs,
  onAddHerb,
  onAdjustStock,
  onDeleteHerb,
}: InventoryViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [selectedHerbId, setSelectedHerbId] = useState<string | null>(null);

  // Add Herb form fields
  const [name, setName] = useState('');
  const [scientificName, setScientificName] = useState('');
  const [stockQty, setStockQty] = useState<number>(10);
  const [minQty, setMinQty] = useState<number>(3);
  const [unit, setUnit] = useState('Kg');
  const [pricePerUnit, setPricePerUnit] = useState<number>(1000);

  // Adjust stock fields
  const [adjustAmount, setAdjustAmount] = useState<number>(1);
  const [adjustType, setAdjustType] = useState<'add' | 'deduct'>('add');
  const [adjustReason, setAdjustReason] = useState('Purchase replenishment');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !unit.trim()) return;

    onAddHerb({
      name,
      scientificName: scientificName.trim() || undefined,
      stockQty: Number(stockQty),
      minQty: Number(minQty),
      unit,
      pricePerUnit: Number(pricePerUnit),
    });

    // Reset fields
    setName('');
    setScientificName('');
    setStockQty(10);
    setMinQty(3);
    setUnit('Kg');
    setPricePerUnit(1000);
    setIsAddModalOpen(false);
  };

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHerbId) return;

    const qtyMultiplier = adjustType === 'add' ? 1 : -1;
    const adjustVal = Number(adjustAmount) * qtyMultiplier;

    onAdjustStock(selectedHerbId, adjustVal);
    setIsAdjustModalOpen(false);
    setAdjustAmount(1);
    setAdjustReason('Restocked supply');
  };

  const filteredHerbs = herbs.filter((herb) => {
    const term = searchTerm.toLowerCase();
    const nameMatch = herb.name.toLowerCase().includes(term);
    const scientificMatch = herb.scientificName?.toLowerCase().includes(term) || false;
    return nameMatch || scientificMatch;
  });

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 p-6 space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-xl border border-gray-100 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Botanical Inventory (Herbs)</h2>
          <p className="text-gray-500 text-sm mt-0.5">Track and manage organic herbs, dried leaves, and botanical stocks</p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Herb</span>
        </button>
      </div>

      {/* Stats Summary Panel */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
            <Leaf className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Total registered varieties</p>
            <p className="text-lg font-extrabold text-gray-900">{herbs.length} Herbs</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-amber-50 rounded-lg text-amber-600">
            <AlertTriangle className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Low Stock alerts</p>
            <p className="text-lg font-extrabold text-gray-900">
              {herbs.filter(h => h.stockQty <= h.minQty && h.stockQty > Math.ceil(h.minQty / 3)).length} Items
            </p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-red-50 rounded-lg text-red-600">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Critically low items</p>
            <p className="text-lg font-extrabold text-gray-900">
              {herbs.filter(h => h.stockQty <= Math.ceil(h.minQty / 3)).length} Items
            </p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center space-x-4">
          <div className="p-3 bg-teal-50 rounded-lg text-teal-600">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Healthy Stocks</p>
            <p className="text-lg font-extrabold text-gray-900">
              {herbs.filter(h => h.stockQty > h.minQty).length} Items
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search botanical stocks by common or scientific taxonomic names..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:bg-white"
          />
        </div>
      </div>

      {/* Herbs Detailed Table/Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredHerbs.map((herb) => {
          const isLow = herb.stockQty <= herb.minQty;
          const isVeryLow = herb.stockQty <= Math.ceil(herb.minQty / 3);
          const statusText = isVeryLow ? "Critical" : isLow ? "Low Stock" : "Sufficient";
          const progressPct = Math.min(100, (herb.stockQty / (herb.minQty * 3)) * 100);

          return (
            <div key={herb.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4 hover:shadow-md transition-all flex flex-col justify-between">
              
              {/* Herb Header */}
              <div className="space-y-1">
                <div className="flex justify-between items-start">
                  <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                    isVeryLow
                      ? 'bg-red-50 text-red-700 border border-red-100'
                      : isLow
                      ? 'bg-amber-50 text-amber-700 border border-amber-100'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                  }`}>
                    {statusText}
                  </span>
                  
                  <span className="text-[10px] text-gray-400 font-mono font-bold">KSh {herb.pricePerUnit.toLocaleString()} / {herb.unit}</span>
                </div>

                <h3 className="font-extrabold text-gray-900 text-base">{herb.name}</h3>
                {herb.scientificName && (
                  <p className="text-xs text-gray-400 italic mt-0.5">{herb.scientificName}</p>
                )}
              </div>

              {/* Progress Bar & Numeric Indicator */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-end text-xs">
                  <span className="text-gray-400">Inventory Level</span>
                  <span className="font-bold text-gray-800 font-mono">{herb.stockQty} {herb.unit} / {herb.minQty * 3} {herb.unit}</span>
                </div>
                
                {/* Horizontal Level bar */}
                <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isVeryLow ? 'bg-red-500' : isLow ? 'bg-amber-500' : 'bg-emerald-600'
                    }`}
                    style={{ width: `${progressPct}%` }}
                  ></div>
                </div>
              </div>

              {/* Threshold indicator */}
              <p className="text-[10px] text-gray-400 leading-none">
                Min threshold configured: <strong>{herb.minQty} {herb.unit}</strong>
              </p>

              {/* Actions Footer row */}
              <div className="pt-3 border-t border-gray-100 flex justify-between items-center">
                <button
                  onClick={() => {
                    setSelectedHerbId(herb.id);
                    setIsAdjustModalOpen(true);
                  }}
                  className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-[#0a3a24] text-xs font-bold rounded-lg transition-all flex items-center space-x-1"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Adjust Stock</span>
                </button>

                <button
                  onClick={() => {
                    if (confirm(`Are you sure you want to delete ${herb.name} from inventory?`)) {
                      onDeleteHerb(herb.id);
                    }
                  }}
                  className="p-1.5 hover:bg-red-50 text-red-500 rounded hover:text-red-700 text-xs font-bold"
                >
                  Delete
                </button>
              </div>

            </div>
          );
        })}
      </div>

      {/* Add Herb Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full border border-gray-100 flex flex-col">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-emerald-50">
              <h3 className="font-bold text-emerald-950 text-base flex items-center space-x-2">
                <Leaf className="w-5 h-5 text-emerald-700" />
                <span>Register Botanical Stock Variety</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-gray-400 hover:text-gray-700 font-bold text-lg p-1"
              >
                &times;
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
              
              {/* Herb name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block">Herb Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Lavender Leaves"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
              </div>

              {/* Scientific Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block">Scientific Name (Taxonomic)</label>
                <input
                  type="text"
                  value={scientificName}
                  onChange={(e) => setScientificName(e.target.value)}
                  placeholder="e.g. Lavandula angustifolia"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm italic"
                />
              </div>

              {/* Stock quantities & Units */}
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 block">Initial Qty</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={stockQty}
                    onChange={(e) => setStockQty(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                  />
                </div>
                
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 block">Min Alarm Qty</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={minQty}
                    onChange={(e) => setMinQty(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 block">Unit Type</label>
                  <input
                    type="text"
                    required
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="e.g. Kg, Pcs"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                  />
                </div>
              </div>

              {/* Pricing */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block">Estimated Price per Unit (KSh)</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={pricePerUnit}
                  onChange={(e) => setPricePerUnit(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono"
                />
              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-gray-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg text-xs font-bold hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 shadow-sm"
                >
                  Register Herb
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Adjust Stock Modal */}
      {isAdjustModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full border border-gray-100 flex flex-col">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-emerald-50">
              <h3 className="font-bold text-emerald-950 text-sm flex items-center space-x-2">
                <Sliders className="w-5 h-5 text-emerald-700" />
                <span>Adjust Botanical Stock Level</span>
              </h3>
              <button
                type="button"
                onClick={() => setIsAdjustModalOpen(false)}
                className="text-gray-400 hover:text-gray-700 font-bold text-lg p-1"
              >
                &times;
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleAdjustSubmit} className="p-6 space-y-4">
              
              {/* Type selector: Add or Deduct */}
              <div className="flex space-x-3 bg-gray-50 p-1.5 rounded-lg border border-gray-100">
                <button
                  type="button"
                  onClick={() => setAdjustType('add')}
                  className={`flex-1 py-2 text-xs font-extrabold rounded-md text-center transition-all ${
                    adjustType === 'add'
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  Add (+ Restock)
                </button>
                <button
                  type="button"
                  onClick={() => setAdjustType('deduct')}
                  className={`flex-1 py-2 text-xs font-extrabold rounded-md text-center transition-all ${
                    adjustType === 'deduct'
                      ? 'bg-amber-600 text-white shadow-sm'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  Deduct (- Consume)
                </button>
              </div>

              {/* Quantity */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block">Quantity Amount</label>
                <input
                  type="number"
                  required
                  min="0.1"
                  step="any"
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                />
              </div>

              {/* Adjust Reason log */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 block">Describe Adjust Purpose / Reason</label>
                <input
                  type="text"
                  required
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="e.g. Harvested from local garden, Patient decoction usage"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs"
                />
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-gray-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsAdjustModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg text-xs font-bold hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 text-white rounded-lg text-xs font-bold shadow-sm ${
                    adjustType === 'add' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-amber-600 hover:bg-amber-700'
                  }`}
                >
                  Apply Adjustment
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
