import { Shield } from 'lucide-react';

const AuditLogsPage = () => {
    return (
        <div className="p-8">
            <header className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <Shield className="text-indigo-600" size={32} />
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">Audit Logs</h1>
                </div>
                <p className="text-sm font-medium text-slate-500">System security and activity logs.</p>
            </header>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
                <div className="text-slate-400 font-medium">Audit logging is coming soon...</div>
            </div>
        </div>
    );
};

export default AuditLogsPage;
