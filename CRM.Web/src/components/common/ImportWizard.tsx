import { useState } from 'react';
import { X, Upload, FileSpreadsheet, ArrowRight, CheckCircle, AlertCircle, Loader2, Database, AlertTriangle } from 'lucide-react';
import { importApi } from '../../api/importApi';
import type { ImportPreviewResponse, ImportResult } from '../../types/import';

interface ImportWizardProps {
    isOpen: boolean;
    onClose: () => void;
    entityType: 'Contact' | 'Company';
    onImportComplete: () => void;
}

const STEPS = ['Upload', 'Map Columns', 'Review', 'Results'];

const AVAILABLE_FIELDS: Record<string, { label: string; field: string; required?: boolean }[]> = {
    Contact: [
        { label: 'First Name', field: 'FirstName', required: true },
        { label: 'Last Name', field: 'LastName', required: true },
        { label: 'Email', field: 'Email', required: true },
        { label: 'Phone', field: 'Phone' },
        { label: 'Job Title', field: 'JobTitle' },
        { label: 'Company', field: 'CompanyName' },
    ],
    Company: [
        { label: 'Company Name', field: 'Name', required: true },
        { label: 'Industry', field: 'Industry' },
        { label: 'Website', field: 'Website' },
        { label: 'Phone', field: 'Phone' },
    ]
};

