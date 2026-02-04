
import React from 'react';
import { X, Clock, User, Database, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import type { AuditLog } from '../../types/audit';

interface AuditLogDetailsModalProps {
    log: AuditLog | null;
    onClose: () => void;
}

const AuditLogDetailsModal: React.FC<AuditLogDetailsModalProps> = ({ log, onClose }) => {
    if (!log) return null;

    const parseChanges = (changes: string | null) => {
        if (!changes) return null;
        try {
            const parsed = JSON.parse(changes);
            if (typeof parsed === 'object' && parsed !== null) {
                return Object.entries(parsed).map(([key, value]: [string, any]) => ({
                    key,
                    oldValue: value?.Old !== undefined ? value.Old : undefined,
                    newValue: value?.New !== undefined ? value.New : value
                }));
            }
            return [{ key: 'Raw Change', newValue: String(parsed), oldValue: undefined }];
        } catch (e) {
            return [{ key: 'Raw Change', newValue: changes, oldValue: undefined }];
        }
    };

    const changesList = parseChanges(log.changes || null);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">

                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg font-black
                            ${log.action === 'Delete' ? 'bg-red-50 text-red-600' :
                                log.action === 'Create' ? 'bg-emerald-50 text-emerald-600' :
                                    'bg-indigo-50 text-indigo-600'}`}>
                            {log.action[0]}
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                {log.action} {log.entityName}
                            </h2>
                            <div className="text-xs text-slate-500 font-medium">
                                ID: {log.id}
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">

                    {/* Metadata Grid */}
                    <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-400">
                                <User size={16} />
                            </div>
                            <div>
                                <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Performed By</div>
                                <div className="text-sm font-bold text-slate-700">{log.userName || 'System'}</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-400">
                                <Clock size={16} />
                            </div>
                            <div>
                                <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Timestamp</div>
                                <div className="text-sm font-bold text-slate-700">
                                    {format(new Date(log.timestamp), 'MMM d, yyyy h:mm a')}
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-400">
                                <Database size={16} />
                            </div>
                            <div>
                                <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Entity ID</div>
                                <div className="text-sm font-bold text-slate-700 font-mono">
                                    {log.entityId || 'N/A'}
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-400">
                                <span className="font-mono text-xs font-bold text-slate-400">IP</span>
                            </div>
                            <div>
                                <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">IP Address</div>
                                <div className="text-sm font-bold text-slate-700 font-mono">
                                    {log.ipAddress || 'Unknown'}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Changes Section */}
                    <div>
                        <h3 className="text-sm font-black uppercase tracking-widest text-slate-500 mb-4 flex items-center gap-2">
                            Change Details
                        </h3>

                        {!changesList || changesList.length === 0 ? (
                            <div className="text-center py-8 text-slate-400 bg-slate-50 rounded-xl border border-slate-100 border-dashed">
                                No specific changes recorded for this action.
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {changesList.map((item, idx) => (
                                    <div key={idx} className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm">
                                        <div className="bg-slate-50/50 px-4 py-2 border-b border-slate-100 text-xs font-bold text-slate-600">
                                            {item.key}
                                        </div>
                                        <div className="p-4 grid grid-cols-[1fr,auto,1fr] gap-4 items-center">
                                            {/* Old Value */}
                                            <div className="bg-red-50/50 border border-red-100 rounded-lg p-2.5 min-h-[40px] flex items-center text-sm">
                                                {item.oldValue !== undefined ? (
                                                    <span className="text-red-700 font-medium break-all">{String(item.oldValue)}</span>
                                                ) : (
                                                    <span className="text-slate-300 italic text-xs">None</span>
                                                )}
                                            </div>

                                            {/* Arrow */}
                                            <div className="text-slate-300 flex justify-center">
                                                <ArrowRight size={16} />
                                            </div>

                                            {/* New Value */}
                                            <div className="bg-emerald-50/50 border border-emerald-100 rounded-lg p-2.5 min-h-[40px] flex items-center text-sm">
                                                {item.newValue !== undefined ? (
                                                    <span className="text-emerald-700 font-medium break-all">{String(item.newValue)}</span>
                                                ) : (
                                                    <span className="text-slate-300 italic text-xs">Deleted</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                </div>

                {/* Footer */}
                <div className="p-6 border-t border-slate-100 bg-slate-50 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl shadow-sm hover:bg-slate-50 hover:text-slate-800 transition-all text-sm"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AuditLogDetailsModal;
