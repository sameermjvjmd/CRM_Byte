import React, { useState, useEffect, Suspense, lazy } from 'react';
import 'react-quill/dist/quill.snow.css';
import emailService, { type ComposeEmailRequest, type EmailTemplate, type WordTemplate } from '../../services/emailService';
import { toast } from 'react-hot-toast';

// Lazy load ReactQuill to avoid SSR issues
const ReactQuill = lazy(() => import('react-quill'));

interface EmailComposerModalProps {
    isOpen: boolean;
    onClose: () => void;
    contactId?: number;
    defaultTo?: string;
    defaultSubject?: string;
}

const EmailComposerModal: React.FC<EmailComposerModalProps> = ({
    isOpen,
    onClose,
    contactId,
    defaultTo = '',
    defaultSubject = '',
}) => {
    const [to, setTo] = useState(defaultTo);
    const [cc, setCc] = useState('');
    const [bcc, setBcc] = useState('');
    const [subject, setSubject] = useState(defaultSubject);
    const [body, setBody] = useState('');
    const [selectedEmailTemplate, setSelectedEmailTemplate] = useState<number | undefined>();
    const [selectedWordTemplate, setSelectedWordTemplate] = useState<number | undefined>();
    const [emailTemplates, setEmailTemplates] = useState<EmailTemplate[]>([]);
    const [wordTemplates, setWordTemplates] = useState<WordTemplate[]>([]);
    const [loading, setLoading] = useState(false);
    const [showCc, setShowCc] = useState(false);
    const [showBcc, setShowBcc] = useState(false);

    useEffect(() => {
        if (isOpen) {
            loadTemplates();
            setTo(defaultTo);
            setSubject(defaultSubject);
        }
    }, [isOpen, defaultTo, defaultSubject]);

    const loadTemplates = async () => {
        try {
            const [emailTemps, wordTemps] = await Promise.all([
                emailService.getEmailTemplates(),
                emailService.getWordTemplates(),
            ]);
            setEmailTemplates(emailTemps);
            setWordTemplates(wordTemps);
        } catch (error) {
            console.error('Failed to load templates:', error);
        }
    };

    const handleEmailTemplateChange = async (templateId: string) => {
        if (!templateId) {
            setSelectedEmailTemplate(undefined);
            return;
        }

        const template = emailTemplates.find((t) => t.id === parseInt(templateId));
        if (template) {
            setSelectedEmailTemplate(template.id);
            setSubject(template.subject);
            setBody(template.body);
        }
    };

    const handleWordTemplateChange = (templateId: string) => {
        if (!templateId) {
            setSelectedWordTemplate(undefined);
            return;
        }
        setSelectedWordTemplate(parseInt(templateId));
    };

    const handleSend = async () => {
        if (!to.trim()) {
            toast.error('Please enter a recipient email address');
            return;
        }

        if (!subject.trim()) {
            toast.error('Please enter a subject');
            return;
        }

        setLoading(true);
        try {
            const request: ComposeEmailRequest = {
                contactId,
                to,
                cc: cc || undefined,
                bcc: bcc || undefined,
                subject,
                body,
                emailTemplateId: selectedEmailTemplate,
                wordTemplateId: selectedWordTemplate,
            };

            await emailService.composeAndSend(request);
            toast.success('Email sent successfully!');
            onClose();
            resetForm();
        } catch (error: any) {
            console.error('Failed to send email:', error);
            toast.error(error.response?.data?.message || 'Failed to send email');
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setTo('');
        setCc('');
        setBcc('');
        setSubject('');
        setBody('');
        setSelectedEmailTemplate(undefined);
        setSelectedWordTemplate(undefined);
        setShowCc(false);
        setShowBcc(false);
    };

    const quillModules = {
        toolbar: [
            [{ header: [1, 2, 3, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ list: 'ordered' }, { list: 'bullet' }],
            [{ color: [] }, { background: [] }],
            ['link'],
            ['clean'],
        ],
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        Compose Email
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {/* Template Selectors */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                📧 Email Template
                            </label>
                            <select
                                value={selectedEmailTemplate || ''}
                                onChange={(e) => handleEmailTemplateChange(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            >
                                <option value="">None</option>
                                {emailTemplates.map((template) => (
                                    <option key={template.id} value={template.id}>
                                        {template.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                📄 Word Template (Auto-attach)
                            </label>
                            <select
                                value={selectedWordTemplate || ''}
                                onChange={(e) => handleWordTemplateChange(e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            >
                                <option value="">None</option>
                                {wordTemplates.map((template) => (
                                    <option key={template.id} value={template.id}>
                                        {template.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* To Field */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            To <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="email"
                            value={to}
                            onChange={(e) => setTo(e.target.value)}
                            placeholder="recipient@example.com"
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            required
                        />
                    </div>

                    {/* CC/BCC Toggle Buttons */}
                    <div className="flex gap-2">
                        {!showCc && (
                            <button
                                onClick={() => setShowCc(true)}
                                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                            >
                                + CC
                            </button>
                        )}
                        {!showBcc && (
                            <button
                                onClick={() => setShowBcc(true)}
                                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                            >
                                + BCC
                            </button>
                        )}
                    </div>

                    {/* CC Field */}
                    {showCc && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">CC</label>
                            <input
                                type="email"
                                value={cc}
                                onChange={(e) => setCc(e.target.value)}
                                placeholder="cc@example.com"
                                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            />
                        </div>
                    )}

                    {/* BCC Field */}
                    {showBcc && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">BCC</label>
                            <input
                                type="email"
                                value={bcc}
                                onChange={(e) => setBcc(e.target.value)}
                                placeholder="bcc@example.com"
                                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            />
                        </div>
                    )}

                    {/* Subject Field */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Subject <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            placeholder="Email subject"
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            required
                        />
                    </div>

                    {/* Rich Text Editor */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Message</label>
                        <div className="border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
                            <Suspense fallback={<div className="h-[300px] bg-gray-50 animate-pulse rounded-lg flex items-center justify-center text-gray-400">Loading editor...</div>}>
                                <ReactQuill
                                    theme="snow"
                                    value={body}
                                    onChange={setBody}
                                    modules={quillModules}
                                    placeholder="Write your email message here..."
                                    className="bg-white dark:bg-gray-700 dark:text-white"
                                    style={{ height: '300px' }}
                                />
                            </Suspense>
                        </div>
                    </div>

                    {/* Attachment Info */}
                    {selectedWordTemplate && (
                        <div className="mt-16 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                            <div className="flex items-center gap-2 text-sm text-blue-800 dark:text-blue-300">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                </svg>
                                <span className="font-medium">
                                    {wordTemplates.find((t) => t.id === selectedWordTemplate)?.name}.docx will be auto-generated and attached
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-end gap-3">
                    <button
                        onClick={onClose}
                        disabled={loading}
                        className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSend}
                        disabled={loading}
                        className="px-6 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 flex items-center gap-2"
                    >
                        {loading ? (
                            <>
                                <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                </svg>
                                Sending...
                            </>
                        ) : (
                            <>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                                Send Email
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default EmailComposerModal;
