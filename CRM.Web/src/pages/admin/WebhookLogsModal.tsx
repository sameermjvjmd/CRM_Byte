import React, { useState, useEffect } from 'react';
import { X, Activity, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { webhookApi } from '../../api/webhookApi';
import type { Webhook, WebhookLog } from '../../api/webhookApi';

interface WebhookLogsModalProps {
    isOpen: boolean;
    onClose: () => void;
    webhook: Webhook | null;
}

export default function WebhookLogsModal({ isOpen, onClose, webhook }: WebhookLogsModalProps) {
    const [logs, setLogs] = useState<WebhookLog[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedLog, setSelectedLog] = useState<WebhookLog | null>(null);

    useEffect(() => {
        if (isOpen && webhook) {
            fetchLogs();
        } else {
            setLogs([]);
            setSelectedLog(null);
        }
    }, [isOpen, webhook]);

    const fetchLogs = async () => {
        if (!webhook) return;
        try {
            setLoading(true);
            setError(null);
            const data = await webhookApi.getWebhookLogs(webhook.id, 50);
            setLogs(data);
            if (data.length > 0) {
                setSelectedLog(data[0]);
            }
        } catch (err: any) {
            setError(err.message || 'Failed to load logs');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen || !webhook) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-6xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col h-[90vh]">
                {/* Header */}
                <div className="px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-white shrink-0">
                    <div>
                        <h3 className="text-xl font-bold text-slate-900 flex items-center" id="modal-title">
                            <Activity className="h-5 w-5 mr-2 text-indigo-600" />
                            Delivery Logs: {webhook.name}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500 font-mono truncate max-w-lg">{webhook.url}</p>
                    </div>
                    <div className="flex items-center space-x-3">
                        <button
                            onClick={fetchLogs}
                            disabled={loading}
                            className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-indigo-600 transition-colors disabled:opacity-50"
                            title="Refresh Logs"
                        >
                            <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
                        </button>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors">
                            <X className="h-6 w-6" />
                        </button>
                    </div>
                </div>

                {/* Content Area */}
                <div className="flex-1 flex overflow-hidden">
                    {/* Sidebar List */}
                    <div className="w-1/3 border-r border-slate-200 overflow-y-auto bg-white custom-scrollbar">
                        {loading && logs.length === 0 ? (
                            <div className="p-12 text-center">
                                <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin mx-auto mb-4" />
                                <p className="text-sm text-slate-500 font-bold">Loading logs...</p>
                            </div>
                        ) : error ? (
                            <div className="p-8 text-center">
                                <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 text-sm mb-4">
                                    {error}
                                </div>
                                <button onClick={fetchLogs} className="text-xs font-black text-indigo-600 uppercase hover:underline">Try Again</button>
                            </div>
                        ) : logs.length === 0 ? (
                            <div className="p-12 text-center">
                                <Activity className="h-12 w-12 text-slate-200 mx-auto mb-4" />
                                <h4 className="text-sm font-bold text-slate-900 mb-1">No logs found</h4>
                                <p className="text-xs text-slate-500">
                                    Test the webhook to see delivery history.
                                </p>
                            </div>
                        ) : (
                            <ul className="divide-y divide-slate-100">
                                {logs.map(log => (
                                    <li
                                        key={log.id}
                                        onClick={() => setSelectedLog(log)}
                                        className={`px-6 py-4 cursor-pointer hover:bg-slate-50 transition-all border-l-4 ${selectedLog?.id === log.id ? 'bg-indigo-50/50 border-indigo-500' : 'border-transparent'}`}
                                    >
                                        <div className="flex justify-between items-start">
                                            <div className="flex items-center min-w-0">
                                                {log.success ? (
                                                    <CheckCircle className="h-4 w-4 text-green-500 mr-3 flex-shrink-0" />
                                                ) : (
                                                    <XCircle className="h-4 w-4 text-red-500 mr-3 flex-shrink-0" />
                                                )}
                                                <div className="min-w-0">
                                                    <p className="text-xs font-black text-slate-900 truncate uppercase tracking-tight">
                                                        {log.eventType}
                                                    </p>
                                                    <p className="text-[10px] text-slate-400 mt-0.5 font-bold">
                                                        {new Date(log.createdAt).toLocaleString()}
                                                    </p>
                                                </div>
                                            </div>
                                            <span className={`ml-2 inline-flex items-center px-2 py-0.5 rounded text-[10px] font-black font-mono shadow-sm ${log.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                {log.statusCode}
                                            </span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    {/* Detail Pane */}
                    <div className="w-2/3 overflow-y-auto bg-slate-50 p-8 flex flex-col space-y-8 custom-scrollbar">
                        {selectedLog ? (
                            <>
                                <div className="bg-white shadow-sm border border-slate-200 rounded-2xl p-6">
                                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Request Details</h4>
                                    <div className="grid grid-cols-2 gap-y-4 gap-x-8 text-sm">
                                        <div>
                                            <span className="text-slate-400 text-xs font-bold block mb-1">Event Type</span>
                                            <span className="font-black text-slate-900 uppercase tracking-tight">{selectedLog.eventType}</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-400 text-xs font-bold block mb-1">Timestamp</span>
                                            <span className="font-bold text-slate-900">{new Date(selectedLog.createdAt).toLocaleString()}</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-400 text-xs font-bold block mb-1">Attempt</span>
                                            <span className="font-bold text-slate-900">#{selectedLog.attemptNumber}</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-400 text-xs font-bold block mb-1">HTTP Status</span>
                                            <span className={`font-mono font-black ${selectedLog.success ? 'text-green-600' : 'text-red-600'}`}>
                                                {selectedLog.statusCode} {selectedLog.success ? '(OK)' : '(Error)'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="mt-8">
                                        <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Payload Body</h5>
                                        <div className="bg-slate-900 rounded-xl p-5 overflow-x-auto shadow-inner">
                                            <pre className="text-xs text-indigo-300 font-mono whitespace-pre-wrap leading-relaxed">
                                                {(() => {
                                                    try {
                                                        return JSON.stringify(JSON.parse(selectedLog.payload), null, 2);
                                                    } catch {
                                                        return selectedLog.payload;
                                                    }
                                                })()}
                                            </pre>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white shadow-sm border border-slate-200 rounded-2xl p-6">
                                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Response Detail</h4>
                                    {selectedLog.errorMessage && (
                                        <div className="mb-6 bg-red-50 p-4 rounded-xl text-xs text-red-700 border border-red-100 flex items-start gap-3">
                                            <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
                                            <div>
                                                <span className="font-black uppercase block mb-1">Error Message</span>
                                                <p className="font-bold leading-relaxed">{selectedLog.errorMessage}</p>
                                            </div>
                                        </div>
                                    )}
                                    <div>
                                        {selectedLog.response ? (
                                            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 overflow-x-auto shadow-inner">
                                                <pre className="text-xs text-slate-600 font-mono whitespace-pre-wrap leading-relaxed">
                                                    {selectedLog.response}
                                                </pre>
                                            </div>
                                        ) : (
                                            <div className="py-8 text-center border-2 border-dashed border-slate-100 rounded-2xl">
                                                <p className="text-xs text-slate-400 font-bold italic">No response body recorded from endpoint.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="flex-1 flex flex-col items-center justify-center text-slate-300">
                                <Activity className="h-16 w-16 mb-4 opacity-20" />
                                <p className="text-sm font-black uppercase tracking-widest opacity-40">Select an entry to view details</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
