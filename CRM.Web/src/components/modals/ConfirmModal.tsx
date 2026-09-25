import React from 'react';
import { X, AlertCircle, HelpCircle, CheckCircle2, AlertTriangle, AlertOctagon } from 'lucide-react';

export type ConfirmType = 'danger' | 'warning' | 'info' | 'success' | 'delete';

interface ConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    type?: ConfirmType;
    isLoading?: boolean;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    type = 'info',
    isLoading = false
}) => {
    if (!isOpen) return null;

    const getIcon = () => {
        switch (type) {
            case 'danger':
            case 'delete':
                return <AlertOctagon className="h-6 w-6 text-red-600" />;
            case 'warning':
                return <AlertTriangle className="h-6 w-6 text-amber-600" />;
            case 'success':
                return <CheckCircle2 className="h-6 w-6 text-green-600" />;
            default:
                return <HelpCircle className="h-6 w-6 text-indigo-600" />;
        }
    };

    const getColors = () => {
        switch (type) {
            case 'danger':
            case 'delete':
                return {
                    bg: 'bg-red-50',
                    button: 'bg-red-600 hover:bg-red-700 focus:ring-red-500',
                    iconBg: 'bg-red-100'
                };
            case 'warning':
                return {
                    bg: 'bg-amber-50',
                    button: 'bg-amber-600 hover:bg-amber-700 focus:ring-amber-500',
                    iconBg: 'bg-amber-100'
                };
            case 'success':
                return {
                    bg: 'bg-green-50',
                    button: 'bg-green-600 hover:bg-green-700 focus:ring-green-500',
                    iconBg: 'bg-green-100'
                };
            default:
                return {
                    bg: 'bg-indigo-50',
                    button: 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500',
                    iconBg: 'bg-indigo-100'
                };
        }
    };

    const colors = getColors();

    return (
        <div className="fixed inset-0 z-[150] overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
            <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                <div
                    className="fixed inset-0 bg-slate-900/10 transition-opacity"
                    aria-hidden="true"
                    onClick={!isLoading ? onClose : undefined}
                ></div>

                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

                <div className="relative z-10 inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full border border-slate-200 animate-in zoom-in-95 duration-200">
                    <div className="bg-white px-4 pt-6 pb-4 sm:p-8 sm:pb-6">
                        <div className="sm:flex sm:items-start">
                            <div className={`mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-2xl ${colors.iconBg} sm:mx-0 sm:h-12 sm:w-12 transition-all duration-500 hover:rotate-12`}>
                                {getIcon()}
                            </div>
                            <div className="mt-4 text-center sm:mt-0 sm:ml-6 sm:text-left">
                                <h3 className="text-xl leading-6 font-black text-slate-900 uppercase tracking-tighter" id="modal-title">
                                    {title}
                                </h3>
                                <div className="mt-3">
                                    <p className="text-base text-slate-500 font-medium leading-relaxed">
                                        {message}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="bg-slate-50/50 px-6 py-5 sm:px-8 sm:flex sm:flex-row-reverse gap-3 border-t border-slate-100">
                        <button
                            type="button"
                            disabled={isLoading}
                            className={`w-full inline-flex justify-center rounded-2xl border border-transparent shadow-md px-6 py-3.5 text-sm font-black text-white ${colors.button} focus:outline-none focus:ring-2 focus:ring-offset-2 sm:ml-3 sm:w-auto transition-all duration-300 hover:shadow-xl active:scale-95 disabled:opacity-50 uppercase tracking-[0.2em]`}
                            onClick={onConfirm}
                        >
                            {isLoading ? (
                                <div className="flex items-center">
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Processing...
                                </div>
                            ) : confirmText}
                        </button>
                        <button
                            type="button"
                            disabled={isLoading}
                            className="mt-3 w-full inline-flex justify-center rounded-2xl border border-slate-200 shadow-sm px-6 py-3.5 bg-white text-sm font-black text-slate-600 hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto transition-all duration-300 active:scale-95 disabled:opacity-50 uppercase tracking-[0.2em]"
                            onClick={onClose}
                        >
                            {cancelText}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConfirmModal;
