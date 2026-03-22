import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Loader2, AlertCircle, CheckCircle, ArrowRight, ShieldCheck, Mail, Lock, MessageCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/api';

const LoginPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { login, isAuthenticated, isLoading: authLoading } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false); // Toggle visibility
    const [rememberMe, setRememberMe] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const [showTwoFactor, setShowTwoFactor] = useState(false);
    const [twoFactorCode, setTwoFactorCode] = useState('');
    const [twoFactorToken, setTwoFactorToken] = useState<string | null>(null);
    const [useRecoveryCode, setUseRecoveryCode] = useState(false);

    // Get redirect path from location state
    const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/';

    // Check for success message from registration
    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        const registered = searchParams.get('registered');
        if (registered) {
            setSuccess('Account created successfully! Please sign in.');
        }
    }, [location.search]);

    // Redirect if already authenticated
    useEffect(() => {
        if (isAuthenticated && !authLoading) {
            navigate(from, { replace: true });
        }
    }, [isAuthenticated, authLoading, navigate, from]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);
        setIsLoading(true);

        try {
            const result = await login({ email, password, rememberMe });

            if (!result.success && result.message === "2FA Required") {
                // If 2FA is required, transition to 2FA input view
                // We'll handle this in-place for a seamless experience
                setTwoFactorToken(result.twoFactorToken || null);
                setShowTwoFactor(true);
            } else if (result.success) {
                navigate(from, { replace: true });
            } else {
                setError(result.message || 'Invalid email or password');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
            console.error('Login error:', err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleTwoFactorVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            const result = await api.post('/auth/2fa/validate', {
                email,
                code: twoFactorCode,
                tempToken: twoFactorToken || 'unused',
                isRecoveryCode: useRecoveryCode
            });

            if (result.data.success) {
                // Manually set tokens since we bypassed the standard login context flow
                localStorage.setItem('nexus_access_token', result.data.accessToken);
                localStorage.setItem('nexus_refresh_token', result.data.refreshToken);
                localStorage.setItem('nexus_user', JSON.stringify(result.data.user));

                // Force a hard reload to ensure context picks up the new token state
                window.location.href = from;
            } else {
                setError('Invalid verification code.');
            }
        } catch (err) {
            setError('Invalid verification code.');
        } finally {
            setIsLoading(false);
        }
    };

    if (authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen flex w-full">
            {/* Left Side - Visual Hero (Hidden on Mobile) */}
            <div className="hidden lg:flex w-1/2 relative bg-indigo-900 overflow-hidden text-white items-center justify-center">
                {/* Abstract Background Elements */}
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-700 via-violet-700 to-purple-900 opacity-85" />
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center mix-blend-overlay opacity-25" />

                {/* Floating Shapes */}
                <motion.div
                    animate={{ y: [0, -20, 0], opacity: [0.5, 0.8, 0.5] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-1/4 left-1/4 w-64 h-64 bg-indigo-400 rounded-full blur-[100px] mix-blend-screen opacity-50"
                />
                <motion.div
                    animate={{ y: [0, 30, 0], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                    className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-violet-400 rounded-full blur-[120px] mix-blend-screen opacity-40"
                />

                {/* Content Overlay */}
                <div className="relative z-10 max-w-lg px-12 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <div className="flex items-center justify-center gap-4 mb-8">
                            <div className="w-16 h-16 bg-white/10 backdrop-blur-lg rounded-2xl flex items-center justify-center border border-white/20 shadow-2xl">
                                <span className="text-3xl font-black tracking-tighter">Re</span>
                            </div>
                            <span className="text-5xl font-bold tracking-tight text-white">Relavo</span>
                        </div>
                        <h1 className="text-4xl font-bold mb-6 leading-tight">Welcome to the Future of <br /><span className="text-indigo-200">Management</span></h1>
                        <p className="text-indigo-100 text-lg mb-8 leading-relaxed opacity-90">
                            Create invoices, manage tasks, and track your business growth with our comprehensive CRM solution.
                        </p>
                    </motion.div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 lg:p-4 bg-slate-50 relative">
                {/* Mobile Background Blob (visible only on mobile) */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-100 rounded-full blur-3xl opacity-50 lg:hidden" />

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5 }}
                    className="w-full max-w-md space-y-6 bg-white/80 backdrop-blur-xl p-6 rounded-3xl shadow-xl border border-white/50 relative z-10"
                >
                    <div className="text-center">
                        <div className="lg:hidden w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg shadow-indigo-500/30">
                            <span className="text-white font-bold text-2xl tracking-tight">Re</span>
                        </div>
                        <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                            {showTwoFactor ? 'Verify Identity' : 'Welcome Back'}
                        </h2>
                        <p className="mt-2 text-sm text-slate-500">
                            {showTwoFactor ? 'Enter the code from your authenticator' : 'Sign in to access your dashboard'}
                        </p>
                    </div>

                    <AnimatePresence mode="wait">
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="p-4 rounded-xl bg-red-50 border border-red-100 flex items-start gap-3 text-red-600 text-sm"
                            >
                                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                <span>{error}</span>
                            </motion.div>
                        )}
                        {success && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="p-4 rounded-xl bg-green-50 border border-green-100 flex items-start gap-3 text-green-600 text-sm"
                            >
                                <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                <span>{success}</span>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {!showTwoFactor ? (
                        <motion.form
                            key="login-form"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="space-y-6"
                            onSubmit={handleLogin}
                        >
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">Email address</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Mail className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                                        </div>
                                        <input
                                            type="email"
                                            required
                                            className="block w-full pl-10 pr-3 py-3 border border-slate-200 rounded-xl leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 sm:text-sm transition-all duration-200"
                                            placeholder="you@company.com"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            disabled={isLoading}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">Password</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                                        </div>
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            required
                                            className="block w-full pl-10 pr-10 py-3 border border-slate-200 rounded-xl leading-5 bg-slate-50 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 sm:text-sm transition-all duration-200"
                                            placeholder="••••••••"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            disabled={isLoading}
                                        />
                                        <button
                                            type="button"
                                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                                            onClick={() => setShowPassword(!showPassword)}
                                        >
                                            {showPassword ? (
                                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                                </svg>
                                            ) : (
                                                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                </svg>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                    <input
                                        id="remember-me"
                                        name="remember-me"
                                        type="checkbox"
                                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded transition-colors"
                                        checked={rememberMe}
                                        onChange={(e) => setRememberMe(e.target.checked)}
                                    />
                                    <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-600 select-none cursor-pointer">
                                        Remember me
                                    </label>
                                </div>

                                <div className="text-sm">
                                    <a href="#" className="font-medium text-indigo-600 hover:text-indigo-500 transition-colors">
                                        Forgot password?
                                    </a>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 shadow-lg shadow-indigo-500/30 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed transform hover:-translate-y-0.5 active:translate-y-0"
                            >
                                {isLoading ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <>
                                        Sign in
                                        <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>
                        </motion.form>
                    ) : (
                        <motion.form
                            key="2fa-form"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="space-y-6"
                            onSubmit={handleTwoFactorVerify}
                        >
                            <div className="space-y-4">
                                <div className="text-center">
                                    <div className="bg-indigo-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                                        <ShieldCheck className="w-8 h-8 text-indigo-600" />
                                    </div>
                                    <div className="text-sm font-medium text-slate-500">
                                        {useRecoveryCode ? 'Enter one of your recovery codes' : 'Check your authenticator app'}
                                    </div>
                                </div>

                                <div>
                                    <input
                                        type="text"
                                        required
                                        className="block w-full text-center px-4 py-4 border border-slate-200 rounded-xl text-2xl tracking-[0.5em] font-mono bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                        placeholder={useRecoveryCode ? "XXXX-XXXX" : "000000"}
                                        value={twoFactorCode}
                                        onChange={(e) => setTwoFactorCode(e.target.value)}
                                        disabled={isLoading}
                                        maxLength={useRecoveryCode ? 20 : 6}
                                        autoFocus
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-3">
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-500/30 transition-all duration-200 disabled:opacity-70"
                                >
                                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Verify Code'}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setUseRecoveryCode(!useRecoveryCode);
                                        setTwoFactorCode('');
                                        setError(null);
                                    }}
                                    className="text-sm text-indigo-600 hover:text-indigo-800 font-medium transition-colors"
                                >
                                    {useRecoveryCode ? 'Use Authenticator App' : 'Use a recovery code'}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowTwoFactor(false);
                                        setUseRecoveryCode(false);
                                        setTwoFactorCode('');
                                        setTwoFactorToken(null);
                                    }}
                                    className="text-sm text-slate-500 hover:text-slate-700 font-medium transition-colors"
                                >
                                    Back to Login
                                </button>
                            </div>
                        </motion.form>
                    )}

                    {!showTwoFactor && (
                        <>
                            {/* Divider */}
                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-slate-200"></div>
                                </div>
                                <div className="relative flex justify-center text-sm">
                                    <span className="px-2 bg-slate-50/50 backdrop-blur-sm text-slate-500">Or continue with</span>
                                </div>
                            </div>

                            {/* Demo Credentials Box */}
                            <motion.div
                                whileHover={{ scale: 1.02 }}
                                onClick={() => {
                                    setEmail('admin@crm.com');
                                    setPassword('Admin@123');
                                }}
                                className="mt-4 p-3 bg-indigo-50/50 rounded-xl border border-indigo-100 cursor-pointer hover:bg-indigo-50 transition-colors group"
                            >
                                <div className="flex justify-between items-center mb-2">
                                    <p className="text-xs font-bold text-indigo-900 uppercase tracking-wider">Demo Access</p>
                                    <span className="text-xs text-indigo-600 group-hover:underline">Click to fill</span>
                                </div>
                                <div className="grid grid-cols-2 gap-2 text-xs">
                                    <div className="bg-white p-2 rounded border border-indigo-100/50">
                                        <span className="text-slate-500 block">Admin</span>
                                        <span className="font-mono text-slate-700">admin@crm.com</span>
                                    </div>
                                    <div className="bg-white p-2 rounded border border-indigo-100/50">
                                        <span className="text-slate-500 block">Password</span>
                                        <span className="font-mono text-slate-700">Admin@123</span>
                                    </div>
                                </div>
                            </motion.div>

                            <p className="mt-4 text-center text-sm text-slate-600">
                                Don't have an account?{' '}
                                <Link to="/register" className="font-medium text-indigo-600 hover:text-indigo-500 transition-colors">
                                    Create an organization
                                </Link>
                            </p>
                        </>
                    )}

                    <div className="mt-6 border-t border-slate-100 pt-5">
                        <p className="text-xs font-medium text-slate-500 text-center mb-3">Need help? Contact Support</p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-xs text-slate-600">
                            <a href="mailto:info@bytesymphony.in" className="flex items-center gap-1.5 hover:text-indigo-600 transition-colors">
                                <Mail className="w-3.5 h-3.5" />
                                info@bytesymphony.in
                            </a>
                            <a href="https://wa.me/918075504757" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 hover:text-indigo-600 transition-colors">
                                <MessageCircle className="w-3.5 h-3.5" />
                                WhatsApp / Call: +918075504757
                            </a>
                        </div>
                        <div className="mt-4 text-center">
                            <a href="#" className="text-xs text-slate-400 hover:text-slate-600 transition-colors">
                                Privacy Policy & Terms of Service
                            </a>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default LoginPage;
