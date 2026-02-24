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
        // Client Creds managed by System
        enableContactSync: true,
        enableEmailSync: true,
        enableCalendarSync: true,
        enableGoogleEmailSync: true,
        enableGoogleCalendarSync: true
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
                    enableContactSync: response.data.enableContactSync ?? true,
                    enableEmailSync: response.data.enableEmailSync ?? true,
                    enableCalendarSync: response.data.enableCalendarSync ?? true,
                    enableGoogleEmailSync: response.data.enableGoogleEmailSync ?? true,
                    enableGoogleCalendarSync: response.data.enableGoogleCalendarSync ?? true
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

                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 text-sm text-blue-900">
                        <div className="flex items-start gap-3">
                            <div className="p-1 bg-blue-100 rounded-full shrink-0">
                                <span className="font-bold text-blue-600 block w-4 h-4 text-center leading-4">i</span>
                            </div>
                            <div className="space-y-2">
                                <h4 className="font-bold text-blue-800">Managed Integration</h4>
                                <p>
                                    The Office 365 integration is managed by Relavo CRM. Your users can simply connect their accounts from their profile page without any additional configuration.
                                    You can use the toggles below to enable or disable specific features for your organization.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 border-t border-slate-200 pt-6">
                        <h3 className="text-sm font-medium text-slate-900 mb-4">Feature Availability</h3>
                        <div className="space-y-3">
                            <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={formData.enableEmailSync}
                                    onChange={(e) => setFormData(prev => ({ ...prev, enableEmailSync: e.target.checked }))}
                                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                />
                                <div className="flex-1">
                                    <span className="text-sm font-medium text-slate-700">Allow Email Sync</span>
                                    <p className="text-xs text-slate-500">Allow users to sync emails with Office 365</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={async (e) => {
                                        e.preventDefault();
                                        try {
                                            const btn = e.currentTarget;
                                            const originalText = btn.innerText;
                                            btn.innerText = 'Syncing...';
                                            btn.disabled = true;
                                            const response = await api.post('/o365/mail/sync');
                                            const { pulledCount, newCount, linkedCount } = response.data;
                                            btn.innerText = `Synced! ↓${newCount} (${linkedCount} Linked)`;
                                            setTimeout(() => {
                                                btn.innerText = originalText;
                                                btn.disabled = false;
                                            }, 5000);
                                        } catch (err) {
                                            alert('Failed to sync emails. Ensure you are connected.');
                                            e.currentTarget.disabled = false;
                                            e.currentTarget.innerText = 'Sync Now';
                                        }
                                    }}
                                    className="px-4 py-1.5 text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg transition-all shadow-md shadow-indigo-200"
                                >
                                    Sync Now
                                </button>
                            </label>

                            <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={formData.enableContactSync}
                                    onChange={(e) => setFormData(prev => ({ ...prev, enableContactSync: e.target.checked }))}
                                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                />
                                <div className="flex-1">
                                    <span className="text-sm font-medium text-slate-700">Allow Contact Sync</span>
                                    <p className="text-xs text-slate-500">Allow users to sync contacts 2-way with Outlook</p>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={async (e) => {
                                            e.preventDefault();
                                            try {
                                                const btn = e.currentTarget;
                                                const originalText = btn.innerText;
                                                btn.innerText = 'Syncing...';
                                                btn.disabled = true;

                                                const response = await api.post('/o365/contacts/sync');
                                                const { pulledCount, pushedCount, failCount, errorDetails } = response.data;

                                                if (failCount === 0) {
                                                    btn.innerText = `Done! ↓${pulledCount} ↑${pushedCount}`;
                                                } else {
                                                    btn.innerText = `Done (↓${pulledCount} ↑${pushedCount}, ${failCount} Fail)`;
                                                    if (errorDetails) console.error('Sync Errors:', errorDetails);
                                                }

                                                setTimeout(() => {
                                                    btn.innerText = originalText;
                                                    btn.disabled = false;
                                                }, 5000);
                                            } catch (err) {
                                                alert('Failed to sync contacts. Ensure you are connected.');
                                                e.currentTarget.disabled = false;
                                                e.currentTarget.innerText = 'Sync Now';
                                            }
                                        }}
                                        className="px-4 py-1.5 text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg transition-all shadow-md shadow-indigo-200"
                                    >
                                        Sync Now
                                    </button>
                                </div>
                            </label>

                            <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={formData.enableCalendarSync}
                                    onChange={(e) => setFormData(prev => ({ ...prev, enableCalendarSync: e.target.checked }))}
                                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                />
                                <div className="flex-1">
                                    <span className="text-sm font-medium text-slate-700">Allow Calendar Sync</span>
                                    <p className="text-xs text-slate-500">Allow users to sync meetings with Outlook Calendar</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={async (e) => {
                                        e.preventDefault();
                                        try {
                                            const btn = e.currentTarget;
                                            const originalText = btn.innerText;
                                            btn.innerText = 'Syncing...';
                                            btn.disabled = true;
                                            await api.post('/o365/calendar/sync');
                                            btn.innerText = 'Synced!';
                                            setTimeout(() => {
                                                btn.innerText = originalText;
                                                btn.disabled = false;
                                            }, 2000);
                                        } catch (err) {
                                            alert('Failed to sync calendar.');
                                            e.currentTarget.disabled = false;
                                            e.currentTarget.innerText = 'Sync Now';
                                        }
                                    }}
                                    className="px-3 py-1.5 text-xs font-semibold bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors border border-indigo-200"
                                >
                                    Sync Now
                                </button>
                            </label>
                        </div>
                    </div>

                    {/* Google Workspace Section */}
                    <div className="mt-12 flex items-center justify-between mb-6">
                        <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                            <div className="w-5 h-5 bg-white border border-slate-200 rounded flex items-center justify-center shrink-0" style={{ background: 'linear-gradient(135deg, #EA4335 25%, #FBBC04 50%, #34A853 75%, #4285F4 100%)' }}>
                                <span className="text-white font-black text-[10px]">G</span>
                            </div>
                            Google Workspace
                        </h2>
                        <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full border border-blue-100">
                            Organization Level
                        </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-6 text-sm text-slate-700">
                        <div className="flex items-start gap-3">
                            <div className="p-1 bg-slate-200 rounded-full shrink-0">
                                <span className="font-bold text-slate-600 block w-4 h-4 text-center leading-4">i</span>
                            </div>
                            <div className="space-y-2">
                                <h4 className="font-bold text-slate-800">Managed Integration</h4>
                                <p>
                                    The Google integration allows users to sync their personal Gmail and Google Calendar.
                                    Users can connect their accounts from their profile page.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 border-t border-slate-200 pt-6">
                        <h3 className="text-sm font-medium text-slate-900 mb-4">Feature Availability</h3>
                        <div className="space-y-3">
                            <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={formData.enableGoogleEmailSync}
                                    onChange={(e) => setFormData(prev => ({ ...prev, enableGoogleEmailSync: e.target.checked }))}
                                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                />
                                <div className="flex-1">
                                    <span className="text-sm font-medium text-slate-700">Allow Gmail Sync</span>
                                    <p className="text-xs text-slate-500">Allow users to sync emails with Gmail</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={async (e) => {
                                        e.preventDefault();
                                        try {
                                            const btn = e.currentTarget;
                                            const originalText = btn.innerText;
                                            btn.innerText = 'Syncing...';
                                            btn.disabled = true;
                                            const response = await api.post('/google/email/sync');
                                            const { newCount, linkedCount } = response.data;
                                            btn.innerText = `Synced! ↓${newCount} (${linkedCount} Linked)`;
                                            setTimeout(() => {
                                                btn.innerText = originalText;
                                                btn.disabled = false;
                                            }, 5000);
                                        } catch (err: any) {
                                            const msg = err.response?.data?.error || err.response?.data?.message || 'Failed to sync Gmail. Ensure you are connected.';
                                            alert(msg);
                                            e.currentTarget.disabled = false;
                                            e.currentTarget.innerText = 'Sync Now';
                                        }
                                    }}
                                    className="px-4 py-1.5 text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg transition-all shadow-md shadow-indigo-200"
                                >
                                    Sync Now
                                </button>
                            </label>

                            <label className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={formData.enableGoogleCalendarSync}
                                    onChange={(e) => setFormData(prev => ({ ...prev, enableGoogleCalendarSync: e.target.checked }))}
                                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                />
                                <div className="flex-1">
                                    <span className="text-sm font-medium text-slate-700">Allow Google Calendar Sync</span>
                                    <p className="text-xs text-slate-500">Allow users to sync meetings with Google Calendar</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={async (e) => {
                                        e.preventDefault();
                                        try {
                                            const btn = e.currentTarget;
                                            const originalText = btn.innerText;
                                            btn.innerText = 'Syncing...';
                                            btn.disabled = true;
                                            const response = await api.post('/google/calendar/sync-all');
                                            const { pulled, pushed } = response.data;
                                            btn.innerText = `Synced! ↓${pulled} ↑${pushed}`;
                                            setTimeout(() => {
                                                btn.innerText = originalText;
                                                btn.disabled = false;
                                            }, 5000);
                                        } catch (err: any) {
                                            const msg = err.response?.data?.error || err.response?.data?.message || 'Failed to sync calendar.';
                                            alert(msg);
                                            e.currentTarget.disabled = false;
                                            e.currentTarget.innerText = 'Sync Now';
                                        }
                                    }}
                                    className="px-3 py-1.5 text-xs font-semibold bg-indigo-50 text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors border border-indigo-200"
                                >
                                    Sync Now
                                </button>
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
