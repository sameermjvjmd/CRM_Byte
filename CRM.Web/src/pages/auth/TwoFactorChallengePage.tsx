import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Shield, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const TwoFactorChallengePage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);

    // Get email and tempToken from location state (passed from LoginPage)
    // Also support getting them from URL params if needed in future
    const { email, tempToken } = location.state || {};
    const { verify2FA } = useAuth(); // Destructure verify2FA from context

    useEffect(() => {
        if (!email) {
            toast.error('Invalid session');
            navigate('/login');
        }
    }, [email, navigate]);

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!code || code.length < 6) return;

        setLoading(true);
        try {
            // Use context method to ensure state is updated
            const result = await verify2FA(email, code, tempToken);

            if (result.success) {
                toast.success('Login successful!');
                navigate('/');
            } else {
                toast.error(result.message || 'Invalid code');
            }
        } catch (error) {
            console.error('2FA Verification failed', error);
            toast.error('Verification failed. Invalid code?');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <div className="flex justify-center">
                    <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                        <Shield size={24} />
                    </div>
                </div>
                <h2 className="mt-6 text-center text-3xl font-black text-slate-900 tracking-tight">
                    Two-Factor Authentication
                </h2>
                <p className="mt-2 text-center text-sm text-slate-600 font-medium">
                    Enter the code from your authenticator app for <br />
                    <span className="text-indigo-600">{email}</span>
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow-xl shadow-slate-200/50 sm:rounded-xl sm:px-10 border border-slate-100">
                    <form className="space-y-6" onSubmit={handleVerify}>
                        <div>
                            <label htmlFor="code" className="block text-sm font-bold text-slate-700">
                                Authentication Code
                            </label>
                            <div className="mt-2 relative">
                                <input
                                    id="code"
                                    name="code"
                                    type="text"
                                    autoComplete="one-time-code"
                                    required
                                    value={code}
                                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                                    placeholder="000000"
                                    className="block w-full rounded-md border-0 py-3 text-slate-900 shadow-sm ring-1 ring-inset ring-slate-300 placeholder:text-slate-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6 text-center text-2xl tracking-[0.5em] font-mono h-14"
                                    maxLength={6}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="flex w-full justify-center rounded-md bg-indigo-600 px-3 py-3 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 items-center gap-2"
                        >
                            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowRight size={18} />}
                            Verify
                        </button>
                    </form>

                    <div className="mt-6">
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-slate-200" />
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-white text-slate-500 font-medium">
                                    Lost your device?
                                </span>
                            </div>
                        </div>

                        <div className="mt-6 text-center">
                            <button
                                onClick={() => toast("Please contact your administrator to reset 2FA.")}
                                className="text-sm font-bold text-indigo-600 hover:text-indigo-500"
                            >
                                Use usage recovery code
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TwoFactorChallengePage;
