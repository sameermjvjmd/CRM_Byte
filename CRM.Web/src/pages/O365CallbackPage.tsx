import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';

const O365CallbackPage = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    useEffect(() => {
        const handleCallback = async () => {
            const code = searchParams.get('code');
            const error = searchParams.get('error');
            const errorDescription = searchParams.get('error_description');
            const state = searchParams.get('state'); // Contains "userId|originalOrigin"

            // Determine where to send the message
            let targetOrigin = window.location.origin;

            if (state) {
                try {
                    // Extract origin from state: "123|https://tenant.relavocrm.com"
                    const parts = decodeURIComponent(state).split('|');
                    if (parts.length >= 2 && parts[1].startsWith('http')) {
                        targetOrigin = parts[1];
                    }
                } catch (e) {
                    console.error("Failed to parse state", e);
                }
            }

            // If this is opened in a popup, send message to parent
            if (window.opener) {
                if (error) {
                    window.opener.postMessage({
                        type: 'o365-callback',
                        success: false,
                        error: errorDescription || error
                    }, targetOrigin);

                    // Close popup after small delay
                    setTimeout(() => window.close(), 2000);
                } else if (code) {
                    // Send success message with the code
                    window.opener.postMessage({
                        type: 'o365-callback',
                        success: true,
                        code
                    }, targetOrigin);

                    // Close popup
                    setTimeout(() => window.close(), 1500);
                } else {
                    window.opener.postMessage({
                        type: 'o365-callback',
                        success: false,
                        error: 'No authorization code received'
                    }, targetOrigin);

                    setTimeout(() => window.close(), 2000);
                }
            } else {
                // If not in popup (direct access), redirect to profile
                // Default fallback since we can't redirect to another domain easily from here without full URL
                if (code || error) {
                    setTimeout(() => {
                        navigate('/profile');
                    }, 2000);
                } else {
                    navigate('/profile');
                }
            }
        };

        handleCallback();
    }, [searchParams, navigate]);

    const error = searchParams.get('error');
    const success = searchParams.get('code');

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl p-12 max-w-md w-full text-center">
                {error ? (
                    <>
                        <div className="w-20 h-20 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-6">
                            <XCircle size={40} />
                        </div>
                        <h1 className="text-2xl font-black text-slate-900 mb-4">
                            Connection Failed
                        </h1>
                        <p className="text-sm text-slate-600 mb-6">
                            {searchParams.get('error_description') || 'Unable to connect to Office 365'}
                        </p>
                        <p className="text-xs text-slate-400">
                            This window will close automatically...
                        </p>
                    </>
                ) : success ? (
                    <>
                        <div className="w-20 h-20 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto mb-6 animate-pulse">
                            <CheckCircle size={40} />
                        </div>
                        <h1 className="text-2xl font-black text-slate-900 mb-4">
                            Successfully Connected!
                        </h1>
                        <p className="text-sm text-slate-600 mb-6">
                            Your Office 365 account has been linked.
                        </p>
                        <p className="text-xs text-slate-400">
                            This window will close automatically...
                        </p>
                    </>
                ) : (
                    <>
                        <div className="w-20 h-20 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto mb-6">
                            <Loader2 size={40} className="animate-spin" />
                        </div>
                        <h1 className="text-2xl font-black text-slate-900 mb-4">
                            Processing...
                        </h1>
                        <p className="text-sm text-slate-600">
                            Completing Office 365 connection
                        </p>
                    </>
                )}
            </div>
        </div>
    );
};

export default O365CallbackPage;
