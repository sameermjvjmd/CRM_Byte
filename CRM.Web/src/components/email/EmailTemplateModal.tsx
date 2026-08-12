import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { X, Save, Code, Layout } from 'lucide-react';
import type { EmailTemplate, CreateEmailTemplateDto, UpdateEmailTemplateDto } from '../../api/emailApi';
import VisualEmailBuilder from '../marketing/VisualEmailBuilder';

interface EmailTemplateModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: CreateEmailTemplateDto | UpdateEmailTemplateDto) => Promise<void>;
    template?: EmailTemplate;
}

const EmailTemplateModal: React.FC<EmailTemplateModalProps> = ({
    isOpen,
    onClose,
    onSubmit,
    template,
}) => {
    const [editorMode, setEditorMode] = useState<'code' | 'visual'>('code');
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
        setValue,
        watch
    } = useForm<CreateEmailTemplateDto & { isActive?: boolean, designJson?: string }>();

    useEffect(() => {
        if (template) {
            setValue('name', template.name);
            setValue('subject', template.subject);
            setValue('body', template.body);
            setValue('category', template.category || 'General');
            setValue('isActive', template.isActive);
            setValue('designJson', template.designJson);

            if (template.designJson) {
                setEditorMode('visual');
            }
        } else {
            reset({
                name: '',
                subject: '',
                body: '',
                category: 'General',
                isActive: true,
                designJson: ''
            });
            setEditorMode('code');
        }
    }, [template, setValue, reset, isOpen]);

    const handleVisualSave = (html: string, json: string) => {
        setValue('body', html);
        setValue('designJson', json);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
            <div className={`bg-white rounded-2xl shadow-2xl w-full ${editorMode === 'visual' ? 'max-w-6xl h-[90vh]' : 'max-w-2xl max-h-[90vh]'} overflow-hidden flex flex-col transition-all duration-300 border border-slate-100`}>
                
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 bg-white text-slate-900 border-b border-slate-200">
                    <div className="flex items-center gap-4">
                        <h2 className="text-lg font-black tracking-tight text-slate-900">
                            {template ? 'Edit Template' : 'Create Email Template'}
                        </h2>
                        <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
                            <button
                                type="button"
                                onClick={() => setEditorMode('code')}
                                className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-md flex items-center gap-1.5 transition-all ${editorMode === 'code' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                            >
                                <Code size={13} /> Code
                            </button>
                            <button
                                type="button"
                                onClick={() => setEditorMode('visual')}
                                className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-md flex items-center gap-1.5 transition-all ${editorMode === 'visual' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                            >
                                <Layout size={13} /> Visual
                            </button>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-hidden flex flex-col bg-white">
                    {/* Top Inputs: Name & Subject */}
                    <div className="p-6 space-y-4 border-b border-slate-100 bg-slate-50/50 flex-shrink-0">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                                    Template Name *
                                </label>
                                <input
                                    {...register('name', { required: 'Name is required' })}
                                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
                                    placeholder="e.g. Welcome Email"
                                />
                                {errors.name && (
                                    <p className="text-red-500 text-xs font-bold mt-1">{errors.name.message}</p>
                                )}
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                                    Subject Line *
                                </label>
                                <input
                                    {...register('subject', { required: 'Subject is required' })}
                                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400"
                                    placeholder="e.g. Welcome to {{CompanyName}}!"
                                />
                                {errors.subject && (
                                    <p className="text-red-500 text-xs font-bold mt-1">{errors.subject.message}</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Editor Content Area */}
                    <div className="flex-1 overflow-y-auto p-6 bg-white">
                        {editorMode === 'code' ? (
                            <div className="space-y-4 h-full flex flex-col">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                                        Category
                                    </label>
                                    <input
                                        {...register('category')}
                                        className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 font-medium focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-400"
                                        placeholder="e.g. General, Marketing, Onboarding"
                                    />
                                </div>
                                <div className="flex-1 flex flex-col">
                                    <div className="flex items-center justify-between mb-1.5">
                                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                                            Body (HTML) *
                                        </label>
                                        <span className="text-[11px] font-medium text-slate-400">
                                            Use <code className="bg-slate-100 px-1 py-0.5 rounded text-indigo-600">{`{{FirstName}}`}</code> for dynamic tags
                                        </span>
                                    </div>
                                    <textarea
                                        {...register('body', { required: 'Body is required' })}
                                        rows={10}
                                        className="w-full flex-1 px-4 py-3 bg-slate-50 text-slate-800 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-xs leading-relaxed transition-all"
                                        placeholder="<html><body><h1>Hello {{FirstName}}</h1></body></html>"
                                    />
                                    {errors.body && (
                                        <p className="text-red-500 text-xs font-bold mt-1">{errors.body.message}</p>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="h-full">
                                <VisualEmailBuilder
                                    initialData={watch('designJson')}
                                    onSave={handleVisualSave}
                                />
                                <input type="hidden" {...register('body')} />
                                <input type="hidden" {...register('designJson')} />
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="px-6 py-4 border-t border-slate-100 flex justify-between items-center bg-slate-50 flex-shrink-0">
                        <div className="flex items-center space-x-2">
                            {template && (
                                <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        {...register('isActive')}
                                        className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                                    />
                                    Active Template
                                </label>
                            )}
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 text-xs font-bold text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors uppercase tracking-wider"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-md transition-all flex items-center gap-2 uppercase tracking-wider disabled:opacity-50"
                            >
                                <Save className="w-4 h-4" />
                                {isSubmitting ? 'Saving...' : 'Save Template'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EmailTemplateModal;
