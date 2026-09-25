import React, { useState } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';
import api from '../../api/api';
import toast from 'react-hot-toast';
import { Search } from 'lucide-react';

interface Contact {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    company?: any;
}

interface CreateTicketModalProps {
    onClose: () => void;
    onSuccess: () => void;
}

const CreateTicketModal: React.FC<CreateTicketModalProps> = ({ onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        subject: '',
        description: '',
        priority: 'Medium',
        status: 'Open',
        contactId: '', // Optional
    });
    const [submitting, setSubmitting] = useState(false);

    // Contact Search State
    const [searchTerm, setSearchTerm] = useState('');
    const [searching, setSearching] = useState(false);
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [showResults, setShowResults] = useState(false);
    const [selectedContact, setSelectedContact] = useState<Contact | null>(null);

    // Debounce search
    React.useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (searchTerm.length >= 2) {
                searchContacts();
            } else {
                setContacts([]);
                setShowResults(false);
            }
        }, 500);
        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    const searchContacts = async () => {
        try {
            setSearching(true);
            // Search by name or email
            const response = await api.get(`/contacts?search=${encodeURIComponent(searchTerm)}`);
            setContacts(response.data);
            setShowResults(true);
        } catch (error) {
            console.error('Error searching contacts:', error);
        } finally {
            setSearching(false);
        }
    };

    const handleSelectContact = (contact: Contact) => {
        setSelectedContact(contact);
        setFormData({ ...formData, contactId: contact.id.toString() });
        setSearchTerm(`${contact.firstName} ${contact.lastName}`);
        setShowResults(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setSubmitting(true);
            const payload = {
                ...formData,
                contactId: formData.contactId ? parseInt(formData.contactId) : null
            };
            await api.post('/tickets', payload);
            toast.success('Ticket created successfully');
            onSuccess();
        } catch (error) {
            console.error('Error creating ticket:', error);
            toast.error('Failed to create ticket');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="flex justify-between items-center p-6 border-b border-slate-100">
                    <h2 className="text-xl font-bold text-slate-800">Create New Ticket</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Subject</label>
                        <input
                            type="text"
                            required
                            value={formData.subject}
                            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                            className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
                            placeholder="e.g., Cannot access dashboard"
                        />
                    </div>

                    <div className="relative">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Contact (Optional)</label>
                        <div className="relative">
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    if (selectedContact && e.target.value !== `${selectedContact.firstName} ${selectedContact.lastName}`) {
                                        setSelectedContact(null);
                                        setFormData({ ...formData, contactId: '' });
                                    }
                                }}
                                onFocus={() => searchTerm.length >= 2 && setShowResults(true)}
                                className="w-full px-4 py-2 pl-10 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none"
                                placeholder="Search by name or email..."
                            />
                            <Search size={18} className="absolute left-3 top-2.5 text-slate-400" />
                            {searching && (
                                <div className="absolute right-3 top-2.5">
                                    <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                                </div>
                            )}
                        </div>

                        {/* Search Results Dropdown */}
                        {showResults && contacts.length > 0 && (
                            <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                                {contacts.map(contact => (
                                    <div
                                        key={contact.id}
                                        onClick={() => handleSelectContact(contact)}
                                        className="p-3 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-0 flex justify-between items-center"
                                    >
                                        <div>
                                            <div className="font-medium text-slate-800">{contact.firstName} {contact.lastName}</div>
                                            <div className="text-xs text-slate-500">{contact.email}</div>
                                        </div>
                                        {typeof contact.company === 'string' && contact.company && (
                                            <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">{contact.company}</span>
                                        )}
                                        {typeof contact.company === 'object' && contact.company?.name && (
                                            <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">{contact.company.name}</span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                        {showResults && searchTerm.length >= 2 && contacts.length === 0 && !searching && (
                            <div className="absolute z-10 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-xl p-3 text-center text-slate-500 text-sm">
                                No contacts found
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                        <textarea
                            required
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none min-h-[100px]"
                            placeholder="Describe the issue in detail..."
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Priority</label>
                            <select
                                value={formData.priority}
                                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none bg-white"
                            >
                                <option value="Low">Low</option>
                                <option value="Medium">Medium</option>
                                <option value="High">High</option>
                                <option value="Urgent">Urgent</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                            <select
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all outline-none bg-white"
                            >
                                <option value="Open">Open</option>
                                <option value="Pending">Pending</option>
                                <option value="Resolved">Resolved</option>
                                <option value="Closed">Closed</option>
                            </select>
                        </div>
                    </div>
                </form>

                <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-200 rounded-lg transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg transition-colors shadow-lg shadow-indigo-200 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {submitting ? 'Creating...' : (
                            <>
                                <Save size={18} />
                                Create Ticket
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateTicketModal;
