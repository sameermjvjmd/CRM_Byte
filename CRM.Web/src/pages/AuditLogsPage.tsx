import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auditLogsApi } from '../api/auditLogsApi';
import type { AuditLog } from '../types/audit';
import {
    Loader2, Search, FileText, User, Clock, Database,
    ArrowLeft, ShieldCheck, Filter, Download
} from 'lucide-react';
import { format } from 'date-fns';

const AuditLogsPage = () => {
    const navigate = useNavigate();
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        loadLogs();
    }, [page]);

    const loadLogs = async () => {
        setIsLoading(true);
        try {
            const data = await auditLogsApi.getLogs(page);
            setLogs(data);
        } catch (err) {
            setError('Failed to load audit logs');
        } finally {
            setIsLoading(false);
        }
    };

    const formatChanges = (changes: string | null) => {
        if (!changes) return <span className="text-slate-400 italic text-[10px]">No detailed changes</span>;

        try {
            const parsed = JSON.parse(changes);
            if (typeof parsed === 'string') return <span className="text-xs text-slate-600">{parsed}</span>;

            return (
                <div className="text-[10px] font-mono bg-slate-50 p-2 rounded border border-slate-200 max-h-32 overflow-y-auto">
                    {Object.entries(parsed).map(([key, value]: [string, any]) => (
                        <div key={key} className="mb-1 last:mb-0">
                            <span className="font-bold text-slate-700">{key}:</span>
                            <div className="pl-2 border-l-2 border-slate-300 ml-1 mt-0.5">
                                {value?.Old && (
                                    <div className="text-red-500 line-through opacity-75">{String(value.Old)}</div>
                                )}
                                <div className="text-emerald-600 font-medium">{String(value?.New || value)}</div>
                            </div>
                        </div>
                    ))}
                </div>
            );
        } catch (e) {
            return <span className="text-xs text-slate-500">{changes}</span>;
        }
    };

    const formatAction = (action: string) => {
        const styles: Record<string, string> = {
            'Create': 'bg-emerald-50 text-emerald-700 border-emerald-100',
            'Update': 'bg-amber-50 text-amber-700 border-amber-100',
            'Delete': 'bg-red-50 text-red-700 border-red-100',
            'Login': 'bg-blue-50 text-blue-700 border-blue-100',
            'Logout': 'bg-slate-50 text-slate-700 border-slate-200',
            'Activate': 'bg-emerald-50 text-emerald-700 border-emerald-100',
            'Deactivate': 'bg-slate-50 text-slate-600 border-slate-200',
        };

        const defaultStyle = 'bg-slate-50 text-slate-700 border-slate-200';
        const style = styles[action] || defaultStyle;

        return (
            <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-widest border ${style}`}>
                {action}
            </span>
        );
    };

    const filteredLogs = logs.filter(log =>
        log.user?.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.entityName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.action.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="flex flex-col h-full bg-[#F8FAFC]">
            {/* Header */}
            <div className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between shadow-sm z-30">
                <div className="flex items-center gap-6">
                    <button onClick={() => navigate('/tools')} className="p-2.5 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-indigo-600 border border-transparent hover:border-indigo-100 transition-all">
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-xl font-black text-slate-900 tracking-tight">Audit Logs</h1>
                            <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-600 border border-indigo-100 text-[10px] font-black uppercase tracking-widest">
                                Admin Tool
                            </span>
                        </div>
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">Track system security and data changes</div>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => loadLogs()}
                        className="px-4 py-2 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-indigo-600 rounded shadow-sm text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2"
                    >
                        <Loader2 size={14} className={isLoading ? 'animate-spin' : ''} />
                        Refresh
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 p-8">
                {error && (
                    <div className="mb-6 bg-red-50 text-red-700 p-4 rounded-lg flex items-center gap-2 border border-red-100">
                        <ShieldCheck className="w-5 h-5" />
                        <span className="text-sm font-medium">{error}</span>
                    </div>
                )}

                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    {/* Toolbar */}
                    <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                        <div className="relative group w-72">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600" size={14} />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Filter logs..."
                                className="w-full bg-white border border-slate-200 text-xs font-bold rounded py-1.5 pl-9 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-100 placeholder:text-slate-300 uppercase tracking-widest"
                            />
                        </div>
                        <div className="flex gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                            {filteredLogs.length} Records
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100">Timestamp</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100">User</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100">Action</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100">Entity</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b border-slate-100 w-1/3">Changes</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {isLoading ? (
                                    [...Array(5)].map((_, i) => (
                                        <tr key={i} className="animate-pulse">
                                            <td colSpan={5} className="px-6 py-6 bg-white h-16">
                                                <div className="h-2 bg-slate-100 rounded w-full"></div>
                                            </td>
                                        </tr>
                                    ))
                                ) : filteredLogs.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-slate-400 font-bold uppercase text-[10px] tracking-widest">
                                            <div className="flex flex-col items-center gap-2">
                                                <FileText className="w-8 h-8 opacity-20" />
                                                No audit logs found
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredLogs.map((log) => (
                                        <tr key={log.id} className="hover:bg-slate-50 transition-colors group">
                                            <td className="px-6 py-4 align-top">
                                                <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                                                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                                                    {format(new Date(log.timestamp), 'MMM d, HH:mm')}
                                                </div>
                                                <div className="text-[9px] text-slate-400 pl-5.5 mt-0.5 font-mono">
                                                    {log.ipAddress || 'IP Hidden'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 align-top">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 text-[10px] font-black">
                                                        {log.user?.fullName ? log.user.fullName[0] : 'S'}
                                                    </div>
                                                    <div>
                                                        <div className="text-xs font-bold text-slate-700">
                                                            {log.user?.fullName || 'System User'}
                                                        </div>
                                                        <div className="text-[9px] text-slate-400">ID: {log.userId}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 align-top">
                                                {formatAction(log.action)}
                                            </td>
                                            <td className="px-6 py-4 align-top">
                                                <div className="flex items-center gap-2 text-slate-700 text-xs font-bold">
                                                    <Database className="w-3.5 h-3.5 text-slate-400" />
                                                    <span>{log.entityName}</span>
                                                </div>
                                                {log.entityId && (
                                                    <div className="text-[9px] text-slate-400 pl-5.5 font-mono">
                                                        #{log.entityId}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 align-top">
                                                {formatChanges(log.changes)}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination */}
                <div className="mt-6 flex justify-center gap-2">
                    <button
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1 || isLoading}
                        className="px-4 py-2 bg-white border border-slate-200 rounded-lg disabled:opacity-50 hover:bg-slate-50 text-slate-600 text-xs font-bold uppercase tracking-widest transition-all"
                    >
                        Previous
                    </button>
                    <span className="px-4 py-2 text-slate-600 font-bold text-xs bg-white border border-slate-200 rounded-lg flex items-center">
                        Page {page}
                    </span>
                    <button
                        onClick={() => setPage(p => p + 1)}
                        disabled={logs.length < 50 || isLoading}
                        className="px-4 py-2 bg-white border border-slate-200 rounded-lg disabled:opacity-50 hover:bg-slate-50 text-slate-600 text-xs font-bold uppercase tracking-widest transition-all"
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AuditLogsPage;
