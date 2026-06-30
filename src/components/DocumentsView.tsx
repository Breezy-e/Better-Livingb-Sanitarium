/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import {
  FolderOpen,
  Plus,
  FileText,
  Printer,
  ChevronRight,
  Clipboard,
  FileSignature,
  FileSpreadsheet,
  Download,
  Scroll,
  Cloud,
  ExternalLink,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { Patient, HerbItem } from '../types';
import { exportToGoogleDoc } from '../utils/googleWorkspace';
import { User } from 'firebase/auth';

interface DocumentsViewProps {
  patients: Patient[];
  herbs: HerbItem[];
  isGoogleLinked: boolean;
  googleUser: User | null;
  onGoogleConnect: () => void;
  onGoogleDisconnect: () => void;
}

interface Template {
  id: string;
  title: string;
  description: string;
  category: 'Waiver' | 'Intake' | 'Prescription';
  content: string;
}

export default function DocumentsView({
  patients,
  herbs,
  isGoogleLinked,
  googleUser,
  onGoogleConnect,
  onGoogleDisconnect
}: DocumentsViewProps) {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('temp-1');
  const [selectedPatientId, setSelectedPatientId] = useState<string>(patients[0]?.id || '');
  const [customNotes, setCustomNotes] = useState('');

  // Google Docs exporter states
  const [isExporting, setIsExporting] = useState(false);
  const [exportUrl, setExportUrl] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const activePatient = patients.find(p => p.id === selectedPatientId) || patients[0] || null;

  const handleExportToGoogleDocs = async () => {
    setIsExporting(true);
    setExportUrl(null);
    setExportError(null);
    try {
      const rawText = renderTemplateContent(activeTemplate.content);
      const docTitle = `${activeTemplate.title} - ${activePatient?.name || 'Care Document'}`;
      const url = await exportToGoogleDoc(docTitle, rawText);
      setExportUrl(url);
    } catch (err: any) {
      console.error('Google Docs export failed:', err);
      setExportError(err?.message || 'Failed to export document to Google Docs.');
    } finally {
      setIsExporting(false);
    }
  };

  const templates: Template[] = [
    {
      id: 'temp-1',
      title: 'Steam Therapy Patient Safety Waiver',
      description: 'Liability release and heat sensitivity screening waiver for active steam cabin sessions.',
      category: 'Waiver',
      content: `==================================================================
BETTER LIVING SANITARIUM - STEAM CABIN THERAPY WAIVER & SAFETY FORM
==================================================================

PATIENT DETAILS:
------------------------------------------------------------------
Name: {{PATIENT_NAME}}
Age: {{PATIENT_AGE}} Years Old
Gender: {{PATIENT_GENDER}}
Tel: {{PATIENT_PHONE}}
Resident Address: {{PATIENT_ADDRESS}}

CLINICAL STATEMENT OF RISK & HEAT EXPOSURE:
------------------------------------------------------------------
Steam cabin therapy and active hyperthermia sessions involve sustained high temperatures 
(typically ranging between 40°C to 50°C) combined with high vapor saturation 
and botanical essential oil infusions. 

CONTRAINDICATION CHECKLIST:
The patient confirms that they DO NOT suffer from any of the following:
1. Severe acute hypotension or active uncontrolled cardiac ischemia.
2. Open un-healed vascular wounds or acute localized neuropathies.
3. Active malignant pregnancy.
4. Intoxication or usage of autonomic suppression medication.

PATIENT ACKNOWLEDGEMENT & CONSENT SIGNATURE:
------------------------------------------------------------------
I, {{PATIENT_NAME}}, hereby declare that I am voluntarily undertaking Steam Therapy 
under the care and guidance of Dr. Better Living. I have reported all historical 
symptoms and vitals accurately.

Signature: __________________________        Date: _________________`
    },
    {
      id: 'temp-2',
      title: 'Holistic Intake & Vitals Assessment Card',
      description: 'Standardized comprehensive clinical record for the first visit diagnostic files.',
      category: 'Intake',
      content: `==================================================================
BETTER LIVING SANITARIUM - CLINICAL INTAKE SHEET
==================================================================

I. REGISTRATION PROFILE
------------------------------------------------------------------
Patient File No: {{PATIENT_ID}}
Full Name: {{PATIENT_NAME}}
Age: {{PATIENT_AGE}}
Gender: {{PATIENT_GENDER}}
Phone/WhatsApp: {{PATIENT_PHONE}}
Emergency Contact: {{PATIENT_EMERGENCY}}

II. BASELINE PHYSIOLOGY NOTES (PHYSICIAN TO LOG)
------------------------------------------------------------------
Fasting Blood Glucose: __________ mmol/L
Sitting Blood Pressure: _________ mmHg
Heart Rate (Resting): __________ bpm
Body Temperature: _____________ °C
Current Body Weight: ___________ Kg

III. ANAMNESIS & REPORTED COMPLAINTS
------------------------------------------------------------------
Baseline Health History: {{PATIENT_HISTORY}}

Main therapeutic purpose / target of consultation:
__________________________________________________________________
__________________________________________________________________

IV. THERAPEUTIC RX WORKPLAN SUGGESTED:
------------------------------------------------------------------
[  ] Steam cabin schedule: _____ weeks, duration: ____ mins (Level: ____)
[  ] Herbal formula prescribed: __________________________________
[  ] Dietary adjustments: _________________________________________

Practitioner Signature: __________________   Date: _______________`
    },
    {
      id: 'temp-3',
      title: 'Standard Herbal Decoction Instructions Card',
      description: 'Custom recipe cards outlining dosing schedules for dried leaves, infusions and roots.',
      category: 'Prescription',
      content: `==================================================================
BETTER LIVING SANITARIUM - NATURAL REMEDY USAGE CARD
==================================================================

HEALTH CONCERN PROTOCOL: ___________________________
Patient Name: {{PATIENT_NAME}}
Prepared by: Dr. Better Living (Physician)

DIETARY BOTANICAL INSTRUCTIONS:
------------------------------------------------------------------
Please follow the specific dosage for your recommended remedies:

1. MORINGA DECOCTION (METABOLISM / BLOOD GLYCOGEN CONTROL)
   - Dose: 1 cup of infusion twice daily.
   - Prep: Steal 2 teaspoons of dried Moringa leaves in hot water for 10 minutes.
   
2. GINGER-TURMERIC ROOT INFUSION (JOINT HEALTH / ANTI-INFLAMMATORY)
   - Dose: 1 cup twice daily, ideally after breakfast and dinner.
   - Prep: Boil fresh grated ginger root and turmeric slices with black pepper.

3. OTHER CUSTOM FORMULA DIRECTIONS:
   {{CUSTOM_NOTES}}

GENERAL LIFESTYLE ADVICE:
------------------------------------------------------------------
* Avoid refined sugars, carbonated soft drinks, and processed fats.
* Ensure adequate daily hydration (at least 2.5 Liters of pure water).
* Prioritize sound rest and daily structural stretching.

==================================================================
"Let your food be your medicine, and your medicine be your food."
==================================================================`
    }
  ];

  const activeTemplate = templates.find(t => t.id === selectedTemplateId) || templates[0];

  const renderTemplateContent = (templateText: string) => {
    if (!activePatient) return templateText;
    
    let text = templateText
      .replace(/{{PATIENT_NAME}}/g, activePatient.name)
      .replace(/{{PATIENT_AGE}}/g, activePatient.age.toString())
      .replace(/{{PATIENT_GENDER}}/g, activePatient.gender)
      .replace(/{{PATIENT_PHONE}}/g, activePatient.phone)
      .replace(/{{PATIENT_ADDRESS}}/g, activePatient.address)
      .replace(/{{PATIENT_ID}}/g, activePatient.id)
      .replace(/{{PATIENT_HISTORY}}/g, activePatient.medicalHistory || 'No baseline logs.')
      .replace(/{{PATIENT_EMERGENCY}}/g, `${activePatient.emergencyContact.name} (${activePatient.emergencyContact.relationship}) - Tel: ${activePatient.emergencyContact.phone}`);

    if (customNotes) {
      text = text.replace(/{{CUSTOM_NOTES}}/g, customNotes);
    } else {
      text = text.replace(/{{CUSTOM_NOTES}}/g, 'Dose customized by physician based on clinical symptoms.');
    }

    return text;
  };

  const handleDownloadDocTxt = () => {
    const rawText = renderTemplateContent(activeTemplate.content);
    const element = document.createElement("a");
    const file = new Blob([rawText], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${activeTemplate.title.replace(/\s+/g, '_')}_${activePatient?.name.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row h-screen bg-gray-50 overflow-hidden">
      
      {/* Left Templates List */}
      <div className="w-full lg:w-96 bg-white border-r border-gray-200 flex flex-col h-full flex-shrink-0">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-bold text-gray-800 text-lg flex items-center space-x-1.5">
            <FolderOpen className="w-5 h-5 text-emerald-600" />
            <span>Document Templates</span>
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">Pre-configured files for clinical compliance and recipe cards</p>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-gray-100 scrollbar-thin">
          {templates.map((temp) => (
            <div
              key={temp.id}
              onClick={() => setSelectedTemplateId(temp.id)}
              className={`p-4 cursor-pointer transition-all flex items-start space-x-3.5 ${
                selectedTemplateId === temp.id ? 'bg-emerald-50/70 border-l-4 border-emerald-600' : 'hover:bg-gray-50'
              }`}
            >
              <div className="p-2 bg-emerald-50 rounded text-emerald-700 mt-0.5">
                <Scroll className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-100 text-[#0a3a24] uppercase tracking-wide">
                  {temp.category}
                </span>
                <h4 className="font-bold text-sm text-gray-800">{temp.title}</h4>
                <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">{temp.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Document Preview Page */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 print:bg-white print:p-0">
        
        {/* Document controller */}
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 print:hidden">
          
          {/* Select active Patient to link */}
          <div className="flex items-center space-x-3 w-full sm:w-auto">
            <span className="text-xs font-bold text-gray-500 whitespace-nowrap">Link Patient Folder:</span>
            <select
              value={selectedPatientId}
              onChange={(e) => {
                setSelectedPatientId(e.target.value);
                setExportUrl(null);
                setExportError(null);
              }}
              className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500 font-bold text-gray-700"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isGoogleLinked ? (
              <button
                type="button"
                onClick={handleExportToGoogleDocs}
                disabled={isExporting}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-3.5 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer"
              >
                {isExporting ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Cloud className="w-4 h-4" />
                )}
                <span>{isExporting ? 'Syncing...' : 'Sync to Google Docs'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onGoogleConnect}
                className="bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-700 px-3.5 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer"
              >
                <Cloud className="w-4 h-4 text-gray-400" />
                <span>Link Google Docs</span>
              </button>
            )}

            <button
              onClick={handleDownloadDocTxt}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download file</span>
            </button>
            <button
              onClick={() => window.print()}
              className="border border-gray-200 text-gray-600 hover:bg-gray-50 px-3.5 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Sheet</span>
            </button>
          </div>
        </div>

        {/* Export Success/Error Banner */}
        {exportUrl && (
          <div className="bg-blue-50 border border-blue-200 text-blue-900 px-4 py-3 rounded-lg text-xs font-bold flex items-center justify-between shadow-sm animate-fade-in print:hidden">
            <div className="flex items-center space-x-2">
              <Cloud className="w-4 h-4 text-blue-600 flex-shrink-0" />
              <span>Care document successfully synchronized to Google Docs as a fully editable Cloud document!</span>
            </div>
            <a
              href={exportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-1 px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded font-extrabold text-[10px] shadow transition-all uppercase tracking-wider"
            >
              <span>Open Document</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}

        {exportError && (
          <div className="bg-red-50 border border-red-200 text-red-900 px-4 py-3 rounded-lg text-xs font-bold flex items-center space-x-2 shadow-sm print:hidden">
            <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
            <span>{exportError}</span>
          </div>
        )}

        {/* Custom notes for template replacement */}
        {selectedTemplateId === 'temp-3' && (
          <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm space-y-2 print:hidden">
            <label className="text-xs font-bold text-gray-500 block">Custom Herbal Formula Directions (Replaces CUSTOM_NOTES placeholder in recipe card)</label>
            <textarea
              rows={2}
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              placeholder="e.g. Garlic bulbs: peel and crush 1 fresh clove daily, eat with honey or fruit juice in the evening."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
            ></textarea>
          </div>
        )}

        {/* Standard monospace printing board */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8 max-w-2xl mx-auto print:border-none print:shadow-none print:p-0">
          <pre className="text-xs font-mono text-gray-800 whitespace-pre-wrap leading-relaxed">
            {renderTemplateContent(activeTemplate.content)}
          </pre>
        </div>

      </div>

    </div>
  );
}