const ImportWizard = ({ isOpen, onClose, entityType, onImportComplete }: ImportWizardProps) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Data State
    const [previewData, setPreviewData] = useState<ImportPreviewResponse | null>(null);
    const [mapping, setMapping] = useState<Record<string, string>>({}); // Header -> Field
    const [updateExisting, setUpdateExisting] = useState(false);
    const [result, setResult] = useState<ImportResult | null>(null);

    if (!isOpen) return null;

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (!selectedFile) return;

        setFile(selectedFile);
        setLoading(true);
        setError(null);

        try {
            const data = await importApi.uploadAndPreview(selectedFile);
            setPreviewData(data);

            // Auto-map logic
            const newMapping: Record<string, string> = {};
            const availableFields = AVAILABLE_FIELDS[entityType];

            data.headers.forEach(header => {
                const normalizedHeader = header.toLowerCase().replace(/[^a-z0-9]/g, '');
                const match = availableFields.find(f =>
                    f.label.toLowerCase().replace(/[^a-z0-9]/g, '') === normalizedHeader ||
                    f.field.toLowerCase() === normalizedHeader
                );
                if (match) {
                    newMapping[header] = match.field;
                }
            });
            setMapping(newMapping);
            setCurrentStep(1);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to upload and parse file.');
            setFile(null);
        } finally {
            setLoading(false);
        }
    };

    const handleExecuteImport = async () => {
        if (!previewData) return;

        setLoading(true);
        setError(null);
        try {
            const res = await importApi.executeImport({
                fileToken: previewData.fileToken,
                entityType: entityType,
                fieldMapping: mapping,
                updateExisting
            });
            setResult(res);
            setCurrentStep(3); // Results step
            onImportComplete();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Import failed.');
        } finally {
            setLoading(false);
        }
    };

    const isMappingValid = () => {
        const required = AVAILABLE_FIELDS[entityType].filter(f => f.required);
        const mappedFields = Object.values(mapping);
        return required.every(req => mappedFields.includes(req.field));
    };

    const renderStepContent = () => {
        switch (currentStep) {
            case 0: // Upload
                return (
                    <div className="py-12 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl bg-slate-50">
                        <div className="p-4 bg-indigo-100 rounded-full text-indigo-600 mb-4">
                            <Upload size={32} />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900 mb-2">Upload your file</h3>
                        <p className="text-slate-500 mb-6 text-center max-w-sm">
                            Select a CSV or Excel file containing your {entityType} records.
                        </p>
                        <input
                            type="file"
                            accept=".csv, .xlsx, .xls"
                            onChange={handleFileUpload}
                            className="hidden"
                            id="file-upload"
                        />
                        <label
                            htmlFor="file-upload"
                            className={`px-6 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 cursor-pointer transition-colors shadow-sm ${loading ? 'opacity-50 pointer-events-none' : ''}`}
                        >
                            {loading ? 'Uploading...' : 'Browse Computer'}
                        </label>
                    </div>
                );

            case 1: // Map
                return (
                    <div className="space-y-4">
                        <div className="bg-blue-50 p-4 rounded-lg flex gap-3 text-blue-700 text-sm">
                            <Database size={20} className="shrink-0" />
                            <div>
                                <p className="font-bold">Map Columns</p>
                                <p>Match your file headers (left) to the system fields (right).</p>
                            </div>
                        </div>

                        <div className="border border-slate-200 rounded-lg overflow-hidden">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-50 border-b border-slate-200">
                                    <tr>
                                        <th className="px-4 py-2 font-medium text-slate-500">File Header</th>
                                        <th className="px-4 py-2 font-medium text-slate-500">Sample Data</th>
                                        <th className="px-4 py-2 font-medium text-slate-500">CRM Field</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {previewData?.headers.map((header) => (
                                        <tr key={header} className="hover:bg-slate-50">
                                            <td className="px-4 py-3 font-medium text-slate-700">{header}</td>
                                            <td className="px-4 py-3 text-slate-500 truncate max-w-[150px]">
                                                {previewData.previewRows[0]?.[header] || '-'}
                                            </td>
                                            <td className="px-4 py-3">
                                                <select
                                                    value={mapping[header] || ''}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        setMapping(prev => {
                                                            const next = { ...prev };
                                                            if (!val) delete next[header];
                                                            else next[header] = val;
                                                            return next;
                                                        });
                                                    }}
                                                    className="w-full px-3 py-1.5 rounded border border-slate-300 focus:outline-none focus:border-indigo-500 text-sm"
                                                >
                                                    <option value="">(Ignore)</option>
                                                    {AVAILABLE_FIELDS[entityType].map(f => (
                                                        <option key={f.field} value={f.field}>
                                                            {f.label} {f.required ? '*' : ''}
                                                        </option>
                                                    ))}
                                                </select>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                );

            case 2: // Review
                return (
                    <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                                <p className="text-slate-500 text-sm mb-1">Total Records</p>
                                <p className="text-2xl font-bold text-slate-900">{previewData?.totalRowsEstimate || 0}</p>
                            </div>
                            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                                <p className="text-slate-500 text-sm mb-1">Mapped Fields</p>
                                <p className="text-2xl font-bold text-indigo-600">{Object.keys(mapping).length}</p>
                            </div>
                        </div>

                        <div className="border-t border-slate-100 pt-4">
                            <label className="flex items-start gap-3 p-4 border border-slate-200 rounded-lg hover:border-slate-300 cursor-pointer transition-colors">
                                <input
                                    type="checkbox"
                                    checked={updateExisting}
                                    onChange={(e) => setUpdateExisting(e.target.checked)}
                                    className="mt-1 w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded"
                                />
                                <div>
                                    <span className="block font-medium text-slate-900">Update existing records</span>
                                    <span className="block text-sm text-slate-500 mt-0.5">
                                        If text matches (like Email), update the existing record instead of creating a duplicate.
                                    </span>
                                </div>
                            </label>
                        </div>
                    </div>
                );

            case 3: // Results
                return (
                    <div className="text-center py-8">
                        {error ? (
                            <div className="flex flex-col items-center">
                                <div className="p-3 bg-red-100 text-red-600 rounded-full mb-4">
                                    <X size={32} />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 mb-2">Import Failed</h3>
                                <p className="text-red-600 mb-6">{error}</p>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center">
                                <div className="p-3 bg-emerald-100 text-emerald-600 rounded-full mb-4">
                                    <CheckCircle size={32} />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 mb-2">Import Complete</h3>
                                <div className="flex gap-4 mt-6 w-full max-w-sm">
                                    <div className="flex-1 p-4 bg-slate-50 rounded-lg border border-slate-200">
                                        <p className="text-sm text-slate-500 uppercase font-bold text-xs">Created</p>
                                        <p className="text-2xl font-bold text-emerald-600">{result?.successCount}</p>
                                    </div>
                                    <div className="flex-1 p-4 bg-slate-50 rounded-lg border border-slate-200">
                                        <p className="text-sm text-slate-500 uppercase font-bold text-xs">Errors</p>
                                        <p className="text-2xl font-bold text-red-600">{result?.errorCount}</p>
                                    </div>
                                </div>
                                {result?.errorCount ? (
                                    <div className="mt-6 w-full text-left bg-red-50 p-4 rounded-lg text-sm text-red-700 max-h-40 overflow-y-auto">
                                        <p className="font-bold mb-2">Errors Details:</p>
                                        <ul className="list-disc list-inside space-y-1">
                                            {result.errors.map((e, i) => <li key={i}>{e}</li>)}
                                        </ul>
                                    </div>
                                ) : null}
                            </div>
                        )}
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col animate-in fade-in zoom-in duration-200">
                {/* Header */}
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                        <FileSpreadsheet className="text-indigo-600" size={24} />
                        Import {entityType}s
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
                        <X size={24} />
                    </button>
                </div>

                {/* Steps */}
                <div className="px-6 py-4 bg-slate-50 border-b border-slate-100">
                    <div className="flex justify-between relative">
                        {/* Progress Bar background */}
                        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-slate-200 -z-10 -translate-y-1/2" />

                        {STEPS.map((step, idx) => {
                            const isCompleted = idx < currentStep;
                            const isCurrent = idx === currentStep;
                            return (
                                <div key={step} className="flex flex-col items-center gap-2 bg-slate-50 px-2">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors
                                        ${isCompleted ? 'bg-indigo-600 text-white' :
                                            isCurrent ? 'bg-white border-2 border-indigo-600 text-indigo-600' :
                                                'bg-white border-2 border-slate-300 text-slate-300'}`}>
                                        {isCompleted ? <CheckCircle size={16} /> : idx + 1}
                                    </div>
                                    <span className={`text-xs font-medium ${isCurrent ? 'text-indigo-600' : 'text-slate-500'}`}>
                                        {step}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Body */}
                <div className="p-6 overflow-y-auto flex-1 h-[400px]">
                    {error && currentStep !== 3 && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                            <AlertCircle className="shrink-0 text-red-600 mt-0.5" size={18} />
                            <p className="text-red-800 text-sm">{error}</p>
                        </div>
                    )}
                    {renderStepContent()}
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-slate-100 bg-slate-50 rounded-b-xl flex justify-between items-center">
                    {currentStep === 3 ? (
                        <button
                            onClick={onClose}
                            className="ml-auto px-6 py-2.5 bg-slate-900 text-white font-medium rounded-lg hover:bg-slate-800 transition-colors"
                        >
                            Close
                        </button>
                    ) : (
                        <>
                            <button
                                onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                                disabled={currentStep === 0 || loading}
                                className="px-4 py-2 text-slate-600 font-medium hover:text-slate-900 disabled:opacity-50"
                            >
                                Back
                            </button>
                            <button
                                onClick={() => {
                                    if (currentStep === 0) { /* Upload handles itself */ }
                                    else if (currentStep === 1) setCurrentStep(2);
                                    else if (currentStep === 2) handleExecuteImport();
                                }}
                                disabled={
                                    loading ||
                                    (currentStep === 0 && !file) ||
                                    (currentStep === 1 && !isMappingValid())
                                }
                                className="px-6 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 size={18} className="animate-spin" />
                                        Processing...
                                    </>
                                ) : currentStep === 2 ? (
                                    <>
                                        Run Import
                                        <ArrowRight size={18} />
                                    </>
                                ) : (
                                    <>
                                        Next
                                        <ArrowRight size={18} />
                                    </>
                                )}
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ImportWizard;
