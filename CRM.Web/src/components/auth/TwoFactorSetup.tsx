import React, { useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { authApi } from '../../api/authApi';
import toast from 'react-hot-toast';
import { Loader2 } from 'lucide-react';

interface TwoFactorSetupProps {
    userEmail: string;
    onComplete: (recoveryCodes: string[]) => void;
    onCancel: () => void;
}

export const TwoFactorSetup: React.FC<TwoFactorSetupProps> = ({ userEmail, onComplete, onCancel }) => {
    const [step, setStep] = useState<'initial' | 'qr' | 'verify'>('initial');
    const [secret, setSecret] = useState('');
    const [qrCodeUri, setQrCodeUri] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [loading, setLoading] = useState(false);

    const startSetup = async () => {
        try {
            setLoading(true);
            const data = await authApi.setup2FA();
            if (data.success) {
                setSecret(data.secret);
                setQrCodeUri(data.qrCodeUri);
                setStep('qr');
            }
        } catch (error) {
            console.error('Failed to start 2FA setup:', error);
            toast.error('Failed to initialize 2FA setup');
        } finally {
            setLoading(false);
        }
    };

    const verifyCode = async () => {
        if (!verificationCode || verificationCode.length !== 6) {
            toast.error('Please enter a 6-digit code');
            return;
        }

        try {
            setLoading(true);
            const data = await authApi.enable2FA(secret, verificationCode);
            if (data.success) {
                toast.success('Two-factor authentication enabled!');
                onComplete(data.recoveryCodes);
            } else {
                toast.error(data.message || 'Verification failed');
            }
        } catch (error) {
            console.error('Failed to verify 2FA code:', error);
            toast.error('Invalid verification code');
        } finally {
            setLoading(false);
        }
    };

    if (step === 'initial') {
        return (
            <div className="space-y-4">
                <p className="text-sm text-gray-500">
                    Two-factor authentication adds an extra layer of security to your account.
                    Once enabled, you will need to provide a 6-digit code from your authenticator app when logging in.
                </p>
                <div className="flex justify-end space-x-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium text-sm transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={startSetup}
                        disabled={loading}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium text-sm transition-colors flex items-center gap-2"
                    >
                        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                        Start Setup
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="bg-gray-50 p-4 rounded-lg flex flex-col items-center space-y-4">
                <div className="bg-white p-2 rounded shadow-sm">
                    <QRCodeCanvas value={qrCodeUri} size={200} level={"H"} />
                </div>
                <div className="text-center">
                    <p className="text-sm font-medium text-gray-900">Scan this QR code</p>
                    <p className="text-xs text-gray-500 mt-1">
                        Use an authenticator app like Google Authenticator or Microsoft Authenticator.
                    </p>
                </div>
                <div className="text-xs text-gray-400 break-all text-center max-w-xs select-all">
                    Key: {secret}
                </div>
            </div>

            <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">
                    Enter Verification Code
                </label>
                <div className="flex space-x-2">
                    <input
                        type="text"
                        maxLength={6}
                        placeholder="000000"
                        value={verificationCode}
                        onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                        className="w-full px-4 py-2 text-center tracking-widest text-lg border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                </div>
                <p className="text-xs text-gray-500">
                    Enter the 6-digit code from your authenticator app to confirm setup.
                </p>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                    className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 font-medium text-sm transition-colors"
                >
                    Cancel
                </button>
                <button
                    type="button"
                    onClick={verifyCode}
                    disabled={loading}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium text-sm transition-colors flex items-center gap-2"
                >
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    Verify & Enable
                </button>
            </div>
        </div>
    );
};
