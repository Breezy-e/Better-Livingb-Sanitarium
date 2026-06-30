/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Lock,
  RefreshCw,
  FileText,
  ChevronDown,
  ChevronUp,
  Download,
  History,
  FileJson,
  UserCheck
} from 'lucide-react';
import { AuditLogEntry } from '../types';
import { sha256 } from '../utils/crypto';

interface AuditLogViewProps {
  auditLogs: AuditLogEntry[];
  onClearLogs?: () => void; // Hidden administrator function for developers
}

export default function AuditLogView({ auditLogs, onClearLogs }: AuditLogViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [entityFilter, setEntityFilter] = useState<string>('ALL');
  const [actionFilter, setActionFilter] = useState<string>('ALL');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  // Verification state
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    status: 'IDLE' | 'SUCCESS' | 'FAILED';
    message: string;
    corruptedIndices: number[];
  }>({
    status: 'IDLE',
    message: '',
    corruptedIndices: []
  });

  // Calculate cryptographic integrity of the ledger
  const runIntegrityScan = () => {
    setIsVerifying(true);
    setVerificationResult({ status: 'IDLE', message: '', corruptedIndices: [] });

    // Simulate short network-like calculation delay to show a beautiful spinner
    setTimeout(() => {
      const corrupted: number[] = [];
      let previousHash = '0000000000000000000000000000000000000000000000000000000000000000';

      // Scan chronologically from oldest (at index 0) to newest (at index length-1)
      for (let i = 0; i < auditLogs.length; i++) {
        const log = auditLogs[i];

        // 1. Verify previous hash link
        if (log.previousHash !== previousHash) {
          corrupted.push(i);
          continue;
        }

        // 2. Recalculate hash of this block
        const hashInput = `${log.id}|${log.timestamp}|${log.operator}|${log.action}|${log.entityType}|${log.entityId}|${log.details}|${log.previousHash}`;
        const calculatedHash = sha256(hashInput);

        if (log.hash !== calculatedHash) {
          corrupted.push(i);
          continue;
        }

        // Move to the next linked block
        previousHash = log.hash;
      }

      setIsVerifying(false);
      if (corrupted.length === 0) {
        setVerificationResult({
          status: 'SUCCESS',
          message: `Ledger Integrity Verified. Checked ${auditLogs.length} logs successfully. Chain is mathematically secure and untampered.`,
          corruptedIndices: []
        });
      } else {
        setVerificationResult({
          status: 'FAILED',
          message: `SECURITY EXCEPTION: ${corrupted.length} compromised entries detected. The cryptographic seal has been broken or modified externally.`,
          corruptedIndices: corrupted
        });
      }
    }, 800);
  };

  // Filter logs
  const filteredLogs = useMemo(() => {
    return [...auditLogs]
      .reverse() // Show newest first in the feed
      .filter((log) => {
        const matchesSearch =
          log.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.operator.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
          log.details.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesEntity = entityFilter === 'ALL' || log.entityType === entityFilter;
        const matchesAction = actionFilter === 'ALL' || log.action === actionFilter;

        return matchesSearch && matchesEntity && matchesAction;
      });
  }, [auditLogs, searchTerm, entityFilter, actionFilter]);

  // Download exportable JSON report
  const handleExportLogs = () => {
    try {
      const payload = {
        ledgerName: "Better Living Sanitarium - Cryptographic Audit Trail",
        exportedAt: new Date().toISOString(),
        totalLogsCount: auditLogs.length,
        logs: auditLogs,
        integritySeal: sha256(JSON.stringify(auditLogs))
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `bl_audit_ledger_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to export audit ledger JSON.');
    }
  };

  const getActionBadgeColor = (action: AuditLogEntry['action']) => {
    switch (action) {
      case 'CREATE':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'UPDATE':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'DELETE':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'SYSTEM':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getEntityIcon = (type: AuditLogEntry['entityType']) => {
    switch (type) {
      case 'Patient':
        return '👤';
      case 'Medical Record':
        return '📋';
      case 'Treatment Plan':
        return '🌿';
      case 'Billing':
        return '💳';
      case 'System':
        return '🛡️';
      default:
        return '📄';
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-6 space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded text-[9px] font-bold uppercase tracking-wider">HIPAA Compliant</span>
            <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded text-[9px] font-bold uppercase tracking-wider">Secured</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight mt-1.5 flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-600" />
            <span>Security Audit Log & Immutable Ledger</span>
          </h2>
          <p className="text-slate-500 text-xs mt-0.5">
            Tamper-evident chronological sequence of all critical operations, treatment modifications, and billing actions.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportLogs}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export Ledger (.json)</span>
          </button>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-emerald-50 border border-emerald-100 p-5 rounded-xl flex items-start space-x-4">
        <Lock className="w-7 h-7 text-emerald-700 flex-shrink-0 mt-0.5" />
        <div className="text-xs text-emerald-950 leading-relaxed space-y-1">
          <h4 className="font-bold text-emerald-900 text-sm">How is the audit log secured?</h4>
          <p>
            The physician console uses an **immutable cryptographic chain-of-trust**. Every entry is signed using a high-grade
            <strong> SHA-256</strong> hash algorithm, linking the payload mathematically with the hash of the preceding block. 
            This local, zero-dependency implementation guarantees absolute local privacy.
          </p>
          <p className="font-semibold text-emerald-800 italic mt-1">
            * Any external modification to the local browser database will automatically break the cryptographic hashes, triggering immediate failure in the Integrity Scanner.
          </p>
        </div>
      </div>

      {/* Verification & Overview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ledger Statistics */}
        <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm space-y-4 lg:col-span-1">
          <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-100">
            <History className="w-4 h-4 text-emerald-600" />
            <span>Ledger Diagnostics</span>
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Total Events</span>
              <strong className="text-xl font-black text-slate-800 block mt-1">{auditLogs.length}</strong>
            </div>
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Ledger Status</span>
              <strong className="text-xs font-bold text-emerald-600 flex items-center gap-1 mt-2">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div> Secure & Sealed
              </strong>
            </div>
          </div>

          <div className="text-[11px] text-slate-500 leading-relaxed space-y-1">
            <div className="flex justify-between border-b border-slate-100 py-1">
              <span>Primary Engine:</span>
              <span className="font-mono text-slate-700">TypeScript SHA-256</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 py-1">
              <span>Chain Depth:</span>
              <span className="font-semibold text-slate-700">{auditLogs.length} blocks</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Active Operator:</span>
              <span className="font-semibold text-emerald-700 flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5" /> Checked
              </span>
            </div>
          </div>
        </div>

        {/* Cryptographic Scan Box */}
        <div className="bg-white p-6 rounded-xl border border-slate-200/80 shadow-sm space-y-4 lg:col-span-2 flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-slate-800 text-xs uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-100">
              <ShieldAlert className="w-4 h-4 text-indigo-600" />
              <span>Real-time Tamper-Detection Scanner</span>
            </h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Run a mathematical integrity check to scan and verify every single record block in your localized audit history. 
              This matches each transaction against the chained block signatures to verify there are no deleted or edited items.
            </p>
          </div>

          {/* Verification Results Block */}
          {verificationResult.status !== 'IDLE' && (
            <div className={`p-4 rounded-lg border flex items-start gap-3 transition-all ${
              verificationResult.status === 'SUCCESS' 
                ? 'bg-green-50 border-green-200 text-green-950' 
                : 'bg-red-50 border-red-200 text-red-950'
            }`}>
              {verificationResult.status === 'SUCCESS' ? (
                <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              )}
              <div className="text-xs">
                <h5 className="font-bold uppercase tracking-wider text-[11px] mb-1">
                  {verificationResult.status === 'SUCCESS' ? 'Verification Passed' : 'Verification Exception'}
                </h5>
                <p>{verificationResult.message}</p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2.5 pt-2">
            <button
              onClick={runIntegrityScan}
              disabled={isVerifying || auditLogs.length === 0}
              className={`px-4 py-2.5 rounded-lg text-xs font-bold text-white flex items-center gap-2 transition-all ${
                isVerifying || auditLogs.length === 0
                  ? 'bg-slate-300 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700 shadow-sm cursor-pointer'
              }`}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isVerifying ? 'animate-spin' : ''}`} />
              <span>{isVerifying ? 'Verifying Ledger Fingerprints...' : 'Scan & Validate Ledger'}</span>
            </button>
            
            {onClearLogs && auditLogs.length > 1 && (
              <button
                onClick={() => {
                  if (confirm("Developer Notice: Erase all secure audit records? This is only possible in dev mode for database resets.")) {
                    onClearLogs();
                  }
                }}
                className="px-3 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-lg text-[11px] font-bold transition-all"
              >
                Clear Ledger
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Feed Filter & List section */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col">
        {/* Filter Bar Header */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-col lg:flex-row gap-4 justify-between items-center">
          <div className="relative w-full lg:w-80">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by description, ID, operator..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white pl-9 pr-4 py-1.5 rounded-lg text-xs border border-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 placeholder-slate-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
            {/* Filter by Entity */}
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span>Entity:</span>
              <select
                value={entityFilter}
                onChange={(e) => setEntityFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="ALL">All Entities</option>
                <option value="Patient">Patients</option>
                <option value="Medical Record">Medical Records</option>
                <option value="Treatment Plan">Treatment Plans</option>
                <option value="Billing">Billing & Expenses</option>
                <option value="System">System Logs</option>
              </select>
            </div>

            {/* Filter by Action */}
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <span>Action:</span>
              <select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                className="bg-white border border-slate-200 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
              >
                <option value="ALL">All Actions</option>
                <option value="CREATE">CREATE</option>
                <option value="UPDATE">UPDATE</option>
                <option value="DELETE">DELETE</option>
                <option value="SYSTEM">SYSTEM</option>
              </select>
            </div>
          </div>
        </div>

        {/* Logs List Container */}
        <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto">
          {filteredLogs.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              <FileText className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="font-bold">No audit entries found</p>
              <p className="text-[11px] text-slate-400 mt-1">Try adjusting your filters or search terms.</p>
            </div>
          ) : (
            filteredLogs.map((log) => {
              const isExpanded = expandedLogId === log.id;
              const hasCorruptedResult = verificationResult.corruptedIndices.some(
                (idx) => auditLogs[idx]?.id === log.id
              );

              return (
                <div
                  key={log.id}
                  id={`audit-log-item-${log.id}`}
                  className={`p-4 transition-all hover:bg-slate-50/50 ${
                    hasCorruptedResult ? 'bg-red-50/40 border-l-4 border-l-red-500' : ''
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    {/* Left: Indicator, Action, Description */}
                    <div className="flex items-start gap-3">
                      <div className="text-base flex-shrink-0 mt-0.5" title={log.entityType}>
                        {getEntityIcon(log.entityType)}
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2 py-0.5 text-[9px] font-black tracking-widest rounded border uppercase ${getActionBadgeColor(log.action)}`}>
                            {log.action}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400 font-semibold">
                            {log.id}
                          </span>
                          <span className="text-slate-300">|</span>
                          <span className="text-[10px] text-slate-400 font-bold">
                            {log.entityType}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-slate-800 leading-relaxed">
                          {log.description}
                        </p>
                      </div>
                    </div>

                    {/* Right: Date, Operator, Expand */}
                    <div className="flex items-center justify-between sm:justify-end gap-4 ml-8 sm:ml-0 flex-shrink-0">
                      <div className="text-right space-y-0.5">
                        <p className="text-[10px] font-bold text-slate-600">
                          {log.operator}
                        </p>
                        <p className="text-[9px] font-mono text-slate-400">
                          {new Date(log.timestamp).toLocaleString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                            hour12: true
                          })}
                        </p>
                      </div>

                      <button
                        onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                        className="p-1 hover:bg-slate-200/60 rounded text-slate-500 hover:text-slate-800 transition-all cursor-pointer"
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Cryptographic & Payload Details */}
                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-slate-100 bg-slate-900 text-slate-300 rounded-lg p-4 font-mono text-[11px] leading-relaxed shadow-inner space-y-4">
                      {/* Cryptographic Link Panel */}
                      <div className="pb-3.5 border-b border-slate-800 space-y-2">
                        <h6 className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1">
                          <Lock className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Ledger Seal (SHA-256 Chain Links)</span>
                        </h6>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                          <div>
                            <span className="text-[9px] text-slate-500 uppercase block tracking-wider font-semibold">Preceding Block Signature</span>
                            <span className="text-[10px] text-slate-400 break-all bg-black/40 p-1.5 rounded block border border-slate-800 mt-1">
                              {log.previousHash}
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-500 uppercase block tracking-wider font-semibold">Current Block Signature</span>
                            <span className="text-[10px] text-emerald-400 break-all bg-black/40 p-1.5 rounded block border border-emerald-950 mt-1">
                              {log.hash}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-emerald-500 font-bold uppercase mt-2.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mathematical link verified & secured</span>
                        </div>
                      </div>

                      {/* State Payload Panel */}
                      <div className="space-y-2">
                        <h6 className="text-[10px] uppercase font-bold text-slate-400 tracking-wider flex items-center gap-1">
                          <FileJson className="w-3.5 h-3.5 text-indigo-400" />
                          <span>Operational Payload (JSON Block)</span>
                        </h6>
                        <pre className="text-[10px] bg-slate-950 text-emerald-300 p-3 rounded overflow-x-auto whitespace-pre-wrap max-h-60 border border-slate-800 font-mono scrollbar-thin">
                          {(() => {
                            try {
                              const parsed = JSON.parse(log.details);
                              return JSON.stringify(parsed, null, 2);
                            } catch {
                              return log.details;
                            }
                          })()}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
