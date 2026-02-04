import { useState, useEffect } from 'react';
import { Shield, Eye, Download, Search, RefreshCw, ChevronLeft, ChevronRight, X } from 'lucide-react';
import auditApi from '../../api/auditApi';
import type { AuditLog } from '../../types/audit';

const AuditLogsPage = () => {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [pageSize] = useState(50);
    const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

    useEffect(() => {
        fetchLogs();
    }, [page]);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const data = await auditApi.getLogs(page, pageSize);
            setLogs(data);
        } catch (error) {
            console.error('Error fetching audit logs:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString();
    };

    const formatChanges = (changes: string | undefined) => {
        if (!changes) return null;
        try {
            const parsed = JSON.parse(changes);
            return JSON.stringify(parsed, null, 2);
        } catch {
            return changes;
        }
    };

    return (
        <div className="p-8 max-w-[1600px] mx-auto min-h-full flex flex-col">
            <header className="mb-8 flex justify-between items-start">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-600">
                            <Shield size={20} />
                        </div>
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Audit Logs</h1>
                    </div>
                    <p className="text-sm font-medium text-slate-500">Monitor system security and data changes.</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={fetchLogs}
                        className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Refresh"
                    >
                        <RefreshCw size={20} />
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors shadow-sm">
                        <Download size={16} />
                        Export
                    </button>
                </div>
            </header>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col flex-1 overflow-hidden">
                {/* Filters Toolbar */}
                <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex gap-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input
                            type="text"
                            placeholder="Search user, entity, or action..."
                            className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        />
                    </div>
                </div>

                {/* Table */}
                <div className="flex-1 overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Timestamp</th>
                                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">User</th>
                                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Action</th>
                                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Entity</th>
                                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">Details</th>
                                <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">View</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                [...Array(10)].map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan={6} className="px-6 py-4">
                                            <div className="h-4 bg-slate-100 rounded w-full"></div>
                                        </td>
                                    </tr>
                                ))
                            ) : logs.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                                        No logs found
                                    </td>
                                </tr>
                            ) : (
                                logs.map((log) => (
                                    <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                                        <td className="px-6 py-3 text-sm text-slate-500 whitespace-nowrap font-mono">
                                            {formatDate(log.timestamp)}
                                        </td>
                                        <td className="px-6 py-3 text-sm text-slate-900 font-medium">
                                            {log.userName || 'System'}
                                            <div className="text-[10px] text-slate-400 font-normal">{log.ipAddress}</div>
                                        </td>
                                        <td className="px-6 py-3">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded textxs font-bold uppercase tracking-wide
                                                ${log.action === 'Delete' ? 'bg-red-50 text-red-700' :
                                                    log.action === 'Create' ? 'bg-emerald-50 text-emerald-700' :
                                                        log.action === 'Update' ? 'bg-blue-50 text-blue-700' :
                                                            'bg-slate-100 text-slate-700'}`}>
                                                {log.action}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3 text-sm text-slate-600">
                                            <span className="font-semibold">{log.entityName}</span>
                                            {log.entityId && <span className="text-slate-400 ml-1">#{log.entityId}</span>}
                                        </td>
                                        <td className="px-6 py-3 text-xs text-slate-500 max-w-xs truncate font-mono">
                                            {log.changes || '-'}
                                        </td>
                                        <td className="px-6 py-3 text-right">
                                            <button
                                                onClick={() => setSelectedLog(log)}
                                                className="text-slate-400 hover:text-indigo-600 transition-colors"
                                            >
                                                <Eye size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
                    <span className="text-sm text-slate-500">
                        Page {page}
                    </span>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setPage(Math.max(1, page - 1))}
                            disabled={page === 1}
                            className="p-1 rounded hover:bg-slate-200 disabled:opacity-50"
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <button
                            onClick={() => setPage(page + 1)}
                            disabled={logs.length < pageSize}
                            className="p-1 rounded hover:bg-slate-200 disabled:opacity-50"
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Change Details Modal */}
            {selectedLog && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col animate-in fade-in zoom-in duration-200">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-start">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">Audit Log Details</h3>
                                <div className="flex gap-2 mt-2 text-sm text-slate-500">
                                    <span>#{selectedLog.id}</span>
                                    <span>•</span>
                                    <span>{formatDate(selectedLog.timestamp)}</span>
                                </div>
                            </div>
                            <button
                                onClick={() => setSelectedLog(null)}
                                className="text-slate-400 hover:text-slate-600"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6 overflow-y-auto font-mono text-sm">
                            <div className="mb-4 grid grid-cols-2 gap-4">
                                <div className="p-3 bg-slate-50 rounded-lg">
                                    <div className="text-xs font-bold text-slate-400 uppercase">User</div>
                                    <div className="font-semibold text-slate-900">{selectedLog.userName || 'System'}</div>
                                </div>
                                <div className="p-3 bg-slate-50 rounded-lg">
                                    <div className="text-xs font-bold text-slate-400 uppercase">Action</div>
                                    <div className="font-semibold text-slate-900">{selectedLog.action} on {selectedLog.entityName}</div>
                                </div>
                            </div>
                            {selectedLog.changes && (
                                <div className="bg-slate-900 text-slate-50 p-4 rounded-lg overflow-x-auto">
                                    <pre>{formatChanges(selectedLog.changes)}</pre>
                                </div>
                            )}
                            {!selectedLog.changes && (
                                <div className="text-center text-slate-400 italic py-8">
                                    No detailed changes recorded.
                                </div>
                            )}
                        </div>
                        <div className="p-6 border-t border-slate-100 bg-slate-50 rounded-b-xl flex justify-end">
                            <button
                                onClick={() => setSelectedLog(null)}
                                className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-700 hover:bg-slate-50 shadow-sm"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AuditLogsPage;
