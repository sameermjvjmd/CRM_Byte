import React, { useEffect, useState } from 'react';
import { adminApi, type AuditLog } from '../api/adminApi';
import { Loader2, Search, FileText, User, Clock, Database } from 'lucide-react';
import { format } from 'date-fns';

const AuditLogsPage = () => {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);

    useEffect(() => {
        loadLogs();
    }, [page]);

    const loadLogs = async () => {
        setIsLoading(true);
        try {
            const data = await adminApi.getAuditLogs(page);
            setLogs(data);
        } catch (err) {
            setError('Failed to load audit logs');
        } finally {
            setIsLoading(false);
        }
    };

    const formatChanges = (changes?: string) => {
        if (!changes) return <span className="text-slate-400 italic">No detailed changes</span>;
        try {
            const parsed = JSON.parse(changes);
            if (typeof parsed === 'string') return parsed;

            return (
                <div className="text-xs font-mono bg-slate-50 p-2 rounded border border-slate-200 max-h-32 overflow-y-auto">
                    {Object.entries(parsed).map(([key, value]: [string, any]) => (
                        <div key={key} className="mb-1">
                            <span className="font-semibold text-slate-700">{key}:</span>
                            <div className="pl-2 border-l-2 border-slate-300 ml-1">
                                <span className="text-red-500 line-through mr-2">{String(value.Old || 'null')}</span>
                                <span className="text-green-600">{String(value.New || 'null')}</span>
                            </div>
                        </div>
                    ))}
                </div>
            );
        } catch (e) {
            return <span className="text-slate-500">{changes}</span>;
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">System Audit Logs</h1>
                    <p className="text-slate-500">Track all system activities and data changes.</p>
                </div>
                <button
                    onClick={() => loadLogs()}
                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                    title="Refresh Logs"
                >
                    <Loader2 className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
                </button>
            </div>

            {error && (
                <div className="mb-4 bg-red-50 text-red-700 p-4 rounded-lg flex items-center gap-2">
                    <span>{error}</span>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-slate-600 font-medium border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4">Timestamp</th>
                                <th className="px-6 py-4">User</th>
                                <th className="px-6 py-4">Action</th>
                                <th className="px-6 py-4">Entity</th>
                                <th className="px-6 py-4 w-1/3">Changes</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {logs.map((log) => (
                                <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4 text-slate-500 whitespace-nowrap">
                                        <div className="flex items-center gap-2">
                                            <Clock className="w-4 h-4 text-slate-400" />
                                            {format(new Date(log.timestamp), 'MMM d, yyyy HH:mm:ss')}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-bold">
                                                {log.userName ? log.userName[0].toUpperCase() : '?'}
                                            </div>
                                            <span className="font-medium text-slate-700">{log.userName || 'System'}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${log.action === 'Added' ? 'bg-green-50 text-green-700 ring-1 ring-green-600/20' :
                                            log.action === 'Modified' ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-600/20' :
                                                log.action === 'Deleted' ? 'bg-red-50 text-red-700 ring-1 ring-red-600/20' :
                                                    'bg-slate-100 text-slate-700'
                                            }`}>
                                            {log.action}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2 text-slate-600">
                                            <Database className="w-4 h-4 text-slate-400" />
                                            <span>{log.entityName}</span>
                                            {log.entityId && <span className="text-slate-400 text-xs">#{log.entityId}</span>}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {formatChanges(log.changes)}
                                    </td>
                                </tr>
                            ))}
                            {!isLoading && logs.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                                        <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                                        <p>No audit logs found.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className="mt-6 flex justify-center gap-2">
                <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 border border-slate-300 rounded-lg disabled:opacity-50 hover:bg-slate-50 text-slate-600"
                >
                    Previous
                </button>
                <span className="px-4 py-2 text-slate-600 font-medium bg-white border border-slate-200 rounded-lg">
                    Page {page}
                </span>
                <button
                    onClick={() => setPage(p => p + 1)}
                    disabled={logs.length < 50}
                    className="px-4 py-2 border border-slate-300 rounded-lg disabled:opacity-50 hover:bg-slate-50 text-slate-600"
                >
                    Next
                </button>
            </div>
        </div>
    );
};

export default AuditLogsPage;
