import { useState, useEffect } from 'react';
import {
    Save, CheckCircle, XCircle, Loader2,
    LayoutGrid, ShieldCheck, Key
} from 'lucide-react';
import api from '../../api/api';

const IntegrationsSettingsPage = () => {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        clientId: '',
        clientSecret: '',
        tenantId: 'common',
        enableContactSync: true,
        enableEmailSync: true,
        enableCalendarSync: true
    });

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            // New endpoint we will create
            const response = await api.get('/Integrations/o365/settings');
            if (response.data) {
                setFormData({
                    clientId: response.data.clientId || '',
                    clientSecret: '', // Don't show existing secret for security
                    tenantId: response.data.tenantId || 'common',
                    enableContactSync: response.data.enableContactSync ?? true,
                    enableEmailSync: response.data.enableEmailSync ?? true,
                    enableCalendarSync: response.data.enableCalendarSync ?? true
                });
            }
        } catch (err) {
            console.error('Failed to load integration settings', err);
            // Ignore 404 if settings don't exist yet
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        setSuccess(null);

        try {
            await api.post('/Integrations/o365/settings', formData);
            setSuccess('Integration settings saved successfully!');
            setTimeout(() => setSuccess(null), 3000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto p-6">
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                        <LayoutGrid className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">Integrations</h1>
                        <p className="text-slate-500">Configure external application integrations for your organization</p>
                    </div>
                </div>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
                    <XCircle className="w-5 h-5 text-red-600" />
                    <span className="text-red-800">{error}</span>
                </div>
            )}

            {success && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-green-800">{success}</span>
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                            <ShieldCheck className="w-5 h-5 text-indigo-600" />
                            Microsoft Office 365
                        </h2>
                        <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full border border-blue-100">
                            Organization Level
                        </span>
                    </div>

                    <p className="text-sm text-slate-600 mb-6 bg-slate-50 p-4 rounded-lg border border-slate-100">
                        Configure your Azure AD App Registration details here. Use a multi-tenant app registration to allow
                        users to connect their own Office 365 accounts.
                        <br /><br />
                        <strong>Redirect URI:</strong> <code className="bg-slate-200 px-1 py-0.5 rounded text-slate-800">https://api.relavocrm.com/api/auth/o365/callback</code>
                    </p>

                    <div className="grid grid-cols-1 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Application (Client) ID <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    value={formData.clientId}
                                    onChange={(e) => setFormData(prev => ({ ...prev, clientId: e.target.value }))}
                                    placeholder="e.g. 00000000-0000-0000-0000-000000000000"
                                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Client Secret <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="password"
                                    value={formData.clientSecret}
                                    onChange={(e) => setFormData(prev => ({ ...prev, clientSecret: e.target.value }))}
                                    placeholder={formData.clientId ? '••••••••••••••••••••••••' : 'Enter client secret'}
                                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
                                />
                            </div>
                            <p className="text-xs text-slate-500 mt-1">Leave blank to keep existing secret (if updating)</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">
                                Directory (Tenant) ID
                            </label>
                            <input
                                type="text"
                                value={formData.tenantId}
                                onChange={(e) => setFormData(prev => ({ ...prev, tenantId: e.target.value }))}
                                placeholder="common (or your specific tenant ID)"
                                className="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all"
                            />
                            <p className="text-xs text-slate-500 mt-1">Use 'common' for multi-tenant apps.</p>
                        </div>
                    </div>

                    <div className="mt-8 border-t border-slate-200 pt-6">
                        <h3 className="text-sm font-medium text-slate-900 mb-4">Feature Availability</h3>
                        <div className="space-y-3">
                            <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
                                <input
                                    type="checkbox"
                                    checked={formData.enableEmailSync}
                                    onChange={(e) => setFormData(prev => ({ ...prev, enableEmailSync: e.target.checked }))}
                                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                />
                                <div>
                                    <span className="text-sm font-medium text-slate-700">Allow Email Sync</span>
                                    <p className="text-xs text-slate-500">Allow users to sync emails with Office 365</p>
                                </div>
                            </label>

                            <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
                                <input
                                    type="checkbox"
                                    checked={formData.enableContactSync}
                                    onChange={(e) => setFormData(prev => ({ ...prev, enableContactSync: e.target.checked }))}
                                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                />
                                <div>
                                    <span className="text-sm font-medium text-slate-700">Allow Contact Sync</span>
                                    <p className="text-xs text-slate-500">Allow users to sync contacts 2-way with Outlook</p>
                                </div>
                            </label>

                            <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer transition-colors">
                                <input
                                    type="checkbox"
                                    checked={formData.enableCalendarSync}
                                    onChange={(e) => setFormData(prev => ({ ...prev, enableCalendarSync: e.target.checked }))}
                                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                />
                                <div>
                                    <span className="text-sm font-medium text-slate-700">Allow Calendar Sync</span>
                                    <p className="text-xs text-slate-500">Allow users to sync meetings with Outlook Calendar</p>
                                </div>
                            </label>
                        </div>
                    </div>

                    <div className="mt-8 flex justify-end">
                        <button
                            type="submit"
                            disabled={saving}
                            className="px-6 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-indigo-500/30"
                        >
                            {saving ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save className="w-4 h-4" />
                                    Save Configuration
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default IntegrationsSettingsPage;
