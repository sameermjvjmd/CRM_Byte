import { useState, useEffect } from 'react';
import { User, Shield, Key, Save, AlertCircle, CheckCircle, LayoutGrid, Plug, Cloud, Send } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import profileApi, { type UpdateProfileRequest, type ChangePasswordRequest } from '../api/profileApi';
import integrationsApi, { type O365ConnectionStatus, gmailApi, type GmailConnectionStatus } from '../api/integrationsApi';
import api from '../api/api';
import authApi from '../api/authApi';
import { TwoFactorSetup } from '../components/auth/TwoFactorSetup';
import { useConfirm } from '../hooks/useConfirm';

const LoginHistory = () => {
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const data = await profileApi.getLoginHistory();
                setHistory(data);
            } catch (err) {
                console.error("Failed to fetch login history", err);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, []);

    if (loading) return <div className="text-sm text-slate-500">Loading history...</div>;

    if (history.length === 0) return <div className="text-sm text-slate-400 italic">No recent login history found.</div>;

    return (
        <div className="overflow-hidden bg-white border border-slate-200 rounded-lg">
            <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                    <tr>
                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Date & Time</th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">IP Address</th>
                        <th className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                    </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                    {history.map((log) => (
                        <tr key={log.id}>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-700">
                                {new Date(log.timestamp).toLocaleString()}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm font-mono text-slate-600">
                                {log.ipAddress || 'Unknown'}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                                <span className="px-2 py-1 inline-flex text-xs leading-5 font-bold rounded-full bg-green-100 text-green-800">
                                    Success
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const ConnectedApps = ({ confirm, close, showLoading }: { confirm: any, close: any, showLoading: any }) => {
    const [status, setStatus] = useState<O365ConnectionStatus | null>(null);
    const [gmailStatus, setGmailStatus] = useState<GmailConnectionStatus | null>(null);
    const [loading, setLoading] = useState(true);
    const [connecting, setConnecting] = useState(false);
    const [gmailConnecting, setGmailConnecting] = useState(false);
    const [sendingTest, setSendingTest] = useState(false);

    useEffect(() => {
        checkStatus();
        checkGmailStatus();
    }, []);

    const checkStatus = async () => {
        try {
            const data = await integrationsApi.getStatus();
            setStatus(data);
        } catch (err) {
            console.error("Failed to check O365 status", err);
        } finally {
            setLoading(false);
        }
    };

    const checkGmailStatus = async () => {
        try {
            const data = await gmailApi.getStatus();
            setGmailStatus(data);
        } catch (err) {
            console.error("Failed to check Gmail status", err);
        }
    };

    const handleConnect = async () => {
        setConnecting(true);
        try {
            const url = await integrationsApi.getAuthUrl();

            // Open Microsoft login in a centered popup window
            const width = 600;
            const height = 700;
            const left = window.screen.width / 2 - width / 2;
            const top = window.screen.height / 2 - height / 2;

            const popup = window.open(
                url,
                'Office365Login',
                `width=${width},height=${height},top=${top},left=${left},toolbar=no,location=no,status=no,menubar=no,scrollbars=yes,resizable=yes`
            );

            // Listen for callback message from popup
            const handleMessage = async (event: MessageEvent) => {
                // Verify origin for security
                // We must allow messages from:
                // 1. Same origin (localhost or same domain)
                // 2. The Central Hub (crm.relavocrm.com)
                const allowedOrigins = [
                    window.location.origin,
                    'https://crm.relavocrm.com'
                ];

                if (!allowedOrigins.includes(event.origin) && !event.origin.includes('localhost')) {
                    console.warn('Blocked message from unknown origin:', event.origin);
                    return;
                }

                if (event.data.type === 'o365-callback') {
                    window.removeEventListener('message', handleMessage);

                    if (event.data.success && event.data.code) {
                        try {
                            // Redeem the code
                            await integrationsApi.connect(event.data.code);
                            toast.success("Successfully connected to Office 365!");
                            checkStatus();
                        } catch (err: any) {
                            toast.error(err.response?.data?.message || "Failed to complete connection");
                        }
                    } else {
                        toast.error(event.data.error || "Failed to connect");
                    }

                    setConnecting(false);
                }
            };

            window.addEventListener('message', handleMessage);

            // Check if popup was closed without completing auth
            const checkClosed = setInterval(() => {
                if (popup?.closed) {
                    clearInterval(checkClosed);
                    window.removeEventListener('message', handleMessage);
                    setConnecting(false);
                }
            }, 1000);

        } catch (err) {
            toast.error("Failed to start connection process");
            setConnecting(false);
        }
    };

    const handleDisconnect = async () => {
        const confirmed = await confirm({
            title: 'Disconnect Office 365',
            message: 'Are you sure you want to disconnect? Emails and Contacts will stop syncing.',
            confirmText: 'Disconnect',
            type: 'warning'
        });

        if (confirmed) {
            try {
                showLoading();
                await integrationsApi.disconnect();
                toast.success("Disconnected from Office 365");
                await checkStatus();
            } catch (err) {
                toast.error("Failed to disconnect");
            } finally {
                close();
            }
        }
    };

    const handleGmailConnect = async () => {
        setGmailConnecting(true);
        try {
            const url = await gmailApi.getAuthUrl();
            const width = 600, height = 700;
            const left = window.screen.width / 2 - width / 2;
            const top = window.screen.height / 2 - height / 2;
            const popup = window.open(url, 'GmailLogin', `width=${width},height=${height},top=${top},left=${left},toolbar=no,location=no,status=no,menubar=no,scrollbars=yes,resizable=yes`);

            const handleMessage = async (event: MessageEvent) => {
                const allowedOrigins = [window.location.origin, 'https://crm.relavocrm.com'];
                if (!allowedOrigins.includes(event.origin) && !event.origin.includes('localhost')) return;

                if (event.data.type === 'gmail-callback') {
                    window.removeEventListener('message', handleMessage);
                    if (event.data.success && event.data.code) {
                        try {
                            await gmailApi.connect(event.data.code);
                            toast.success("Successfully connected to Gmail!");
                            checkGmailStatus();
                        } catch (err: any) {
                            toast.error(err.response?.data?.message || "Failed to complete Gmail connection");
                        }
                    } else {
                        toast.error(event.data.error || "Failed to connect Gmail");
                    }
                    setGmailConnecting(false);
                }
            };
            window.addEventListener('message', handleMessage);
            const checkClosed = setInterval(() => {
                if (popup?.closed) { clearInterval(checkClosed); window.removeEventListener('message', handleMessage); setGmailConnecting(false); }
            }, 1000);
        } catch (err) {
            toast.error("Failed to start Gmail connection");
            setGmailConnecting(false);
        }
    };

    const handleGmailDisconnect = async () => {
        const confirmed = await confirm({
            title: 'Disconnect Gmail',
            message: 'Disconnect Gmail? Sync will stop.',
            confirmText: 'Disconnect Gmail',
            type: 'warning'
        });

        if (confirmed) {
            try {
                showLoading();
                await gmailApi.disconnect();
                toast.success("Gmail disconnected");
                await checkGmailStatus();
            } catch (err) {
                toast.error("Failed to disconnect Gmail");
            } finally {
                close();
            }
        }
    };

    const handleSendTestEmail = async () => {
        setSendingTest(true);
        try {
            await integrationsApi.sendTestEmail();
            toast.success("Test email sent successfully!");
        } catch (err) {
            toast.error("Failed to send test email");
        } finally {
            setSendingTest(false);
        }
    };

    const handleGmailSendTestEmail = async () => {
        setSendingTest(true);
        try {
            await gmailApi.sendTestEmail();
            toast.success("Test email sent via Gmail!");
        } catch (err) {
            toast.error("Failed to send test email via Gmail");
        } finally {
            setSendingTest(false);
        }
    };

    const handleGmailSyncInbox = async (e: React.MouseEvent<HTMLButtonElement>) => {
        const btn = e.currentTarget;
        const originalText = btn.innerText;
        btn.innerText = 'Syncing...';
        btn.disabled = true;
        try {
            const response = await api.post('/google/email/sync');
            const { newCount } = response.data;
            toast.success(`Synced ${newCount} new emails!`);
            btn.innerText = `Synced (${newCount})`;
        } catch (err: any) {
            const errorMessage = err.response?.data?.error || err.response?.data?.message || "Failed to sync Gmail inbox";
            toast.error(errorMessage);
            btn.innerText = 'Failed';
        } finally {
            setTimeout(() => {
                btn.innerText = originalText;
                btn.disabled = false;
            }, 3000);
        }
    };

    const handleGoogleCalendarSync = async (e: React.MouseEvent<HTMLButtonElement>) => {
        const btn = e.currentTarget;
        const originalText = btn.innerText;
        btn.innerText = 'Syncing...';
        btn.disabled = true;
        try {
            const response = await api.post('/google/calendar/sync-all');
            const { pulled, pushed } = response.data;
            toast.success(`Calendar synced! ↓${pulled} ↑${pushed}`);
            btn.innerText = 'Synced!';
        } catch (err: any) {
            const errorMessage = err.response?.data?.error || err.response?.data?.message || "Failed to sync Google Calendar";
            toast.error(errorMessage);
            btn.innerText = 'Failed';
        } finally {
            setTimeout(() => {
                btn.innerText = originalText;
                btn.disabled = false;
            }, 3000);
        }
    };

    if (loading) return <div className="text-sm text-slate-500">Checking connections...</div>;

    return (
        <div className="space-y-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <LayoutGrid size={20} className="text-indigo-600" />
                Connected Applications
            </h2>

            {/* Office 365 Card */}
            <div className="border border-slate-200 rounded-xl p-6 bg-white hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-[#F25022] rounded-lg text-white flex items-center justify-center font-bold text-xl">
                            <Cloud size={24} />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-900 text-lg">Microsoft Office 365</h3>
                            <p className="text-sm text-slate-500">Sync emails, contacts, and calendar events.</p>
                        </div>
                    </div>

                    {status?.isConnected ? (
                        <div className="flex flex-col items-end gap-2">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                                <CheckCircle size={12} />
                                Connected
                            </span>
                        </div>
                    ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-50 text-slate-600 border border-slate-200">
                            <Plug size={12} />
                            Not Connected
                        </span>
                    )}
                </div>

                <div className="mt-6 pt-6 border-t border-slate-100 flex items-center justify-between">
                    <div className="text-sm flex items-center gap-3">
                        {status?.isConnected ? (
                            <>
                                <div className="text-slate-600">
                                    Connected as <span className="font-bold text-slate-900">{status.email}</span>
                                </div>
                                <div className="h-4 w-px bg-slate-300 mx-2"></div>
                                <button
                                    onClick={handleSendTestEmail}
                                    disabled={sendingTest}
                                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 disabled:opacity-50"
                                >
                                    <Send size={12} />
                                    {sendingTest ? 'Sending...' : 'Send Test Email'}
                                </button>
                            </>
                        ) : (
                            <div className="text-slate-500">
                                Connect your work account to enable synchronization.
                            </div>
                        )}
                    </div>

                    {status?.isConnected ? (
                        <button
                            onClick={handleDisconnect}
                            className="px-4 py-2 border border-red-200 text-red-600 rounded-lg text-sm font-bold hover:bg-red-50 transition-colors"
                        >
                            Disconnect
                        </button>
                    ) : (
                        <button
                            onClick={handleConnect}
                            disabled={connecting}
                            className="px-4 py-2 bg-slate-900 text-white rounded-lg text-sm font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200 disabled:opacity-50"
                        >
                            {connecting ? 'Connecting...' : 'Connect Office 365'}
                        </button>
                    )}
                </div>
            </div>

            {/* Gmail Card */}
            <div className="border border-slate-200 rounded-xl p-6 bg-white hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white border-2 border-slate-100 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #EA4335 25%, #FBBC04 50%, #34A853 75%, #4285F4 100%)' }}>
                            <span className="text-white font-black text-lg">G</span>
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-900 text-lg">Google Gmail</h3>
                            <p className="text-sm text-slate-500">Sync emails, contacts, and calendar via OAuth.</p>
                        </div>
                    </div>
                    {gmailStatus?.isConnected ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                            <CheckCircle size={12} /> Connected
                        </span>
                    ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-50 text-slate-600 border border-slate-200">
                            <Plug size={12} /> Not Connected
                        </span>
                    )}
                </div>

                <div className="mt-6 pt-6 border-t border-slate-100 flex items-center justify-between">
                    <div className="text-sm">
                        {gmailStatus?.isConnected ? (
                            <div className="text-slate-600">Connected as <span className="font-bold text-slate-900">{gmailStatus.email}</span></div>
                        ) : (
                            <div className="text-slate-500">Connect your Google account to enable Gmail sync.</div>
                        )}
                    </div>
                    {gmailStatus?.isConnected ? (
                        <div className="flex flex-wrap gap-3">
                            <button
                                onClick={handleGoogleCalendarSync}
                                className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-bold hover:bg-indigo-100 transition-colors border border-indigo-200"
                            >
                                Sync Calendar
                            </button>
                            <button
                                onClick={handleGmailSyncInbox}
                                className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-bold hover:bg-indigo-100 transition-colors border border-indigo-200"
                            >
                                Sync Inbox
                            </button>
                            <button
                                onClick={handleGmailSendTestEmail}
                                disabled={sendingTest}
                                className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg text-sm font-bold hover:bg-slate-50 transition-colors disabled:opacity-50"
                            >
                                {sendingTest ? 'Sending...' : 'Send Test Email'}
                            </button>
                            <button onClick={handleGmailDisconnect} className="px-4 py-2 border border-red-200 text-red-600 rounded-lg text-sm font-bold hover:bg-red-50 transition-colors">
                                Disconnect
                            </button>
                        </div>
                    ) : (
                        <button onClick={handleGmailConnect} disabled={gmailConnecting} className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-bold hover:bg-red-700 transition-colors shadow-lg shadow-red-100 disabled:opacity-50 flex items-center gap-2">
                            {gmailConnecting ? 'Connecting...' : 'Connect Gmail'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

const ProfilePage = () => {
    const { confirm, ConfirmComponent, close, showLoading } = useConfirm();
    const { user, refreshUser } = useAuth();
    const [activeTab, setActiveTab] = useState<'general' | 'security' | 'integrations'>('general');
    const [loading, setLoading] = useState(false);

    // Recovery Codes State
    const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
    const [showRecoveryCodes, setShowRecoveryCodes] = useState(false);

    // Form States
    const [formData, setFormData] = useState<UpdateProfileRequest>({
        fullName: '',
        jobTitle: '',
        phone: ''
    });

    const [passwordData, setPasswordData] = useState<ChangePasswordRequest>({
        currentPassword: '',
        newPassword: ''
    });

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            const data = await profileApi.getProfile();
            setFormData({
                fullName: data.fullName,
                jobTitle: data.jobTitle || '',
                phone: ''
            });
        } catch (error) {
            console.error(error);
            toast.error("Failed to load profile");
        }
    };

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await profileApi.updateProfile(formData);
            toast.success("Profile updated!");
        } catch (error) {
            toast.error("Failed to update profile");
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            await profileApi.changePassword(passwordData);
            toast.success("Password changed successfully");
            setPasswordData({ currentPassword: '', newPassword: '' });
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to change password");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-8 bg-slate-50 min-h-full">
            <div className="max-w-4xl mx-auto">
                <header className="mb-8">
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">My Profile</h1>
                    <p className="text-sm font-medium text-slate-500 mt-1">Manage your personal information and security settings</p>
                </header>

                <div className="flex gap-8 items-start">
                    {/* Sidebar Tabs */}
                    <div className="w-64 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden shrink-0">
                        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">
                                    {user?.fullName?.charAt(0)}
                                </div>
                                <div className="overflow-hidden">
                                    <div className="font-bold text-slate-900 truncate">{user?.fullName}</div>
                                    <div className="text-xs text-slate-500 truncate">{user?.email}</div>
                                </div>
                            </div>
                        </div>
                        <nav className="p-2 space-y-1">
                            <button
                                onClick={() => setActiveTab('general')}
                                className={`w-full flex items-center gap-3 px-4 py-2 text-sm font-bold rounded-lg transition-colors ${activeTab === 'general' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
                            >
                                <User size={18} />
                                General Info
                            </button>
                            <button
                                onClick={() => setActiveTab('security')}
                                className={`w-full flex items-center gap-3 px-4 py-2 text-sm font-bold rounded-lg transition-colors ${activeTab === 'security' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
                            >
                                <Shield size={18} />
                                Security
                            </button>
                            <button
                                onClick={() => setActiveTab('integrations')}
                                className={`w-full flex items-center gap-3 px-4 py-2 text-sm font-bold rounded-lg transition-colors ${activeTab === 'integrations' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
                            >
                                <LayoutGrid size={18} />
                                Connected Apps
                            </button>
                        </nav>
                    </div>

                    {/* Content Area */}
                    <div className="flex-1 bg-white rounded-xl shadow-sm border border-slate-200 p-8 min-h-[400px]">
                        {activeTab === 'general' ? (
                            <form onSubmit={handleUpdateProfile} className="space-y-6 max-w-lg">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900 mb-4">Personal Information</h2>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name</label>
                                            <input
                                                type="text"
                                                required
                                                value={formData.fullName}
                                                onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                                                className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Job Title</label>
                                            <input
                                                type="text"
                                                value={formData.jobTitle}
                                                onChange={e => setFormData({ ...formData, jobTitle: e.target.value })}
                                                className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Email Address</label>
                                            <input
                                                type="email"
                                                disabled
                                                value={user?.email || ''}
                                                className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold text-slate-500 bg-slate-50 cursor-not-allowed"
                                            />
                                            <p className="text-xs text-slate-400 mt-1">Email cannot be changed. Contact admin for help.</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="pt-4 border-t border-slate-100 flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="px-6 py-2 bg-indigo-600 text-white text-sm font-bold rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-indigo-200"
                                    >
                                        <Save size={16} />
                                        {loading ? 'Saving...' : 'Save Changes'}
                                    </button>
                                </div>
                            </form>
                        ) : activeTab === 'security' ? (
                            <div className="space-y-8">
                                <form onSubmit={handleChangePassword} className="space-y-6 max-w-lg">
                                    <div>
                                        <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                                            <Key size={20} className="text-indigo-600" />
                                            Change Password
                                        </h2>
                                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6 flex gap-3 text-amber-800 text-xs">
                                            <AlertCircle size={16} className="shrink-0 mt-0.5" />
                                            <p>You will be required to log in again after changing your password.</p>
                                        </div>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Current Password</label>
                                                <input
                                                    type="password"
                                                    required
                                                    value={passwordData.currentPassword}
                                                    onChange={e => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                                    className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">New Password</label>
                                                <input
                                                    type="password"
                                                    required
                                                    minLength={6}
                                                    value={passwordData.newPassword}
                                                    onChange={e => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                                    className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold text-slate-700 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                                                />
                                                <p className="text-xs text-slate-400 mt-1">Must be at least 6 characters long</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="pt-4 border-t border-slate-100 flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={loading}
                                            className="px-6 py-2 bg-indigo-600 text-white text-sm font-bold rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-indigo-200"
                                        >
                                            <Save size={16} />
                                            {loading ? 'Updating...' : 'Update Password'}
                                        </button>
                                    </div>
                                </form>

                                <div className="pt-8 border-t border-slate-100">
                                    <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                                        <Shield size={20} className="text-indigo-600" />
                                        Two-Factor Authentication
                                    </h2>

                                    {user?.roles?.includes('Admin') ? (
                                        <div className="max-w-2xl">
                                            {user?.twoFactorEnabled ? (
                                                <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-4 flex items-center justify-between">
                                                    <div className="flex items-center gap-3 text-green-700">
                                                        <CheckCircle className="w-6 h-6" />
                                                        <div>
                                                            <h3 className="font-semibold text-sm">Two-Factor Authentication is Active</h3>
                                                            <p className="text-xs text-green-600">Your account is secured with a second layer of authentication.</p>
                                                        </div>
                                                    </div>
                                                    <button
                                                        onClick={async () => {
                                                            const confirmed = await confirm({
                                                                title: 'Disable 2FA',
                                                                message: 'Are you sure you want to disable 2FA? Your account will be less secure.',
                                                                confirmText: 'Disable 2FA',
                                                                type: 'danger'
                                                            });

                                                            if (confirmed) {
                                                                try {
                                                                    showLoading();
                                                                    await authApi.disable2FA();
                                                                    toast.success("2FA disabled successfully");
                                                                    refreshUser();
                                                                } catch (err) {
                                                                    toast.error("Failed to disable 2FA");
                                                                } finally {
                                                                    close();
                                                                }
                                                            }
                                                        }}
                                                        className="px-3 py-1.5 bg-white border border-red-200 text-red-600 rounded-lg text-xs font-bold hover:bg-red-50 transition-colors shadow-sm"
                                                    >
                                                        Disable
                                                    </button>
                                                </div>
                                            ) : (
                                                <TwoFactorSetup
                                                    userEmail={user?.email || ''}
                                                    onComplete={(codes) => {
                                                        toast.success("2FA enabled successfully!");
                                                        setRecoveryCodes(codes);
                                                        setShowRecoveryCodes(true);
                                                        refreshUser();
                                                    }}
                                                    onCancel={() => setActiveTab('general')}
                                                />
                                            )}
                                        </div>
                                    ) : (
                                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-slate-500 text-sm italic">
                                            Two-factor authentication is currently managed by your administrator.
                                        </div>
                                    )}
                                </div>

                                <div className="pt-8 border-t border-slate-100">
                                    <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                                        <Shield size={20} className="text-indigo-600" />
                                        Recent Login Activity
                                    </h2>
                                    <LoginHistory />
                                </div>
                            </div>
                        ) : (
                            <ConnectedApps confirm={confirm} close={close} showLoading={showLoading} />
                        )}
                    </div>
                </div>
            </div>

            {/* Recovery Codes Modal */}
            {showRecoveryCodes && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-md animate-in fade-in zoom-in duration-200 p-6">
                        <div className="text-center mb-6">
                            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                <CheckCircle size={24} />
                            </div>
                            <h3 className="text-xl font-black text-slate-900">2FA Enabled Successfully!</h3>
                            <p className="text-sm text-slate-500 mt-2">
                                Please save these backup codes in a safe place. You can use them to log in if you lose access to your authenticator app.
                            </p>
                        </div>

                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 mb-6 grid grid-cols-2 gap-2 text-center">
                            {recoveryCodes.map((code, index) => (
                                <div key={index} className="font-mono text-sm font-bold text-slate-700 tracking-wider">
                                    {code}
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={() => setShowRecoveryCodes(false)}
                            className="w-full py-2.5 bg-indigo-600 text-white rounded-lg font-bold text-sm hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
                        >
                            I have saved these codes
                        </button>
                    </div>
                </div>
            )}
            {ConfirmComponent}
        </div>
    );
};

export default ProfilePage;
