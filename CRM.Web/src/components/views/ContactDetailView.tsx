import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/api';
import type { Contact } from '../../types/contact';
import type { Activity } from '../../types/activity';
import type { Opportunity } from '../../types/opportunity';
import type { HistoryItem } from '../../types/history';
import { ArrowLeft, Mail, Phone, Building2, Settings, History, Calendar, Briefcase, Plus, Users, MapPin, StickyNote, FileText, Globe, MoreVertical, User, Sliders, ChevronLeft, ChevronRight, Link as LinkIcon, Bell, Camera, UserCircle, X, ChevronDown, Printer, Copy, Trash2, Download } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import CreateModal from '../CreateModal';
import DocumentsTab from '../DocumentsTab';
import QuickActionsMenu from '../QuickActionsMenu';
import LatestActivitiesWidget from '../LatestActivitiesWidget';
import GroupsTab from '../tabs/GroupsTab';
import CompaniesTab from '../tabs/CompaniesTab';
import PersonalInfoTab from '../tabs/PersonalInfoTab';
import WebInfoTab from '../tabs/WebInfoTab';
import UserFieldsTab from '../tabs/UserFieldsTab';
import ContactEmailsTab from '../tabs/ContactEmailsTab';
import ContactAddressesTab from '../tabs/ContactAddressesTab';
import EmailComposer from '../email/EmailComposer';
import EmailHistoryTab from '../email/EmailHistoryTab';
import EmailComposerModal from '../email/EmailComposerModal';
import DocumentEditor from '../documents/DocumentEditor';
import Pagination from '../Pagination';
import { toast } from 'react-hot-toast';
import { useConfirm } from '../../hooks/useConfirm';
import { customFieldsApi } from '../../api/customFieldsApi';
import { CustomFieldRenderer } from '../common/CustomFieldRenderer';
import type { CustomFieldDefinition, CustomFieldValue } from '../common/CustomFieldRenderer';
import SecondaryContactsTab from '../tabs/SecondaryContactsTab';
import type { SecondaryContact } from '../tabs/SecondaryContactsTab';
import { ImageCropperModal } from '../common/ImageCropperModal';
import RelationshipsTab from '../tabs/RelationshipsTab';
import type { ContactRelationship } from '../tabs/RelationshipsTab';
import ContactRemindersTab from '../tabs/ContactRemindersTab';
import type { ContactReminder } from '../tabs/ContactRemindersTab';
import { exportToPdf, exportToExcel, exportToCsv } from '../../utils/exportUtils';

interface ContactDetailViewProps {
    contactId: number;
    navigation?: {
        onPrevious?: () => void;
        onNext?: () => void;
        currentIndex?: number;
        totalCount?: number;
        hasPrevious?: boolean;
        hasNext?: boolean;
    };
}

