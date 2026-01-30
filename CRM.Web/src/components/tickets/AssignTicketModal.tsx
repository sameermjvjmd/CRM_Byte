import React, { useState, useEffect } from 'react';
import { X, Save, User, UserCheck } from 'lucide-react';
import { usersApi } from '../../api/usersApi';
import api from '../../api/api';
import toast from 'react-hot-toast';

interface UserDto {
    id: number;
    fullName: string;
    email: string;
    role: string;
    isActive: boolean;
}

interface AssignTicketModalProps {
    ticketId: number;
    currentAssigneeId?: number | null;
    onClose: () => void;
    onSuccess: () => void;
}

const AssignTicketModal: React.FC<AssignTicketModalProps> = ({ ticketId, currentAssigneeId, onClose, onSuccess }) => {
    const [users, setUsers] = useState<UserDto[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedUserId, setSelectedUserId] = useState<number | null>(currentAssigneeId || null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const data = await usersApi.getUsers();
            setUsers(data);
        } catch (error) {
            console.error('Error fetching users:', error);
            toast.error('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const handleAssign = async () => {
        try {
            setSubmitting(true);

            // We need to fetch the current ticket to update it properly (PUT replaces all fields usually)
            // Or ideally, backend supports PATCH or a specific assign endpoint.
            // Based on TicketsController.cs, we have PutTicket which takes a full Ticket object.
            // This is risky if we don't have the full object.
            // Let's first fetch the ticket to get its current state.

            const ticketResponse = await api.get(`/tickets/${ticketId}`);
            const ticket = ticketResponse.data;

            const updatePayload = {
                ...ticket,
                assignedToUserId: selectedUserId,
                // Ensure we send IDs instead of objects for navigation properties if the backend expects that
                // The PUT method in controller expects 'Ticket' object.
                // ticket.Contact might be null or populated, but EF might need ContactId.
                // Let's rely on the spread, but explicitly set assignedToUserId.
            };

            await api.put(`/tickets/${ticketId}`, updatePayload);

            toast.success('Ticket reassigned successfully');
            onSuccess();
        } catch (error) {
            console.error('Error assigning ticket:', error);
            toast.error('Failed to assign ticket');
        } finally {
            setSubmitting(false);
        }
    };

    const filteredUsers = users.filter(u => u.isActive);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="flex justify-between items-center p-6 border-b border-slate-100">
                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                        <UserCheck className="text-indigo-600" size={24} />
                        Assign Ticket
                    </h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <div className="p-6">
                    {loading ? (
                        <div className="text-center py-8 text-slate-500">Loading users...</div>
                    ) : (
                        <div className="space-y-4">
                            <p className="text-sm text-slate-600 mb-2">Select a user to assign this ticket to:</p>
                            <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2">
                                <div
                                    onClick={() => setSelectedUserId(null)}
                                    className={`p-3 rounded-lg border cursor-pointer hover:bg-slate-50 transition-colors flex items-center gap-3 ${selectedUserId === null ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600' : 'border-slate-200'
                                        }`}
                                >
                                    <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-500">
                                        <User size={16} />
                                    </div>
                                    <span className="font-medium text-slate-700">Unassigned</span>
                                    {selectedUserId === null && <UserCheck size={16} className="ml-auto text-indigo-600" />}
                                </div>

                                {filteredUsers.map(user => (
                                    <div
                                        key={user.id}
                                        onClick={() => setSelectedUserId(user.id)}
                                        className={`p-3 rounded-lg border cursor-pointer hover:bg-slate-50 transition-colors flex items-center gap-3 ${selectedUserId === user.id ? 'border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600' : 'border-slate-200'
                                            }`}
                                    >
                                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs">
                                            {user.fullName.charAt(0)}
                                        </div>
                                        <div>
                                            <div className="font-medium text-slate-900">{user.fullName}</div>
                                            <div className="text-xs text-slate-500">{user.role}</div>
                                        </div>
                                        {selectedUserId === user.id && <UserCheck size={16} className="ml-auto text-indigo-600" />}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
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
                        onClick={handleAssign}
                        disabled={submitting || loading}
                        className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors shadow-lg shadow-indigo-200 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {submitting ? 'Assigning...' : (
                            <>
                                <Save size={18} />
                                Confirm Assignment
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AssignTicketModal;
