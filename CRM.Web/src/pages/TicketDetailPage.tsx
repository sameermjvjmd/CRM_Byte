import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ArrowLeft, User, Clock, Tag, MessageSquare, Send,
    AlertCircle, CheckCircle, MoreHorizontal, Lock
} from 'lucide-react';
import api from '../api/api';
import toast from 'react-hot-toast';
import AssignTicketModal from '../components/tickets/AssignTicketModal';
import ChangeStatusModal from '../components/tickets/ChangeStatusModal';
import { useConfirm } from '../hooks/useConfirm';

interface TicketComment {
    id: number;
    body: string;
    createdAt: string;
    isInternalNote: boolean;
    userId?: number;
    userFullName?: string;
}

interface TicketDetail {
    id: number;
    subject: string;
    description: string;
    status: string;
    priority: string;
    contactId?: number;
    contactName?: string;
    assignedToUserId?: number;
    assignedToName?: string;
    createdAt: string;
    updatedAt?: string;
    comments: TicketComment[];
}

const TicketDetailPage = () => {
    const { confirm, ConfirmComponent, close, showLoading } = useConfirm();
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [ticket, setTicket] = useState<TicketDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [newComment, setNewComment] = useState('');
    const [isInternal, setIsInternal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);

    useEffect(() => {
        if (id) fetchTicket();
    }, [id]);

    const fetchTicket = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/tickets/${id}`);
            setTicket(response.data);
        } catch (error) {
            console.error('Error fetching ticket:', error);
            toast.error('Failed to load ticket details');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteTicket = async () => {
        if (!ticket) return;

        const confirmed = await confirm({
            title: 'Delete Ticket',
            message: 'Are you sure you want to delete this ticket? This action cannot be undone.',
            confirmText: 'Delete Ticket',
            type: 'delete'
        });

        if (confirmed) {
            try {
                showLoading();
                await api.delete(`/tickets/${id}`);
                toast.success('Ticket deleted successfully');
                navigate('/tickets');
            } catch (error) {
                console.error('Error deleting ticket:', error);
                toast.error('Failed to delete ticket');
            } finally {
                close();
            }
        }
    };

    const handleCommentSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim() || !ticket) return;

        try {
            setSubmitting(true);
            await api.post(`/tickets/${ticket.id}/comments`, {
                body: newComment,
                isInternalNote: isInternal
            });
            setNewComment('');
            fetchTicket(); // Refresh to show new comment
            toast.success('Reply sent successfully');
        } catch (error) {
            console.error('Error posting comment:', error);
            toast.error('Failed to post comment');
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Open': return 'bg-blue-100 text-blue-800';
            case 'Pending': return 'bg-yellow-100 text-yellow-800';
            case 'Resolved': return 'bg-green-100 text-green-800';
            case 'Closed': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    if (loading) return <div className="p-8 text-center text-slate-500">Loading ticket details...</div>;
    if (!ticket) return <div className="p-8 text-center text-red-500">Ticket not found</div>;

    return (
        <div className="p-8 max-w-[1200px] mx-auto">
            <button
                onClick={() => navigate('/tickets')}
                className="flex items-center text-slate-500 hover:text-slate-800 mb-6 transition-colors"
            >
                <ArrowLeft size={18} className="mr-2" />
                Back to Tickets
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content: Description & Comments */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Header Card */}
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                        <div className="flex justify-between items-start mb-4">
                            <h1 className="text-2xl font-bold text-slate-900 leading-tight">
                                {ticket.subject}
                                <span className="ml-3 text-lg font-normal text-slate-400">#{ticket.id}</span>
                            </h1>
                            <button className="text-slate-400 hover:text-slate-600">
                                <MoreHorizontal size={20} />
                            </button>
                        </div>
                        <div className="flex flex-wrap gap-3 mb-6">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}>
                                {ticket.status}
                            </span>
                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600 flex items-center gap-1">
                                <Tag size={12} /> {ticket.priority} Priority
                            </span>
                        </div>
                        <div className="prose prose-slate max-w-none">
                            <p className="text-slate-700 whitespace-pre-wrap">{ticket.description}</p>
                        </div>
                    </div>

                    {/* Discussion Thread */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                            <MessageSquare size={18} />
                            Discussion
                        </h3>

                        {ticket.comments.map((comment) => (
                            <div key={comment.id} className={`p-4 rounded-xl border ${comment.isInternalNote ? 'bg-amber-50 border-amber-200' : 'bg-white border-slate-200 shadow-sm'}`}>
                                <div className="flex justify-between items-center mb-2">
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-xs text-slate-600 font-bold">
                                            {comment.userFullName ? comment.userFullName.charAt(0) : '?'}
                                        </div>
                                        <span className="font-semibold text-sm text-slate-800">{comment.userFullName || 'Unknown User'}</span>
                                        {comment.isInternalNote && (
                                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-100 text-amber-700 flex items-center gap-1">
                                                <Lock size={10} /> Internal Note
                                            </span>
                                        )}
                                    </div>
                                    <span className="text-xs text-slate-400">
                                        {new Date(comment.createdAt).toLocaleString()}
                                    </span>
                                </div>
                                <p className="text-slate-700 text-sm whitespace-pre-wrap">{comment.body}</p>
                            </div>
                        ))}
                    </div>

                    {/* Reply Box */}
                    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                        <form onSubmit={handleCommentSubmit}>
                            <textarea
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder={isInternal ? "Add an internal note..." : "Type your reply..."}
                                className={`w-full p-3 rounded-lg border focus:outline-none focus:ring-2 min-h-[100px] mb-3 transition-colors ${isInternal
                                    ? 'border-amber-200 focus:ring-amber-200 bg-amber-50/50'
                                    : 'border-slate-200 focus:ring-indigo-100'
                                    }`}
                            />
                            <div className="flex justify-between items-center">
                                <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-600 select-none">
                                    <input
                                        type="checkbox"
                                        checked={isInternal}
                                        onChange={(e) => setIsInternal(e.target.checked)}
                                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <Lock size={14} className={isInternal ? 'text-amber-500' : 'text-slate-400'} />
                                    Internal Note
                                </label>
                                <button
                                    type="submit"
                                    disabled={submitting || !newComment.trim()}
                                    className={`px-4 py-2 rounded-lg text-white font-medium flex items-center gap-2 transition-colors ${isInternal
                                        ? 'bg-amber-500 hover:bg-amber-600'
                                        : 'bg-indigo-600 hover:bg-indigo-700'
                                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                                >
                                    <Send size={16} />
                                    {isInternal ? 'Add Note' : 'Send Reply'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Sidebar Details */}
                <div className="space-y-6">
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">Ticket Details</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="text-xs text-slate-400 block mb-1">Contact</label>
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
                                        {ticket.contactName ? ticket.contactName.charAt(0) : '?'}
                                    </div>
                                    <div>
                                        <div className="font-medium text-slate-900">{ticket.contactName || 'No Contact'}</div>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="text-xs text-slate-400 block mb-1">Assigned To</label>
                                <div className="flex items-center gap-2">
                                    <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold">
                                        {ticket.assignedToName ? ticket.assignedToName.charAt(0) : '?'}
                                    </div>
                                    <div className="text-sm font-medium text-slate-900">{ticket.assignedToName || 'Unassigned'}</div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 pt-2">
                                <div>
                                    <label className="text-xs text-slate-400 block mb-1">Created</label>
                                    <div className="text-sm text-slate-700">{new Date(ticket.createdAt).toLocaleDateString()}</div>
                                </div>
                                <div>
                                    <label className="text-xs text-slate-400 block mb-1">Last Update</label>
                                    <div className="text-sm text-slate-700">{ticket.updatedAt ? new Date(ticket.updatedAt).toLocaleDateString() : '-'}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Actions Card */}
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">Actions</h3>
                        <button
                            onClick={() => setIsStatusModalOpen(true)}
                            className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded transition-colors mb-1"
                        >
                            Change Status
                        </button>
                        <button
                            onClick={() => setIsAssignModalOpen(true)}
                            className="w-full text-left px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 rounded transition-colors mb-1"
                        >
                            Reassign Ticket
                        </button>
                        <button
                            onClick={handleDeleteTicket}
                            className="w-full text-left px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded transition-colors"
                        >
                            Delete Ticket
                        </button>
                    </div>
                </div>
            </div>

            {isAssignModalOpen && ticket && (
                <AssignTicketModal
                    ticketId={ticket.id}
                    currentAssigneeId={ticket.assignedToUserId}
                    onClose={() => setIsAssignModalOpen(false)}
                    onSuccess={() => {
                        setIsAssignModalOpen(false);
                        fetchTicket();
                    }}
                />
            )}

            {isStatusModalOpen && ticket && (
                <ChangeStatusModal
                    ticketId={ticket.id}
                    currentStatus={ticket.status}
                    onClose={() => setIsStatusModalOpen(false)}
                    onSuccess={() => {
                        setIsStatusModalOpen(false);
                        fetchTicket();
                    }}
                />
            )}
            {ConfirmComponent}
        </div>
    );
};

export default TicketDetailPage;