const ContactDetailView = ({ contactId, navigation }: ContactDetailViewProps) => {
    const { confirm, ConfirmComponent, close, showLoading } = useConfirm();
    const navigate = useNavigate();
    const [contact, setContact] = useState<Contact | null>(null);
    const [activities, setActivities] = useState<Activity[]>([]);
    const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'Activities' | 'Opportunities' | 'History' | 'Groups' | 'Notes' | 'Documents' | 'Companies' | 'Personal' | 'WebInfo' | 'CustomFields' | 'Emails' | 'EmailAddresses' | 'Addresses' | 'SecondaryContacts' | 'Relationships' | 'Reminders'>('History');
    const [editingNotes, setEditingNotes] = useState(false);
    const [noteText, setNoteText] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    // New tab data states
    const [groups, setGroups] = useState<any[]>([]);
    const [companies, setCompanies] = useState<any[]>([]);
    const [personalInfo, setPersonalInfo] = useState<any>({});
    const [webInfo, setWebInfo] = useState<any>({ customLinks: [] });
    const [secondaryContacts, setSecondaryContacts] = useState<SecondaryContact[]>([]);
    const [relationships, setRelationships] = useState<ContactRelationship[]>([]);
    const [reminders, setReminders] = useState<ContactReminder[]>([]);

    const [modalType, setModalType] = useState<'Activity' | 'Note' | 'Contact' | 'Company' | 'Opportunity' | 'Group'>('Activity');
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editFormData, setEditFormData] = useState<any>({});
    const [editCfValues, setEditCfValues] = useState<CustomFieldValue[]>([]);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [selectedNote, setSelectedNote] = useState<any>(null);
    const [isEditNoteModalOpen, setIsEditNoteModalOpen] = useState(false);
    const [activityTypeFilter, setActivityTypeFilter] = useState<string | null>(null);
    const [isEmailComposerOpen, setIsEmailComposerOpen] = useState(false);
    const [isNewEmailComposerOpen, setIsNewEmailComposerOpen] = useState(false);
    const [isDocEditorOpen, setIsDocEditorOpen] = useState(false);
    const [selectedDocument, setSelectedDocument] = useState<any>(null);
    const [relatedContacts, setRelatedContacts] = useState<Contact[]>([]);
    const [cfDefinitions, setCfDefinitions] = useState<CustomFieldDefinition[]>([]);
    const [cfValues, setCfValues] = useState<CustomFieldValue[]>([]);
    const [isCropperOpen, setIsCropperOpen] = useState(false);
    const [tempImageSrc, setTempImageSrc] = useState<string | null>(null);
    const [isActionsMenuOpen, setIsActionsMenuOpen] = useState(false);
    const [isHistoryFilterOpen, setIsHistoryFilterOpen] = useState(false);

    // Pagination state
    const [historyPage, setHistoryPage] = useState(1);
    const [historyPerPage, setHistoryPerPage] = useState(10);
    const [activitiesPage, setActivitiesPage] = useState(1);
    const [activitiesPerPage, setActivitiesPerPage] = useState(10);

    const inputStyle = "w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 hover:border-slate-400";
    const labelStyle = "text-xs font-bold uppercase text-slate-500 tracking-wider mb-1.5 block";
    const selectStyle = "w-full px-4 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all cursor-pointer hover:border-slate-400 appearance-none";

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch core data
                const [contactRes, activitiesRes, oppsRes, historyRes] = await Promise.all([
                    api.get(`/contacts/${contactId}`),
                    api.get(`/activities/contact/${contactId}`),
                    api.get(`/opportunities/contact/${contactId}`),
                    api.get(`/history/contact/${contactId}`)
                ]);
                setContact(contactRes.data);
                setActivities(activitiesRes.data);
                setOpportunities(oppsRes.data);
                setHistory(historyRes.data);
                setNoteText(contactRes.data.notes || '');
                setEditFormData(contactRes.data);

                // Fetch extended data (Week 7-8 features)
                // We wrap these in try-catch blocks individually or together so one failure doesn't break the page
                try {
                    const [groupsRes, personalRes, webRes, relatedRes] = await Promise.all([
                        api.get(`/groups/contact/${contactId}`).catch(() => ({ data: [] })),
                        api.get(`/contacts/${contactId}/personalinfo`).catch(() => ({ data: {} })),
                        api.get(`/contacts/${contactId}/webinfo`).catch(() => ({ data: { customLinks: [] } })),
                        api.get(`/contacts/${contactId}/related`).catch(() => ({ data: [] }))
                    ]);

                    setGroups(groupsRes.data || []);
                    setPersonalInfo(personalRes.data || {});
                    setWebInfo(webRes.data || { customLinks: [] });
                    setRelatedContacts(relatedRes.data || []);

                    const [secConRes, relRes, remRes] = await Promise.all([
                        api.get(`/SecondaryContacts/Contact/${contactId}`).catch(() => ({ data: [] })),
                        api.get(`/ContactRelationships/Contact/${contactId}`).catch(() => ({ data: [] })),
                        api.get(`/ContactReminders/Contact/${contactId}`).catch(() => ({ data: [] }))
                    ]);
                    setSecondaryContacts(secConRes.data || []);
                    setRelationships(relRes.data || []);
                    setReminders(remRes.data || []);

                    // Fetch and merge custom fields
                    const [defs, vals] = await Promise.all([
                        customFieldsApi.getAll('Contact'),
                        customFieldsApi.getEntityValues('Contact', contactId)
                    ]);
                    setCfDefinitions(defs);
                    const merged = vals.map((v: any) => {
                        const d = defs.find(def => def.id === v.customFieldId || def.fieldName === v.fieldName);
                        return { ...v, fieldName: d?.fieldName || '', displayName: d?.displayName, fieldType: d?.fieldType };
                    });
                    setCfValues(merged);

                } catch (extError) {
                    console.error('Error fetching extended data:', extError);
                }

            } catch (error) {
                console.error('Error fetching contact details:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [contactId]);

    const handleSaveNotes = async () => {
        if (!contact) return;
        try {
            const updated = { ...contact, notes: noteText };
            await api.put(`/contacts/${contactId}`, updated);
            setContact(updated);
            setEditingNotes(false);
        } catch (error) {
            console.error('Error saving notes:', error);
        }
    };

    const handleEditContact = () => {
        setEditFormData({ ...contact });
        setEditCfValues([...cfValues]);
        setIsEditModalOpen(true);
    };

    // Secondary Contact Handlers
    const handleAddSecondaryContact = async (data: Omit<SecondaryContact, 'id'>) => {
        const res = await api.post('/SecondaryContacts', { ...data, primaryContactId: contactId, tenantId: (contact as any)?.tenantId || 1 });
        setSecondaryContacts([...secondaryContacts, res.data]);
    };

    const handleEditSecondaryContact = async (id: number, data: Omit<SecondaryContact, 'id'>) => {
        await api.put(`/SecondaryContacts/${id}`, { ...data, id, primaryContactId: contactId });
        setSecondaryContacts(secondaryContacts.map(c => c.id === id ? { ...c, ...data, id } : c));
    };

    const handleDeleteSecondaryContact = async (id: number) => {
        await api.delete(`/SecondaryContacts/${id}`);
        setSecondaryContacts(secondaryContacts.filter(c => c.id !== id));
    };

    // Relationship Handlers
    const handleAddRelationship = async (data: Omit<ContactRelationship, 'id' | 'relatedContact'>) => {
        const res = await api.post('/ContactRelationships', { ...data, contactId: contactId, tenantId: (contact as any)?.tenantId || 1 });
        const refreshed = await api.get(`/ContactRelationships/Contact/${contactId}`);
        setRelationships(refreshed.data);
    };

    const handleEditRelationship = async (id: number, data: Partial<ContactRelationship>) => {
        await api.put(`/ContactRelationships/${id}`, { ...data, id, contactId: relationships.find(r => r.id === id)?.contactId, relatedContactId: relationships.find(r => r.id === id)?.relatedContactId });
        const refreshed = await api.get(`/ContactRelationships/Contact/${contactId}`);
        setRelationships(refreshed.data);
    };

    const handleDeleteRelationship = async (id: number) => {
        await api.delete(`/ContactRelationships/${id}`);
        setRelationships(relationships.filter(r => r.id !== id));
    };

    // Reminder Handlers
    const handleAddReminder = async (data: Omit<ContactReminder, 'id'>) => {
        const res = await api.post('/ContactReminders', { ...data, contactId: contactId, tenantId: (contact as any)?.tenantId || 1 });
        setReminders([...reminders, res.data]);
    };

    const handleEditReminder = async (id: number, data: Partial<ContactReminder>) => {
        await api.put(`/ContactReminders/${id}`, { ...data, id, contactId: contactId });
        setReminders(reminders.map(r => r.id === id ? { ...r, ...data, id } : r));
    };

    const handleDeleteReminder = async (id: number) => {
        await api.delete(`/ContactReminders/${id}`);
        setReminders(reminders.filter(r => r.id !== id));
    };

    const handleSaveEdit = async () => {
        try {
            const validCfValues = editCfValues.filter((cv: any) => cv.customFieldId && !isNaN(Number(cv.customFieldId)));
            const payload = {
                ...editFormData,
                customValues: validCfValues.map((cv: any) => ({
                    customFieldId: Number(cv.customFieldId),
                    value: String(cv.value)
                }))
            };

            if (editFormData.id) {
                await api.put(`/contacts/${contactId}`, payload);
                toast.success('Contact record updated');
            } else {
                const res = await api.post('/contacts', payload);
                toast.success('Contact duplicated successfully');
                navigate(`/contacts/${res.data.id}`);
                return;
            }

            // Upload photo if selected
            if (selectedFile) {
                const formData = new FormData();
                formData.append('file', selectedFile);
                const photoRes = await api.post(`/contacts/${contactId}/photo`, formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                editFormData.photoUrl = photoRes.data.photoUrl;
            }

            setContact(editFormData);
            // Refresh custom values from the edited values (merged form)
            setCfValues(editCfValues);
            setIsEditModalOpen(false);
            setSelectedFile(null);
            setPhotoPreview(null);
        } catch (error) {
            console.error('Error updating contact:', error);
            toast.error('Failed to update contact');
        }
    };

    const handleDeleteContact = async () => {
        const confirmed = await confirm({
            title: 'Delete Contact',
            message: 'Are you sure you want to delete this contact? This action cannot be undone.',
            confirmText: 'Delete Contact',
            type: 'delete'
        });

        if (confirmed) {
            try {
                showLoading();
                await api.delete(`/contacts/${contactId}`);
                toast.success('Contact deleted successfully');
                navigate('/contacts');
            } catch (error) {
                console.error('Error deleting contact:', error);
                toast.error('Failed to delete contact');
            } finally {
                close();
            }
        }
    };

    const handleDuplicateContact = () => {
        if (!contact) return;
        const { id, createdAt, lastModifiedAt, company, ...duplicateData } = contact as any;
        setEditFormData({ ...duplicateData, firstName: `${duplicateData.firstName} (Copy)` });
        setEditCfValues([...cfValues]);
        setIsEditModalOpen(true);
        setIsActionsMenuOpen(false);
    };

    const handleExport = async (format: 'pdf' | 'excel' | 'csv') => {
        try {
            const endpoint = `/reports/export/contacts/${contactId}/${format}`;
            const filename = `contact_${contact?.lastName || 'record'}`;

            if (format === 'pdf') await exportToPdf(endpoint, filename);
            else if (format === 'excel') await exportToExcel(endpoint, filename);
            else await exportToCsv(endpoint, filename);

            toast.success(`Contact exported to ${format.toUpperCase()} successfully!`);
            setIsActionsMenuOpen(false);
        } catch (error) {
            console.error(`Error exporting to ${format}:`, error);
            toast.error(`Failed to export to ${format.toUpperCase()}`);
        }
    };

    const handleEditNote = (note: any) => {
        setSelectedNote(note);
        setIsEditNoteModalOpen(true);
    };

    const handleSaveNote = async () => {
        if (!selectedNote) return;
        try {
            await api.put(`/history/${selectedNote.id}`, selectedNote);
            // Refresh history
            const historyRes = await api.get(`/history/contact/${contactId}`);
            setHistory(historyRes.data);
            setIsEditNoteModalOpen(false);
            setSelectedNote(null);
        } catch (error) {
            console.error('Error updating note:', error);
        }
    };

    // Group handlers
    const handleAddToGroup = async (groupId: number) => {
        try {
            await api.post(`/groups/${groupId}/members`, { contactId: contactId });
            // Refresh groups
            const groupsRes = await api.get(`/groups/contact/${contactId}`);
            setGroups(groupsRes.data);
            toast.success('Contact added to group successfully!');
        } catch (error) {
            console.error('Error adding to group:', error);
            toast.error('Failed to add contact to group');
        }
    };

    const handleRemoveFromGroup = async (groupId: number) => {
        try {
            await api.delete(`/groups/${groupId}/members/${contactId}`);
            setGroups(prev => prev.filter(g => g.id !== groupId));
            toast.success('Contact removed from group successfully!');
        } catch (error) {
            console.error('Error removing from group:', error);
            toast.error('Failed to remove contact from group');
        }
    };

    const handleCreateGroup = async (name: string, description: string) => {
        try {
            // 1. Create group
            const createRes = await api.post('/groups', { name, description });
            const newGroup = createRes.data;

            // 2. Add contact to new group
            await api.post(`/groups/${newGroup.id}/members`, { contactId: contactId });

            // 3. Refresh list
            const groupsRes = await api.get(`/groups/contact/${contactId}`);
            setGroups(groupsRes.data);
            toast.success(`Group "${name}" created and contact added!`);
        } catch (error) {
            console.error('Error creating group:', error);
            toast.error('Failed to create group');
        }
    };

    // Company handlers
    const handleLinkCompany = async (companyId: number, relationship: string) => {
        try {
            console.log('Linking company:', companyId, relationship);
            toast.success('Company linked successfully!');
        } catch (error) {
            console.error('Error linking company:', error);
        }
    };

    const handleUnlinkCompany = async (companyId: number) => {
        try {
            setCompanies(prev => prev.filter(c => c.id !== companyId));
            toast.success('Company unlinked successfully!');
        } catch (error) {
            console.error('Error unlinking company:', error);
        }
    };

    const handleSetPrimaryCompany = async (companyId: number) => {
        try {
            setCompanies(prev => prev.map(c => ({
                ...c,
                isPrimary: c.id === companyId
            })));
            toast.success('Primary company updated!');
        } catch (error) {
            console.error('Error setting primary company:', error);
        }
    };

    // Personal info handler
    const handleUpdatePersonalInfo = async (info: any) => {
        try {
            info.contactId = contactId;
            await api.put(`/contacts/${contactId}/personalinfo`, info);
            setPersonalInfo(info);
            toast.success('Personal information updated successfully!');
        } catch (error) {
            console.error('Error updating personal info:', error);
            toast.error('Failed to update personal information');
        }
    };

    // Web info handler
    const handleUpdateWebInfo = async (info: any) => {
        try {
            info.contactId = contactId;
            await api.put(`/contacts/${contactId}/webinfo`, info);
            setWebInfo(info);
            toast.success('Web information updated successfully!');
        } catch (error) {
            console.error('Error updating web info:', error);
            toast.error('Failed to update web information');
        }
    };

    const handleEditDocument = (doc: any) => {
        setSelectedDocument(doc);
        setIsDocEditorOpen(true);
    };

    const handleQuickCall = async (contactArg: Contact) => {
        if (!contactArg.phone) {
            toast.error('No phone number for this contact');
            return;
        }

        try {
            const newActivity = {
                subject: 'Quick Call',
                type: 'Call',
                date: new Date().toISOString(),
                startTime: new Date().toISOString(),
                endTime: new Date().toISOString(),
                contactId: contactArg.id,
                details: 'Quick call logged via one-click action from Detail View.',
                status: 'Completed',
                priority: 'Normal'
            };
            await api.post('/activities', newActivity);
            toast.success('Quick Call logged successfully!');
            // Refresh history/activities
            const [activitiesRes, historyRes] = await Promise.all([
                api.get(`/activities/contact/${contactId}`),
                api.get(`/history/contact/${contactId}`)
            ]);
            setActivities(activitiesRes.data);
            setHistory(historyRes.data);
        } catch (error) {
            console.error('Error logging quick call:', error);
            toast.error('Failed to log call');
        }
    };


    if (loading) return (
        <div className="p-12 flex flex-col items-center justify-center gap-4 text-slate-400 min-h-screen bg-slate-50">
            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            <div className="font-bold text-sm tracking-widest uppercase">Initializing Registry...</div>
        </div>
    );
    if (!contact) return <div className="p-8 text-red-500">Contact not found.</div>;

    const brandIndigo = "#6366F1";

    return (
        <div className="flex flex-col h-full bg-[#F8FAFC]">
            {/* Context Header */}
            <div className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between shadow-sm z-30">
                <div className="flex items-center gap-6">
                    <button onClick={() => navigate('/contacts')} className="p-2.5 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-indigo-600 border border-transparent hover:border-indigo-100 transition-all">
                        <ArrowLeft size={20} />
                    </button>
                    {navigation && (
                        <div className="flex items-center bg-slate-100 rounded-lg p-1 border border-slate-200">
                            <button
                                onClick={navigation.onPrevious}
                                disabled={!navigation.hasPrevious}
                                className={`p-1.5 rounded transition-colors ${navigation.hasPrevious ? 'text-slate-500 hover:text-indigo-600 hover:bg-white hover:shadow-sm' : 'text-slate-300 cursor-not-allowed'}`}
                                title="Previous Record"
                            >
                                <ChevronLeft size={16} />
                            </button>
                            <span className="text-[10px] font-black text-slate-400 px-2 select-none">
                                {navigation.currentIndex !== undefined && navigation.totalCount ? `${navigation.currentIndex + 1} / ${navigation.totalCount}` : '•'}
                            </span>
                            <button
                                onClick={navigation.onNext}
                                disabled={!navigation.hasNext}
                                className={`p-1.5 rounded transition-colors ${navigation.hasNext ? 'text-slate-500 hover:text-indigo-600 hover:bg-white hover:shadow-sm' : 'text-slate-300 cursor-not-allowed'}`}
                                title="Next Record"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    )}
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-xl font-black text-slate-900 tracking-tight">{contact.firstName} {contact.lastName}</h1>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest border ${contact.status === 'Active' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-slate-50 text-slate-400 border-slate-100'
                                }`}>
                                {contact.status || 'Active'}
                            </span>
                        </div>
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">{contact.jobTitle || 'Business Relationship'} @ {(contact.company as any)?.name || contact.company || 'Private Record'}</div>
                    </div>
                </div>
                <div className="flex gap-2">
                    {contact.phone && (
                        <button
                            onClick={() => handleQuickCall(contact)}
                            className="bg-indigo-50 text-indigo-600 px-3 rounded border border-indigo-100 hover:bg-indigo-600 hover:text-white transition-all shadow-sm flex items-center justify-center"
                            title={`Quick Call: ${contact.phone}`}
                        >
                            <Phone size={16} />
                        </button>
                    )}
                    <button
                        onClick={() => setIsNewEmailComposerOpen(true)}
                        className="px-5 py-2 bg-blue-50 text-blue-600 rounded border border-blue-200 text-xs font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all flex items-center gap-2 shadow-sm"
                        title="Send Email"
                    >
                        <Mail size={14} strokeWidth={3} />
                        Send Email
                    </button>
                    <button
                        onClick={() => {
                            setModalType('Activity');
                            setIsModalOpen(true);
                        }}
                        className="px-5 py-2 bg-slate-100 text-slate-600 rounded border border-slate-200 text-xs font-black uppercase tracking-widest hover:bg-slate-200 transition-all flex items-center gap-2"
                    >
                        <Plus size={14} strokeWidth={3} />
                        Schedule
                    </button>
                    <div className="relative">
                        <button
                            onClick={() => setIsActionsMenuOpen(!isActionsMenuOpen)}
                            className="px-5 py-2 bg-slate-100 text-slate-600 rounded border border-slate-200 text-xs font-black uppercase tracking-widest hover:bg-slate-200 transition-all flex items-center gap-2 shadow-sm whitespace-nowrap"
                        >
                            Actions
                            <ChevronDown size={14} strokeWidth={3} />
                        </button>

                        {isActionsMenuOpen && (
                            <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-[100] animate-in slide-in-from-top-2 duration-200">
                                <button
                                    onClick={() => handleExport('pdf')}
                                    className="w-full px-4 py-2.5 text-left text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-colors"
                                >
                                    <Download size={16} className="text-slate-400" />
                                    Export as PDF
                                </button>
                                <button
                                    onClick={() => handleExport('excel')}
                                    className="w-full px-4 py-2.5 text-left text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-colors"
                                >
                                    <FileText size={16} className="text-slate-400" />
                                    Export as Excel
                                </button>
                                <button
                                    onClick={() => handleExport('csv')}
                                    className="w-full px-4 py-2.5 text-left text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-colors"
                                >
                                    <FileText size={16} className="text-slate-400" />
                                    Export as CSV
                                </button>
                                <div className="h-px bg-slate-100 my-1 mx-2" />
                                <button
                                    onClick={handleDuplicateContact}
                                    className="w-full px-4 py-2.5 text-left text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-colors"
                                >
                                    <Copy size={16} className="text-slate-400" />
                                    Duplicate Record
                                </button>
                                <button
                                    onClick={() => window.print()}
                                    className="w-full px-4 py-2.5 text-left text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-colors"
                                >
                                    <Printer size={16} className="text-slate-400" />
                                    Print Record
                                </button>
                                <div className="h-px bg-slate-100 my-1 mx-2" />
                                <button
                                    onClick={handleDeleteContact}
                                    className="w-full px-4 py-2.5 text-left text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-3 transition-colors"
                                >
                                    <Trash2 size={16} className="text-red-400" />
                                    Delete Record
                                </button>
                            </div>
                        )}
                    </div>
                    <button
                        onClick={handleEditContact}
                        className="px-5 py-2 bg-indigo-600 text-white rounded shadow-md text-xs font-black uppercase tracking-widest hover:bg-indigo-700 active:scale-95 transition-all whitespace-nowrap"
                    >
                        Edit Record
                    </button>
                </div>
            </div>

            <div className="flex-1 p-6 grid grid-cols-12 gap-6 overflow-y-auto custom-scrollbar">


                {/* Information Sidebar */}
                <div className="col-span-12 lg:col-span-4 space-y-6">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        {/* Contact Header */}
                        <div className="flex items-start gap-4 mb-6 pb-6 border-b border-slate-100">
                            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 text-white flex items-center justify-center text-2xl font-black shadow-lg overflow-hidden">
                                {contact.photoUrl ? (
                                    <img
                                        src={contact.photoUrl.startsWith('data:') || contact.photoUrl.startsWith('http') ? contact.photoUrl : `${api.defaults.baseURL?.replace('/api', '')}${contact.photoUrl}`}
                                        alt={`${contact.firstName} ${contact.lastName}`}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                            // If image fails to load, hide it and show initials
                                            (e.target as HTMLImageElement).style.display = 'none';
                                            (e.target as HTMLImageElement).parentElement!.innerText = `${contact.firstName?.[0] || ''}${contact.lastName?.[0] || ''}`;
                                        }}
                                    />
                                ) : (
                                    <>{contact.firstName?.[0]}{contact.lastName?.[0]}</>
                                )}
                            </div>
                            <div className="flex-1">
                                <h2 className="text-lg font-black text-slate-900">
                                    {contact.salutation && <span className="text-slate-500 mr-1">{contact.salutation}</span>}
                                    {contact.firstName} {contact.lastName}
                                </h2>
                                <p className="text-sm font-bold text-slate-600">{contact.jobTitle || 'Contact'}</p>
                                {contact.department && (
                                    <p className="text-xs font-bold text-slate-400 uppercase mt-0.5">{contact.department}</p>
                                )}
                            </div>
                        </div>

                        {/* Contact Information */}
                        <div className="space-y-3">
                            <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-3">Contact Information</h4>

                            <div className="flex items-start gap-3">
                                <Mail size={16} className="text-slate-400 mt-0.5" />
                                <div className="flex-1">
                                    <div className="text-[10px] font-bold uppercase text-slate-400">Email</div>
                                    <div className="text-sm font-bold text-indigo-600">{contact.email}</div>
                                </div>
                            </div>

                            {contact.phone && (
                                <div className="flex items-start gap-3">
                                    <Phone size={16} className="text-slate-400 mt-0.5" />
                                    <div className="flex-1">
                                        <div className="text-[10px] font-bold uppercase text-slate-400">Office Phone</div>
                                        <div className="text-sm font-bold text-slate-900">
                                            {contact.phone}
                                            {contact.phoneExtension && <span className="text-slate-500 ml-1">x{contact.phoneExtension}</span>}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {contact.mobilePhone && (
                                <div className="flex items-start gap-3">
                                    <Phone size={16} className="text-slate-400 mt-0.5" />
                                    <div className="flex-1">
                                        <div className="text-[10px] font-bold uppercase text-slate-400">Mobile</div>
                                        <div className="text-sm font-bold text-slate-900">{contact.mobilePhone}</div>
                                    </div>
                                </div>
                            )}

                            {contact.fax && (
                                <div className="flex items-start gap-3">
                                    <Phone size={16} className="text-slate-400 mt-0.5" />
                                    <div className="flex-1">
                                        <div className="text-[10px] font-bold uppercase text-slate-400">Fax</div>
                                        <div className="text-sm font-bold text-slate-900">{contact.fax}</div>
                                    </div>
                                </div>
                            )}

                            {contact.company && (
                                <div className="flex items-start gap-3">
                                    <Building2 size={16} className="text-slate-400 mt-0.5" />
                                    <div className="flex-1">
                                        <div className="text-[10px] font-bold uppercase text-slate-400">Company</div>
                                        <div className="text-sm font-bold text-slate-900">
                                            {(contact.company as any)?.name || contact.company}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {contact.referredBy && (
                                <div className="flex items-start gap-3">
                                    <User size={16} className="text-slate-400 mt-0.5" />
                                    <div className="flex-1">
                                        <div className="text-[10px] font-bold uppercase text-slate-400">Referred By</div>
                                        <div className="text-sm font-bold text-slate-900">{contact.referredBy}</div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Address Section */}
                        {(contact.address1 || contact.city) && (
                            <div className="mt-6 pt-6 border-t border-slate-100">
                                <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-3">Address</h4>
                                <div className="flex gap-3">
                                    <MapPin size={16} className="text-slate-400 mt-0.5" />
                                    <div className="text-sm font-bold text-slate-600 leading-relaxed">
                                        {contact.address1 && <div>{contact.address1}</div>}
                                        {contact.address2 && <div>{contact.address2}</div>}
                                        <div>{[contact.city, contact.state, contact.zip].filter(Boolean).join(', ')}</div>
                                        {contact.country && <div className="text-slate-400 mt-1">{contact.country}</div>}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Custom Fields Sidebar (Read-only) */}
                    {cfDefinitions.length > 0 && (
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                            <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-4">Extended Profile</h4>
                            <CustomFieldRenderer
                                fields={cfDefinitions}
                                values={cfValues}
                                mode="view"
                                onChange={() => { }}
                            />
                        </div>
                    )}

                    {/* Notes Section */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Summary Dossier</h3>
                            <button
                                onClick={() => editingNotes ? handleSaveNotes() : setEditingNotes(true)}
                                className="text-[10px] text-indigo-600 font-black uppercase hover:underline"
                            >
                                {editingNotes ? 'Commit' : 'Modify'}
                            </button>
                        </div>
                        {editingNotes ? (
                            <textarea
                                value={noteText}
                                onChange={(e) => setNoteText(e.target.value)}
                                className="w-full h-32 p-3 border border-slate-200 rounded text-xs font-bold text-slate-600 focus:ring-2 focus:ring-indigo-100 outline-none resize-none"
                            />
                        ) : (
                            <p className="text-xs font-bold text-slate-500 leading-relaxed">
                                {contact.notes || "No supplemental dossier information available for this record."}
                            </p>
                        )}
                    </div>


                    {/* Related Contacts Widget */}
                    {relatedContacts.length > 0 && (
                        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                            <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-4">Related Contacts</h4>
                            <div className="space-y-3">
                                {relatedContacts.map(rc => (
                                    <div
                                        key={rc.id}
                                        className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg cursor-pointer transition-colors"
                                        onClick={() => navigate(`/contacts/${rc.id}`)}
                                    >
                                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 border border-slate-200">
                                            {rc.firstName[0]}{rc.lastName[0]}
                                        </div>
                                        <div>
                                            <div className="text-xs font-bold text-slate-900">{rc.firstName} {rc.lastName}</div>
                                            <div className="text-[10px] text-slate-400 font-bold uppercase">{rc.jobTitle || 'No Title'}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Latest Activities Widget */}
                    <LatestActivitiesWidget
                        contactId={contactId}
                        onActivityTypeClick={(activityType) => {
                            console.log('Activity type clicked:', activityType);
                            setActivityTypeFilter(activityType);
                            setActiveTab('History');
                            console.log('Switched to History tab with filter:', activityType);
                        }}
                    />

                    {/* Quick Actions Menu */}
                    <QuickActionsMenu
                        contactName={`${contact.firstName} ${contact.lastName}`}
                        contactEmail={contact.email}
                        contactPhone={contact.phone}
                        onScheduleCall={() => {
                            setModalType('Activity');
                            setIsModalOpen(true);
                        }}
                        onScheduleMeeting={() => {
                            setModalType('Activity');
                            setIsModalOpen(true);
                        }}
                        onSendEmail={() => setIsEmailComposerOpen(true)}
                        onAddNote={() => {
                            setModalType('Note');
                            setIsModalOpen(true);
                        }}
                        onCreateDocument={() => setIsDocEditorOpen(true)}
                    />
                </div>

                {/* Tabbed Content Area */}
                <div className="col-span-12 lg:col-span-8 flex flex-col gap-6">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex-1 flex flex-col overflow-hidden">
                        <div className="flex border-b border-slate-100 px-6 pt-2 bg-slate-50/50 overflow-x-auto no-scrollbar">
                            <TabItem id="History" icon={<History size={16} />} active={activeTab === 'History'} onClick={() => setActiveTab('History')} />
                            <TabItem id="Notes" icon={<StickyNote size={16} />} active={activeTab === 'Notes'} onClick={() => setActiveTab('Notes')} />
                            <TabItem id="Activities" icon={<Calendar size={16} />} active={activeTab === 'Activities'} onClick={() => setActiveTab('Activities')} />
                            <TabItem id="Opportunities" icon={<Briefcase size={16} />} active={activeTab === 'Opportunities'} onClick={() => setActiveTab('Opportunities')} />
                            <TabItem id="Documents" icon={<FileText size={16} />} active={activeTab === 'Documents'} onClick={() => setActiveTab('Documents')} />
                            <TabItem id="Groups" icon={<Users size={16} />} active={activeTab === 'Groups'} onClick={() => setActiveTab('Groups')} />
                            <TabItem id="Companies" icon={<Building2 size={16} />} active={activeTab === 'Companies'} onClick={() => setActiveTab('Companies')} />
                            <TabItem id="Personal" label="Personal Info" icon={<User size={16} />} active={activeTab === 'Personal'} onClick={() => setActiveTab('Personal')} />
                            <TabItem id="WebInfo" label="Web Info" icon={<Globe size={16} />} active={activeTab === 'WebInfo'} onClick={() => setActiveTab('WebInfo')} />
                            <TabItem id="CustomFields" label="Custom Fields" icon={<Sliders size={16} />} active={activeTab === 'CustomFields'} onClick={() => setActiveTab('CustomFields')} />
                            <TabItem id="EmailAddresses" label="Emails" icon={<Mail size={16} />} active={activeTab === 'EmailAddresses'} onClick={() => setActiveTab('EmailAddresses')} />
                            <TabItem id="Addresses" icon={<MapPin size={16} />} active={activeTab === 'Addresses'} onClick={() => setActiveTab('Addresses')} />
                            <TabItem id="Emails" label="Correspondence" icon={<Mail size={16} />} active={activeTab === 'Emails'} onClick={() => setActiveTab('Emails')} />
                            <TabItem id="SecondaryContacts" label="Secondary Contacts" icon={<Users size={16} />} active={activeTab === 'SecondaryContacts'} onClick={() => setActiveTab('SecondaryContacts')} />
                            <TabItem id="Relationships" label="Relationships" icon={<LinkIcon size={16} />} active={activeTab === 'Relationships'} onClick={() => setActiveTab('Relationships')} />
                            <TabItem id="Reminders" label="Reminders" icon={<Bell size={16} />} active={activeTab === 'Reminders'} onClick={() => setActiveTab('Reminders')} />
                        </div>

                        <div className="flex-1 p-8 overflow-y-auto custom-scrollbar">

                            {activeTab === 'History' && (
                                <div className="space-y-6">
                                    <div className="flex justify-between items-center">
                                        <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">
                                            Interaction Timeline
                                            {activityTypeFilter && (
                                                <span className="ml-2 text-indigo-600">
                                                    • Filtered by {activityTypeFilter}
                                                </span>
                                            )}
                                        </h4>
                                        {activityTypeFilter ? (
                                            <button
                                                onClick={() => setActivityTypeFilter(null)}
                                                className="text-xs text-indigo-600 hover:text-indigo-800 font-bold"
                                            >
                                                Clear Filter
                                            </button>
                                        ) : (
                                            <div className="relative">
                                                <button
                                                    onClick={() => setIsHistoryFilterOpen(!isHistoryFilterOpen)}
                                                    className="text-[10px] font-black text-indigo-600 uppercase border-b-2 border-indigo-100 pb-0.5"
                                                >
                                                    Filter Log
                                                </button>
                                                {isHistoryFilterOpen && (
                                                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in slide-in-from-top-2 duration-200">
                                                        {['All', 'Call', 'Meeting', 'Note', 'Email'].map(type => (
                                                            <button
                                                                key={type}
                                                                onClick={() => {
                                                                    setActivityTypeFilter(type === 'All' ? null : type);
                                                                    setIsHistoryFilterOpen(false);
                                                                }}
                                                                className="w-full px-4 py-2 text-left text-[10px] font-black uppercase tracking-wider text-slate-600 hover:bg-slate-50 hover:text-indigo-600 transition-colors"
                                                            >
                                                                {type}
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                    {(() => {
                                        const filteredHistory = activityTypeFilter
                                            ? history.filter(h => {
                                                if (activityTypeFilter === 'Email') return h.type === 'Email';
                                                if (activityTypeFilter === 'Meeting') return h.type === 'Meeting';
                                                if (activityTypeFilter === 'Call Attempt') return h.type === 'Call' && (h.result === 'Attempted' || h.result === 'Left Message');
                                                if (activityTypeFilter === 'Call Reached') return h.type === 'Call' && (h.result === 'Reached' || h.result === 'Completed');
                                                // Generic match if specific logic doesn't catch
                                                return h.type === activityTypeFilter || (activityTypeFilter === 'Call' && h.type === 'Call');
                                            })
                                            : history;

                                        if (filteredHistory.length === 0) {
                                            return (
                                                <div className="py-16 text-center text-slate-300 font-bold uppercase text-[10px] tracking-[0.3em]">
                                                    {activityTypeFilter ? 'No matching history found' : 'Timeline Empty'}
                                                </div>
                                            );
                                        }

                                        const paginatedHistory = filteredHistory.slice((historyPage - 1) * historyPerPage, historyPage * historyPerPage);

                                        return (
                                            <>
                                                <div className="relative border-l-2 border-slate-100 ml-3 pl-8 space-y-6">
                                                    {paginatedHistory.map(item => (
                                                        <div key={item.id} className="relative">
                                                            <div className={`absolute -left-[41px] top-0 w-8 h-8 rounded-full border-4 border-white flex items-center justify-center shadow-sm ${item.type === 'Call' ? 'bg-blue-500 text-white' : 'bg-indigo-500 text-white'
                                                                }`}>
                                                                {item.type === 'Call' ? <Phone size={12} strokeWidth={3} /> : <History size={12} strokeWidth={3} />}
                                                            </div>
                                                            <div className="bg-slate-50 border border-slate-100 p-4 rounded-lg group hover:bg-white hover:shadow-md transition-all">
                                                                <div className="flex justify-between items-start mb-2">
                                                                    <div className="font-black text-slate-900 text-xs uppercase tracking-tight">{item.regarding}</div>
                                                                    <span className="text-[9px] font-black uppercase bg-white border border-slate-200 px-2 py-0.5 rounded text-slate-500">
                                                                        {new Date(item.date).toLocaleDateString()} • {new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                    </span>
                                                                </div>
                                                                <div className="text-xs font-bold text-slate-500 uppercase leading-snug">{item.details || "System automated record entry."}</div>
                                                                <div className="mt-3 flex items-center justify-between">
                                                                    <div className="flex items-center gap-3">
                                                                        <div className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">{item.result || 'Logged'}</div>
                                                                        {(item.durationMinutes || 0) > 0 && (
                                                                            <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                                                                                <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                                                                {item.durationMinutes || 0} min
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                    <button className="p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                        <MoreVertical size={14} className="text-slate-300" />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                                <Pagination
                                                    currentPage={historyPage}
                                                    totalPages={Math.ceil(filteredHistory.length / historyPerPage)}
                                                    totalRecords={filteredHistory.length}
                                                    recordsPerPage={historyPerPage}
                                                    onPageChange={setHistoryPage}
                                                    onRecordsPerPageChange={(n) => { setHistoryPerPage(n); setHistoryPage(1); }}
                                                />
                                            </>
                                        );
                                    })()}
                                </div>
                            )}

                            {activeTab === 'Notes' && (
                                <div className="space-y-6">
                                    <div className="flex justify-between items-center mb-6">
                                        <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Detailed Observations</h4>
                                        <button
                                            onClick={() => {
                                                setModalType('Note');
                                                setIsModalOpen(true);
                                            }}
                                            className="bg-indigo-600 text-white px-3 py-1.5 rounded text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-sm"
                                        >
                                            + Log New Note
                                        </button>
                                    </div>
                                    {history.filter(h => h.type === 'Note').length > 0 ? (
                                        <div className="grid grid-cols-1 gap-4">
                                            {history.filter(h => h.type === 'Note').map(item => (
                                                <div key={item.id} className="p-5 rounded-xl border-l-4 border-l-indigo-500 bg-white shadow-sm border border-slate-200">
                                                    <div className="text-xs font-bold text-slate-600 whitespace-pre-wrap uppercase leading-loose">{item.details}</div>
                                                    <div className="mt-4 pt-3 border-t border-slate-50 flex justify-between items-center">
                                                        <div className="text-[10px] font-black text-slate-300 uppercase">{new Date(item.date).toLocaleString([], { dateStyle: 'long', timeStyle: 'short' })}</div>
                                                        <button
                                                            onClick={() => handleEditNote(item)}
                                                            className="text-[10px] font-black text-indigo-400 uppercase hover:text-indigo-600"
                                                        >
                                                            Edit Note
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="py-16 text-center text-slate-300 font-bold uppercase text-[10px] tracking-[0.3em]">No Recorded Observations</div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'Activities' && (
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center mb-4">
                                        <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">
                                            Pending Engagements
                                            {activityTypeFilter && (
                                                <span className="ml-2 text-indigo-600">
                                                    • Filtered by {activityTypeFilter}
                                                </span>
                                            )}
                                        </h4>
                                        {activityTypeFilter && (
                                            <button
                                                onClick={() => setActivityTypeFilter(null)}
                                                className="text-xs text-indigo-600 hover:text-indigo-800 font-bold"
                                            >
                                                Clear Filter
                                            </button>
                                        )}
                                    </div>
                                    {(() => {
                                        console.log('Rendering Activities tab');
                                        console.log('Total activities:', activities.length);
                                        console.log('Current filter:', activityTypeFilter);

                                        const filteredActivities = activityTypeFilter
                                            ? activities.filter(act => {
                                                // Use 'type' instead of 'activityType' to match backend
                                                const actType = (act as any).type || (act as any).activityType;
                                                console.log('Checking activity:', act.subject, 'Type:', actType);
                                                // Map "Call Attempt" and "Call Reached" to "Call"
                                                if (activityTypeFilter === 'Call Attempt' || activityTypeFilter === 'Call Reached') {
                                                    const matches = actType === 'Call';
                                                    console.log('Filtering for Call, matches:', matches);
                                                    return matches;
                                                }
                                                const matches = actType === activityTypeFilter;
                                                console.log('Filtering for', activityTypeFilter, ', matches:', matches);
                                                return matches;
                                            })
                                            : activities;

                                        console.log('Filtered activities count:', filteredActivities.length);

                                        if (filteredActivities.length === 0) {
                                            return (
                                                <div className="py-16 text-center text-slate-300 font-bold uppercase text-[10px] tracking-[0.3em]">
                                                    {activityTypeFilter ? `No ${activityTypeFilter} activities found` : 'Schedule Cleared'}
                                                </div>
                                            );
                                        }

                                        const paginatedActivities = filteredActivities.slice((activitiesPage - 1) * activitiesPerPage, activitiesPage * activitiesPerPage);

                                        return (
                                            <>
                                                {paginatedActivities.map(act => (
                                                    <div key={act.id} className="flex gap-4 p-4 rounded-lg border border-slate-100 bg-white hover:shadow-md transition-all cursor-pointer group">
                                                        <div className="p-2 h-fit bg-slate-50 rounded group-hover:bg-indigo-50 transition-all border border-slate-100">
                                                            {((act as any).type || (act as any).activityType) === 'Call' ? <Phone className="text-blue-500" size={16} /> : <Users className="text-indigo-500" size={16} />}
                                                        </div>
                                                        <div className="flex-1">
                                                            <div className="font-black text-slate-900 text-xs uppercase tracking-tight">{act.subject}</div>
                                                            <div className="text-[10px] font-black text-slate-400 mt-1 uppercase tracking-widest">
                                                                {new Date(act.startTime).toLocaleString()} • {act.priority} Prio
                                                                {(new Date(act.endTime).getTime() - new Date(act.startTime).getTime()) > 0 && (
                                                                    <span> • {Math.round((new Date(act.endTime).getTime() - new Date(act.startTime).getTime()) / 60000)} min</span>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <button className={`text-[9px] font-black uppercase px-2 py-1 rounded border ${act.isCompleted ? 'text-emerald-500 border-emerald-100 bg-emerald-50' : 'text-indigo-500 border-indigo-100 bg-indigo-50'}`}>
                                                            {act.isCompleted ? 'Verified' : 'Active'}
                                                        </button>
                                                    </div>
                                                ))}
                                                <Pagination
                                                    currentPage={activitiesPage}
                                                    totalPages={Math.ceil(filteredActivities.length / activitiesPerPage)}
                                                    totalRecords={filteredActivities.length}
                                                    recordsPerPage={activitiesPerPage}
                                                    onPageChange={setActivitiesPage}
                                                    onRecordsPerPageChange={(n) => { setActivitiesPerPage(n); setActivitiesPage(1); }}
                                                />
                                            </>
                                        );
                                    })()}
                                </div>
                            )}

                            {activeTab === 'Documents' && (
                                <DocumentsTab
                                    entityType="Contact"
                                    entityId={contactId}
                                    onEdit={handleEditDocument}
                                />
                            )}

                            {activeTab === 'Groups' && (
                                <GroupsTab
                                    contactId={contactId}
                                    groups={groups}
                                    onAddToGroup={handleAddToGroup}
                                    onRemoveFromGroup={handleRemoveFromGroup}
                                    onCreateGroup={handleCreateGroup}
                                />
                            )}

                            {activeTab === 'Companies' && (
                                <CompaniesTab
                                    contactId={contactId}
                                    companies={companies}
                                    onLinkCompany={handleLinkCompany}
                                    onUnlinkCompany={handleUnlinkCompany}
                                    onSetPrimary={handleSetPrimaryCompany}
                                />
                            )}

                            {activeTab === 'Personal' && (
                                <PersonalInfoTab
                                    contactId={contactId}
                                    personalInfo={personalInfo}
                                    onUpdate={handleUpdatePersonalInfo}
                                />
                            )}

                            {activeTab === 'WebInfo' && (
                                <WebInfoTab
                                    contactId={contactId}
                                    webInfo={webInfo}
                                    onUpdate={handleUpdateWebInfo}
                                />
                            )}

                            {activeTab === 'CustomFields' && (
                                <UserFieldsTab
                                    entityId={contactId}
                                    entityType="Contact"
                                />
                            )}


                            {activeTab === 'Opportunities' && (
                                <div className="space-y-4">
                                    <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-4">Sales Pipeline Objects</h4>
                                    {opportunities.length > 0 ? opportunities.map(op => (
                                        <div key={op.id} className="flex items-center justify-between p-5 rounded-lg border border-slate-100 bg-white hover:shadow-lg transition-all">
                                            <div>
                                                <div className="font-black text-slate-900 text-xs uppercase tracking-tight">{op.name}</div>
                                                <div className="text-[10px] font-black text-indigo-400 mt-1 uppercase tracking-[0.1em]">{op.stage} PHASE</div>
                                            </div>
                                            <div className="text-right">
                                                <div className="font-black text-emerald-600 text-sm tracking-tight">{formatCurrency(op.amount)}</div>
                                                <div className="text-[9px] font-black text-slate-300 uppercase tracking-widest mt-1">Goal: {new Date(op.expectedCloseDate).toLocaleDateString()}</div>
                                            </div>
                                        </div>
                                    )) : (
                                        <div className="py-16 text-center text-slate-300 font-bold uppercase text-[10px] tracking-[0.3em]">No Active Deals</div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'Emails' && (
                                <EmailHistoryTab contactId={contactId} />
                            )}

                            {activeTab === 'EmailAddresses' && contact && (
                                <ContactEmailsTab
                                    contactId={contactId}
                                    emails={contact.contactEmails || []}
                                    onUpdate={async () => {
                                        const res = await api.get(`/contacts/${contactId}`);
                                        setContact(res.data);
                                    }}
                                />
                            )}

                            {activeTab === 'Addresses' && contact && (
                                <ContactAddressesTab
                                    contactId={contactId}
                                    addresses={contact.contactAddresses || []}
                                    onUpdate={async () => {
                                        const res = await api.get(`/contacts/${contactId}`);
                                        setContact(res.data);
                                    }}
                                />
                            )}

                            {activeTab === 'SecondaryContacts' && (
                                <SecondaryContactsTab
                                    contacts={secondaryContacts}
                                    onAdd={handleAddSecondaryContact}
                                    onEdit={handleEditSecondaryContact}
                                    onDelete={handleDeleteSecondaryContact}
                                />
                            )}

                            {activeTab === 'Relationships' && (
                                <RelationshipsTab
                                    relationships={relationships}
                                    onAdd={handleAddRelationship}
                                    onEdit={handleEditRelationship}
                                    onDelete={handleDeleteRelationship}
                                />
                            )}

                            {activeTab === 'Reminders' && (
                                <ContactRemindersTab
                                    reminders={reminders}
                                    onAdd={handleAddReminder}
                                    onEdit={handleEditReminder}
                                    onDelete={handleDeleteReminder}
                                />
                            )}

                        </div>
                    </div>
                </div>
            </div >

            <CreateModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={() => {
                    setIsModalOpen(false);
                    api.get(`/activities/contact/${contactId}`).then(res => setActivities(res.data));
                    api.get(`/history/contact/${contactId}`).then(res => setHistory(res.data));
                }}
                initialType={modalType}
                initialContactId={contactId}
            />

            {/* Edit Contact Modal */}
            {
                isEditModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
                        <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
                            <div className="px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-white shrink-0">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900">Edit Contact</h2>
                                    <p className="text-xs text-slate-500 mt-1">Update the contact information below.</p>
                                </div>
                                <button onClick={() => setIsEditModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors">
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto custom-scrollbar">
                                <div className="p-8 space-y-6">
                                    <div className="flex justify-center mb-6">
                                        <div className="relative group">
                                            <div className="w-24 h-24 rounded-2xl bg-slate-100 flex items-center justify-center overflow-hidden border-2 border-slate-200 shadow-inner">
                                                {photoPreview || editFormData.photoUrl ? (
                                                    <img
                                                        src={photoPreview || (editFormData.photoUrl?.startsWith('data:') || editFormData.photoUrl?.startsWith('http') ? editFormData.photoUrl : `${api.defaults.baseURL?.replace('/api', '')}${editFormData.photoUrl}`)}
                                                        className="w-full h-full object-cover"
                                                        alt="Preview"
                                                    />
                                                ) : (
                                                    <UserCircle className="text-slate-300" size={48} />
                                                )}
                                            </div>
                                            <label className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-2xl">
                                                <div className="text-white text-[10px] font-black uppercase tracking-tighter flex flex-col items-center">
                                                    <Camera size={20} />
                                                    <span>Change</span>
                                                </div>
                                                <input
                                                    type="file"
                                                    className="hidden"
                                                    accept="image/*"
                                                    onChange={(e) => {
                                                        const file = e.target.files?.[0];
                                                        if (file) {
                                                            const reader = new FileReader();
                                                            reader.onload = () => {
                                                                setTempImageSrc(reader.result as string);
                                                                setIsCropperOpen(true);
                                                            };
                                                            reader.readAsDataURL(file);
                                                        }
                                                    }}
                                                />
                                            </label>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-5">
                                        <div className="grid grid-cols-2 gap-5">
                                            <div>
                                                <label className={labelStyle}>First Name</label>
                                                <input
                                                    type="text"
                                                    value={editFormData.firstName || ''}
                                                    onChange={(e) => setEditFormData({ ...editFormData, firstName: e.target.value })}
                                                    className={inputStyle}
                                                />
                                            </div>
                                            <div>
                                                <label className={labelStyle}>Last Name</label>
                                                <input
                                                    type="text"
                                                    value={editFormData.lastName || ''}
                                                    onChange={(e) => setEditFormData({ ...editFormData, lastName: e.target.value })}
                                                    className={inputStyle}
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className={labelStyle}>Email Address</label>
                                            <div className="relative">
                                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                                <input
                                                    type="email"
                                                    value={editFormData.email || ''}
                                                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                                                    className={`${inputStyle} pl-10`}
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-5">
                                            <div>
                                                <label className={labelStyle}>Salutation</label>
                                                <select
                                                    value={editFormData.salutation || ''}
                                                    onChange={(e) => setEditFormData({ ...editFormData, salutation: e.target.value })}
                                                    className={selectStyle}
                                                >
                                                    <option value="">Select...</option>
                                                    <option value="Mr.">Mr.</option>
                                                    <option value="Ms.">Ms.</option>
                                                    <option value="Mrs.">Mrs.</option>
                                                    <option value="Dr.">Dr.</option>
                                                    <option value="Prof.">Prof.</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className={labelStyle}>Department</label>
                                                <input
                                                    type="text"
                                                    value={editFormData.department || ''}
                                                    onChange={(e) => setEditFormData({ ...editFormData, department: e.target.value })}
                                                    className={inputStyle}
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-5">
                                            <div>
                                                <label className={labelStyle}>Office Phone</label>
                                                <div className="flex gap-2">
                                                    <input
                                                        type="tel"
                                                        value={editFormData.phone || ''}
                                                        onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                                                        className={inputStyle}
                                                    />
                                                    <input
                                                        type="text"
                                                        value={editFormData.phoneExtension || ''}
                                                        onChange={(e) => setEditFormData({ ...editFormData, phoneExtension: e.target.value })}
                                                        placeholder="Ext"
                                                        className={`${inputStyle} w-24`}
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <label className={labelStyle}>Mobile Phone</label>
                                                <input
                                                    type="tel"
                                                    value={editFormData.mobilePhone || ''}
                                                    onChange={(e) => setEditFormData({ ...editFormData, mobilePhone: e.target.value })}
                                                    className={inputStyle}
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-5">
                                            <div>
                                                <label className={labelStyle}>Fax</label>
                                                <input
                                                    type="tel"
                                                    value={editFormData.fax || ''}
                                                    onChange={(e) => setEditFormData({ ...editFormData, fax: e.target.value })}
                                                    className={inputStyle}
                                                />
                                            </div>
                                            <div>
                                                <label className={labelStyle}>Status</label>
                                                <select
                                                    value={editFormData.status || 'Active'}
                                                    onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                                                    className={selectStyle}
                                                >
                                                    <option value="Active">Active</option>
                                                    <option value="Inactive">Inactive</option>
                                                    <option value="Prospect">Prospect</option>
                                                    <option value="Customer">Customer</option>
                                                    <option value="Vendor">Vendor</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="pt-4 border-t border-slate-100">
                                            <label className={labelStyle}>Address Information</label>
                                            <input
                                                type="text"
                                                value={editFormData.address1 || ''}
                                                onChange={(e) => setEditFormData({ ...editFormData, address1: e.target.value })}
                                                className={`${inputStyle} mb-3`}
                                                placeholder="Address Line 1"
                                            />
                                            <input
                                                type="text"
                                                value={editFormData.address2 || ''}
                                                onChange={(e) => setEditFormData({ ...editFormData, address2: e.target.value })}
                                                className={inputStyle}
                                                placeholder="Address Line 2"
                                            />
                                            <div className="grid grid-cols-3 gap-3 mt-3">
                                                <input
                                                    type="text"
                                                    value={editFormData.city || ''}
                                                    onChange={(e) => setEditFormData({ ...editFormData, city: e.target.value })}
                                                    className={inputStyle}
                                                    placeholder="City"
                                                />
                                                <input
                                                    type="text"
                                                    value={editFormData.state || ''}
                                                    onChange={(e) => setEditFormData({ ...editFormData, state: e.target.value })}
                                                    className={inputStyle}
                                                    placeholder="State"
                                                />
                                                <input
                                                    type="text"
                                                    value={editFormData.zip || ''}
                                                    onChange={(e) => setEditFormData({ ...editFormData, zip: e.target.value })}
                                                    className={inputStyle}
                                                    placeholder="ZIP"
                                                />
                                            </div>
                                        </div>

                                        {cfDefinitions.length > 0 && (
                                            <div className="pt-4 border-t border-slate-100">
                                                <h3 className={labelStyle}>Custom Fields</h3>
                                                <CustomFieldRenderer
                                                    fields={cfDefinitions}
                                                    values={editCfValues}
                                                    onChange={setEditCfValues}
                                                    mode="edit"
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="px-8 py-5 border-t border-slate-100 flex justify-end gap-3 bg-slate-50 shrink-0">
                                <button
                                    onClick={() => setIsEditModalOpen(false)}
                                    className="px-6 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-slate-50 hover:text-slate-900 transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSaveEdit}
                                    className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
                                >
                                    Save Changes
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Edit Note Modal */}
            {
                isEditNoteModalOpen && selectedNote && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
                        <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col">
                            <div className="px-8 py-5 border-b border-slate-100 flex justify-between items-center bg-white shrink-0">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900">Edit Note</h2>
                                    <p className="text-xs text-slate-500 mt-1">Update your note details below.</p>
                                </div>
                                <button onClick={() => { setIsEditNoteModalOpen(false); setSelectedNote(null); }} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors">
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="p-8 space-y-6">
                                <div>
                                    <label className={labelStyle}>Subject / Regarding</label>
                                    <input
                                        type="text"
                                        value={selectedNote.regarding || ''}
                                        onChange={(e) => setSelectedNote({ ...selectedNote, regarding: e.target.value })}
                                        className={inputStyle}
                                    />
                                </div>
                                <div>
                                    <label className={labelStyle}>Note Details</label>
                                    <textarea
                                        value={selectedNote.details || ''}
                                        onChange={(e) => setSelectedNote({ ...selectedNote, details: e.target.value })}
                                        rows={8}
                                        className={`${inputStyle} resize-none`}
                                    />
                                </div>
                            </div>

                            <div className="px-8 py-5 border-t border-slate-100 flex justify-end gap-3 bg-slate-50 shrink-0">
                                <button
                                    onClick={() => {
                                        setIsEditNoteModalOpen(false);
                                        setSelectedNote(null);
                                    }}
                                    className="px-6 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-slate-50 hover:text-slate-900 transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSaveNote}
                                    className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
                                >
                                    Save Changes
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }

            <EmailComposer
                isOpen={isEmailComposerOpen}
                onClose={() => setIsEmailComposerOpen(false)}
                defaultTo={contact?.email || ''}
                defaultContactId={contactId}
                defaultContactName={contact ? `${contact.firstName} ${contact.lastName}` : ''}
                onSent={() => {
                    // Optionally refresh history after email is sent
                    api.get(`/history/contact/${contactId}`).then(res => setHistory(res.data));
                }}
            />

            <DocumentEditor
                isOpen={isDocEditorOpen}
                onClose={() => {
                    setIsDocEditorOpen(false);
                    setSelectedDocument(null);
                }}
                contactId={contactId}
                contactName={contact ? `${contact.firstName} ${contact.lastName}` : ''}
                initialDocumentId={selectedDocument?.id}
            />

            <EmailComposerModal
                isOpen={isNewEmailComposerOpen}
                onClose={() => setIsNewEmailComposerOpen(false)}
                contactId={contactId}
                defaultTo={contact?.email || ''}
                defaultSubject={`Re: ${contact?.firstName} ${contact?.lastName}`}
            />
            <ImageCropperModal
                isOpen={isCropperOpen}
                onClose={() => setIsCropperOpen(false)}
                imageSrc={tempImageSrc || ''}
                onCrop={(file) => {
                    setSelectedFile(file);
                    setPhotoPreview(URL.createObjectURL(file));
                }}
            />
            {ConfirmComponent}
        </div>
    );
};

const InfoRow = ({ icon, label, value }: { icon: any, label: string, value: string }) => (
    <div className="flex items-center gap-4 py-3 border-b border-slate-50 last:border-0 group">
        <div className="text-slate-300 group-hover:text-indigo-600 transition-colors">{icon}</div>
        <div className="flex-1 min-w-0">
            <div className="text-[9px] uppercase font-black text-slate-400 tracking-[0.2em]">{label}</div>
            <div className="text-xs font-bold text-slate-700 truncate uppercase mt-0.5">{value || 'Not Registered'}</div>
        </div>
    </div>
);

const TabItem = ({ id, label, icon, active, onClick }: any) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-2 px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] transition-all relative whitespace-nowrap ${active ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
    >
        {icon}
        {label || id}
        {active && <div className="absolute bottom-0 left-0 w-full h-1 bg-indigo-600 rounded-t-full shadow-[0_-2px_8px_rgba(99,102,241,0.5)]" />}
    </button>
);



export default ContactDetailView;
