import React, { useState } from 'react';
import { X, Save, CheckCircle } from 'lucide-react';
import api from '../../api/api';
import toast from 'react-hot-toast';

interface ChangeStatusModalProps {
    ticketId: number;
    currentStatus: string;
    onClose: () => void;
    onSuccess: () => void;
}

const ChangeStatusModal: React.FC<ChangeStatusModalProps> = ({ ticketId, currentStatus, onClose, onSuccess }) => {
    const [status, setStatus] = useState(currentStatus);
    const [submitting, setSubmitting] = useState(false);

    const handleUpdate = async () => {
        try {
            setSubmitting(true);

            // Fetch full ticket first since PUT expects the full object
            const ticketResponse = await api.get(`/tickets/${ticketId}`);
            const ticket = ticketResponse.data;

            const updatePayload = {
                ...ticket,
                status: status
            };

            await api.put(`/tickets/${ticketId}`, updatePayload);
            toast.success(`Status updated to ${status}`);
            onSuccess();
        } catch (error) {
            console.error('Error updating status:', error);
            toast.error('Failed to update status');
        } finally {
            setSubmitting(false);
        }
    };

    const statuses = ['Open', 'Pending', 'Resolved', 'Closed'];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="flex justify-between items-center p-6 border-b border-slate-100">
                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        <CheckCircle className="text-indigo-600" size={24} />
                        Update Status
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6">
                    <p className="text-sm text-slate-600 mb-4">Select the new status for this ticket:</p>
                    <div className="space-y-2">
                        {statuses.map(s => (
                            <div
                                key={s}
                                onClick={() => setStatus(s)}
                                className={`p-4 rounded-lg border cursor-pointer hover:bg-slate-50 transition-colors flex items-center justify-between ${status === s ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600' : 'border-slate-200'
                                    }`}
                            >
                                <span className={`font-medium ${status === s ? 'text-indigo-900' : 'text-slate-700'}`}>{s}</span>
                                {status === s && <CheckCircle size={18} className="text-indigo-600" />}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-200 rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleUpdate}
                        disabled={submitting}
                        className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors shadow-lg shadow-indigo-200 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {submitting ? 'Updating...' : (
                            <>
                                <Save size={18} />
                                Confirm Status
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChangeStatusModal;
