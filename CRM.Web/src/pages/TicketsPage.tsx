import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Plus, Search, Filter, LifeBuoy, MoreHorizontal,
    CheckCircle, Clock, AlertCircle, XCircle, BarChart2
} from 'lucide-react';
import api from '../api/api';
import CreateTicketModal from '../components/tickets/CreateTicketModal';

interface Ticket {
    id: number;
    subject: string;
    status: string;
    priority: string;
    contactName: string;
    assignedToName: string;
    createdAt: string;
    updatedAt: string;
}

const TicketsPage = () => {
    const navigate = useNavigate();
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [priorityFilter, setPriorityFilter] = useState('');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    useEffect(() => {
        fetchTickets();
    }, [statusFilter, priorityFilter]);

    const fetchTickets = async () => {
        try {
            setLoading(true);
            let url = '/tickets?';
            if (statusFilter) url += `status=${statusFilter}&`;
            if (priorityFilter) url += `priority=${priorityFilter}&`;

            const response = await api.get(url);
            setTickets(response.data);
        } catch (error) {
            console.error('Error fetching tickets:', error);
        } finally {
            setLoading(false);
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

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'Low': return 'text-gray-600 bg-gray-50';
            case 'Medium': return 'text-blue-600 bg-blue-50';
            case 'High': return 'text-orange-600 bg-orange-50';
            case 'Urgent': return 'text-red-600 bg-red-50';
            default: return 'text-gray-600 bg-gray-50';
        }
    };

    const filteredTickets = tickets.filter(ticket =>
        ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (ticket.contactName && ticket.contactName.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="p-8 max-w-[1600px] mx-auto">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                        <LifeBuoy className="text-[#6366F1]" size={32} />
                        Support Tickets
                    </h1>
                    <p className="text-slate-500 mt-1">Manage customer support requests and issues</p>
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={() => navigate('/tickets/analytics')}
                        className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-5 py-2.5 rounded-lg flex items-center gap-2 font-medium transition-all"
                    >
                        <BarChart2 size={20} className="text-indigo-500" />
                        View Analytics
                    </button>
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="bg-[#6366F1] hover:bg-[#4F46E5] text-white px-5 py-2.5 rounded-lg flex items-center gap-2 font-medium transition-all shadow-lg shadow-indigo-200"
                    >
                        <Plus size={20} />
                        New Ticket
                    </button>
                </div>
            </div>

            {/* Stats Cards (Placeholder for now) */}
            <div className="grid grid-cols-4 gap-6 mb-8">
                {/* We can add stats here later */}
            </div>

            {/* Controls */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-wrap gap-4 items-center justify-between">
                <div className="flex items-center gap-4 flex-1">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Search tickets by subject or contact..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 focus:border-[#6366F1]"
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20"
                        >
                            <option value="">All Statuses</option>
                            <option value="Open">Open</option>
                            <option value="Pending">Pending</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Closed">Closed</option>
                        </select>
                        <select
                            value={priorityFilter}
                            onChange={(e) => setPriorityFilter(e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20"
                        >
                            <option value="">All Priorities</option>
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                            <option value="Urgent">Urgent</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="text-left py-4 px-6 text-xs font-bold uppercase tracking-wider text-slate-500">Ticket</th>
                            <th className="text-left py-4 px-6 text-xs font-bold uppercase tracking-wider text-slate-500">Contact</th>
                            <th className="text-left py-4 px-6 text-xs font-bold uppercase tracking-wider text-slate-500">Status</th>
                            <th className="text-left py-4 px-6 text-xs font-bold uppercase tracking-wider text-slate-500">Priority</th>
                            <th className="text-left py-4 px-6 text-xs font-bold uppercase tracking-wider text-slate-500">Assigned To</th>
                            <th className="text-left py-4 px-6 text-xs font-bold uppercase tracking-wider text-slate-500">Created</th>
                            <th className="text-right py-4 px-6 text-xs font-bold uppercase tracking-wider text-slate-500">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {loading ? (
                            <tr>
                                <td colSpan={7} className="text-center py-12 text-slate-400">Loading tickets...</td>
                            </tr>
                        ) : filteredTickets.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="text-center py-12 text-slate-400">No tickets found</td>
                            </tr>
                        ) : (
                            filteredTickets.map((ticket) => (
                                <tr
                                    key={ticket.id}
                                    className="hover:bg-slate-50 transition-colors cursor-pointer"
                                    onClick={() => navigate(`/tickets/${ticket.id}`)}
                                >
                                    <td className="py-4 px-6">
                                        <div className="font-medium text-slate-900">{ticket.subject}</div>
                                        <div className="text-xs text-slate-500">#{ticket.id}</div>
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="text-slate-900">{ticket.contactName || '-'}</div>
                                    </td>
                                    <td className="py-4 px-6">
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}>
                                            {ticket.status}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6">
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1 w-fit ${getPriorityColor(ticket.priority)}`}>
                                            {ticket.priority === 'Urgent' && <AlertCircle size={12} />}
                                            {ticket.priority}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6">
                                        {ticket.assignedToName ? (
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-xs text-slate-600 font-medium">
                                                    {ticket.assignedToName.charAt(0)}
                                                </div>
                                                <span className="text-sm text-slate-600">{ticket.assignedToName}</span>
                                            </div>
                                        ) : (
                                            <span className="text-slate-400 italic">Unassigned</span>
                                        )}
                                    </td>
                                    <td className="py-4 px-6 text-sm text-slate-500">
                                        {new Date(ticket.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="py-4 px-6 text-right">
                                        <button className="text-slate-400 hover:text-slate-600">
                                            <MoreHorizontal size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {isCreateModalOpen && (
                <CreateTicketModal
                    onClose={() => setIsCreateModalOpen(false)}
                    onSuccess={() => {
                        setIsCreateModalOpen(false);
                        fetchTickets();
                    }}
                />
            )}
        </div>
    );
};

export default TicketsPage;
