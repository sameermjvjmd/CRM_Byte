import { useState, useEffect } from 'react';
import { Mail, Send, Paperclip, Users, FileText, Loader2, RefreshCw, File } from 'lucide-react';
import emailService from '../services/emailService';
import type { EmailTemplate, WordTemplate } from '../services/emailService';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';

const WritePage = () => {
    const navigate = useNavigate();
    const [sending, setSending] = useState(false);
    const [emailTemplates, setEmailTemplates] = useState<EmailTemplate[]>([]);
    const [wordTemplates, setWordTemplates] = useState<WordTemplate[]>([]);
    const [loadingTemplates, setLoadingTemplates] = useState(true);

    // Form state
    const [to, setTo] = useState('');
    const [cc, setCc] = useState('');
    const [subject, setSubject] = useState('');
    const [body, setBody] = useState('');
    const [selectedWordTemplateId, setSelectedWordTemplateId] = useState<number | null>(null);

    // Fetch templates on load
    useEffect(() => {
        fetchAllTemplates();
    }, []);

    const fetchAllTemplates = async () => {
        try {
            setLoadingTemplates(true);
            const [eTemps, wTemps] = await Promise.all([
                emailService.getEmailTemplates(),
                emailService.getWordTemplates()
            ]);
            // Filter inactive if your API returns them, though service might already filter
            setEmailTemplates(eTemps);
            setWordTemplates(wTemps);
        } catch (error) {
            console.error('Failed to load templates', error);
            toast.error('Could not load templates');
        } finally {
            setLoadingTemplates(false);
        }
    };

    const handleSend = async () => {
        // Basic Validation
        if (!to.trim()) {
            toast.error('Please specify at least one recipient (To)');
            return;
        }
        if (!subject.trim()) {
            toast.error('Please enter a subject');
            return;
        }
        // Check if body is empty (ReactQuill usually leaves <p><br></p> for empty)
        if (!body || body === '<p><br></p>') {
            toast.error('Please enter your message');
            return;
        }

        try {
            setSending(true);

            // Use emailService.composeAndSend which supports Word Templates
            await emailService.composeAndSend({
                to,
                cc,
                subject,
                body,
                wordTemplateId: selectedWordTemplateId || undefined
                // emailTemplateId is handled by pre-filling the body/subject, 
                // but we could pass it if the backend needs to track usage.
            });

            toast.success('Email sent successfully!');
            navigate('/sent-emails');
        } catch (error: any) {
            console.error('Failed to send email:', error);
            const msg = error.response?.data?.message || 'Failed to send email. Please check your connection.';
            toast.error(msg);
        } finally {
            setSending(false);
        }
    };

    const handleEmailTemplateClick = (template: EmailTemplate) => {
        setSubject(template.subject);
        setBody(template.body);
        toast.success(`Loaded "${template.name}" template`);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Compose Email</h1>
                    <p className="text-sm text-slate-500 font-bold mt-1">Send emails to your contacts</p>
                </div>
            </div>

            {/* Email Form */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
                <div className="p-6 space-y-4">
                    {/* Recipients */}
                    <div>
                        <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2">
                            To
                        </label>
                        <div className="relative">
                            <Users className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input
                                type="text"
                                value={to}
                                onChange={(e) => setTo(e.target.value)}
                                placeholder="Enter email addresses (e.g. client@company.com)..."
                                className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                disabled={sending}
                            />
                        </div>
                    </div>

                    {/* CC */}
                    <div>
                        <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2">
                            CC (Optional)
                        </label>
                        <input
                            type="text"
                            value={cc}
                            onChange={(e) => setCc(e.target.value)}
                            placeholder="Carbon copy recipients..."
                            className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            disabled={sending}
                        />
                    </div>

                    {/* Word Template Selector */}
                    <div>
                        <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-2">
                            <File size={14} /> Attach Word Template (Optional)
                        </label>
                        <select
                            value={selectedWordTemplateId || ''}
                            onChange={(e) => setSelectedWordTemplateId(e.target.value ? Number(e.target.value) : null)}
                            className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 text-slate-700"
                            disabled={sending}
                        >
                            <option value="">-- No Word Template --</option>
                            {wordTemplates.map(t => (
                                <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                        </select>
                        {selectedWordTemplateId && (
                            <p className="text-[10px] text-indigo-600 font-bold mt-1 ml-1">
                                * The selected Word document will be generated and attached to this email.
                            </p>
                        )}
                    </div>

                    {/* Subject */}
                    <div>
                        <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2">
                            Subject
                        </label>
                        <input
                            type="text"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            placeholder="Email subject..."
                            className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            disabled={sending}
                        />
                    </div>

                    {/* Body - ReactQuill */}
                    <div>
                        <label className="block text-xs font-black uppercase tracking-widest text-slate-400 mb-2">
                            Message
                        </label>
                        <div className="bg-white">
                            <ReactQuill
                                theme="snow"
                                value={body}
                                onChange={(content) => setBody(content)}
                                className="h-64 mb-12" // mb-12 to account for toolbar/status bar space
                                formats={['header', 'font', 'size', 'bold', 'italic', 'underline', 'strike', 'blockquote', 'list', 'bullet', 'indent', 'link', 'image', 'color']}
                                modules={{
                                    toolbar: [
                                        [{ 'header': '1' }, { 'header': '2' }, { 'font': [] }],
                                        [{ size: [] }],
                                        ['bold', 'italic', 'underline', 'strike', 'blockquote'],
                                        [{ 'list': 'ordered' }, { 'list': 'bullet' }, { 'indent': '-1' }, { 'indent': '+1' }],
                                        ['link', 'image'],
                                        ['clean']
                                    ],
                                }}
                            />
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-4 border-t border-slate-100 mt-8">
                        <div className="flex gap-2">
                            <button
                                className="p-2 hover:bg-slate-100 rounded-lg transition-all"
                                title="Attach File"
                                disabled={sending}
                                onClick={() => toast('Attachments coming soon!')}
                            >
                                <Paperclip size={18} className="text-slate-400" />
                            </button>
                            <button
                                className="p-2 hover:bg-slate-100 rounded-lg transition-all"
                                title="Scroll to templates"
                                disabled={sending}
                                onClick={() => window.scrollTo({ top: 1000, behavior: 'smooth' })}
                            >
                                <FileText size={18} className="text-slate-400" />
                            </button>
                        </div>
                        <div className="flex gap-3">
                            <button
                                className="px-6 py-2 bg-slate-100 text-slate-600 rounded-lg font-bold text-sm uppercase tracking-wide hover:bg-slate-200 transition-all disabled:opacity-50"
                                disabled={sending}
                            >
                                Save Draft
                            </button>
                            <button
                                onClick={handleSend}
                                disabled={sending}
                                className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-bold text-sm uppercase tracking-wide hover:bg-indigo-700 transition-all shadow-md flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {sending ? (
                                    <>
                                        <Loader2 size={16} className="animate-spin" />
                                        Sending...
                                    </>
                                ) : (
                                    <>
                                        <Send size={16} />
                                        Send Email
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Email Templates Section */}
            <div className="bg-white rounded-xl border border-slate-200 p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">Available Email Templates</h3>
                    <button
                        onClick={fetchAllTemplates}
                        className="p-1 text-slate-400 hover:text-indigo-600 transition-colors"
                        title="Refresh templates"
                    >
                        <RefreshCw size={14} className={loadingTemplates ? 'animate-spin' : ''} />
                    </button>
                </div>

                {loadingTemplates ? (
                    <div className="flex justify-center py-8">
                        <Loader2 className="animate-spin text-slate-300" size={24} />
                    </div>
                ) : emailTemplates.length === 0 ? (
                    <div className="text-center py-8 border-2 border-dashed border-slate-100 rounded-lg">
                        <p className="text-xs font-bold text-slate-400 mb-2">No active email templates found.</p>
                        <button
                            onClick={() => navigate('/email-templates')}
                            className="text-xs font-black text-indigo-600 hover:text-indigo-700 uppercase tracking-wider"
                        >
                            Create a Template
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {emailTemplates.map((template) => (
                            <button
                                key={template.id}
                                onClick={() => handleEmailTemplateClick(template)}
                                disabled={sending}
                                className="p-4 bg-slate-50 border border-slate-200 rounded-lg text-left hover:bg-indigo-50 hover:border-indigo-200 transition-all group disabled:opacity-50 h-full flex flex-col"
                            >
                                <div className="flex items-center gap-2 mb-2">
                                    <Mail size={16} className="text-slate-400 group-hover:text-indigo-600" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-indigo-600">
                                        {template.category || 'General'}
                                    </span>
                                </div>
                                <div className="text-xs font-bold text-slate-700 group-hover:text-indigo-600 uppercase mb-1 line-clamp-1">
                                    {template.name}
                                </div>
                                <div className="text-[10px] text-slate-400 line-clamp-2">
                                    {template.subject}
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default WritePage;
