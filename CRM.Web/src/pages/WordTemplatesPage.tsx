import React, { useState, useEffect } from 'react';
import { Plus, Search, FileText, Edit2, Trash2, Upload, Download, FileCheck, Edit } from 'lucide-react';
import type { WordTemplate, CreateWordTemplateDto, UpdateWordTemplateDto } from '../api/wordTemplateApi';
import { wordTemplateApi } from '../api/wordTemplateApi';
import WordTemplateModal from '../components/documents/WordTemplateModal';
import WordTemplateDesigner from '../components/documents/WordTemplateDesigner';
import { toast } from 'react-hot-toast';

const WordTemplatesPage: React.FC = () => {
    const [templates, setTemplates] = useState<WordTemplate[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState<WordTemplate | undefined>(undefined);
    const [uploadingId, setUploadingId] = useState<number | null>(null);
    const [isDesignerOpen, setIsDesignerOpen] = useState(false);
    const [designerTemplate, setDesignerTemplate] = useState<WordTemplate | undefined>(undefined);

    useEffect(() => {
        fetchTemplates();
    }, []);

    const fetchTemplates = async () => {
        try {
            const data = await wordTemplateApi.getTemplates();
            setTemplates(data);
        } catch (error) {
            console.error('Failed to fetch templates:', error);
            toast.error('Failed to load templates');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = () => {
        setSelectedTemplate(undefined);
        setIsModalOpen(true);
    };

    const handleEdit = (template: WordTemplate) => {
        setSelectedTemplate(template);
        setIsModalOpen(true);
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this template?')) return;

        try {
            await wordTemplateApi.deleteTemplate(id);
            toast.success('Template deleted successfully');
            fetchTemplates();
        } catch (error) {
            console.error('Failed to delete template:', error);
            toast.error('Failed to delete template');
        }
    };

    const handleSubmit = async (data: CreateWordTemplateDto | UpdateWordTemplateDto) => {
        try {
            if (selectedTemplate) {
                await wordTemplateApi.updateTemplate(selectedTemplate.id, data as UpdateWordTemplateDto);
                toast.success('Template updated successfully');
            } else {
                await wordTemplateApi.createTemplate(data as CreateWordTemplateDto);
                toast.success('Template created successfully');
            }
            setIsModalOpen(false);
            fetchTemplates();
        } catch (error) {
            console.error('Failed to save template:', error);
            toast.error('Failed to save template');
        }
    };

    const handleFileUpload = async (templateId: number, file: File) => {
        setUploadingId(templateId);
        try {
            await wordTemplateApi.uploadFile(templateId, file);
            toast.success('Template file uploaded successfully');
            fetchTemplates();
        } catch (error) {
            console.error('Failed to upload file:', error);
            toast.error('Failed to upload template file');
        } finally {
            setUploadingId(null);
        }
    };

    const handleDownload = async (template: WordTemplate) => {
        try {
            await wordTemplateApi.downloadFile(template.id, template.name);
            toast.success('Template downloaded');
        } catch (error) {
            console.error('Failed to download template:', error);
            toast.error('Failed to download template');
        }
    };

    const handleDesignTemplate = (template: WordTemplate) => {
        setDesignerTemplate(template);
        setIsDesignerOpen(true);
    };

    const handleDesignerSave = async (blob: Blob, template: WordTemplate) => {
        const file = new File([blob], `${template.name}.docx`, { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
        await handleFileUpload(template.id, file);
        setIsDesignerOpen(false);
        setDesignerTemplate(undefined);
    };

    const filteredTemplates = templates.filter((template) =>
        template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading templates...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="mb-8">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                            <FileText className="text-primary-600" size={32} />
                            Word Templates
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-2">
                            Manage your Word document templates and merge fields
                        </p>
                    </div>
                    <button
                        onClick={handleCreate}
                        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-600 to-indigo-600 text-white rounded-lg hover:from-primary-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl"
                    >
                        <Plus size={20} />
                        Create Template
                    </button>
                </div>

                <div className="relative">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                        type="text"
                        placeholder="Search templates..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                    />
                </div>
            </div>

            {filteredTemplates.length === 0 ? (
                <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-xl shadow">
                    <FileText className="mx-auto text-gray-400 mb-4" size={64} />
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                        {searchQuery ? 'No templates found' : 'No templates found. Create one to get started!'}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">
                        {searchQuery ? 'Try adjusting your search query.' : 'Word templates help you create consistent documents with merge fields.'}
                    </p>
                    {!searchQuery && (
                        <button
                            onClick={handleCreate}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
                        >
                            <Plus size={20} />
                            Create Your First Template
                        </button>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredTemplates.map((template) => (
                        <div
                            key={template.id}
                            className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-shadow border border-gray-200 dark:border-gray-700"
                        >
                            <div className="p-6">
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                                {template.name}
                                            </h3>
                                            {template.hasFile && (
                                                <FileCheck className="text-green-600" size={18} />
                                            )}
                                        </div>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                                            {template.description}
                                        </p>
                                    </div>
                                    <span
                                        className={`px-2 py-1 text-xs font-semibold rounded-full ${template.isActive
                                            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                            : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                                            }`}
                                    >
                                        {template.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </div>

                                {template.mergeFields.length > 0 && (
                                    <div className="mb-4">
                                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">
                                            Merge Fields:
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {template.mergeFields.slice(0, 3).map((field, idx) => (
                                                <span
                                                    key={idx}
                                                    className="px-2 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs rounded-md font-mono"
                                                >
                                                    {`{{${field}}}`}
                                                </span>
                                            ))}
                                            {template.mergeFields.length > 3 && (
                                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                                    +{template.mergeFields.length - 3} more
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                )}

                                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => handleDesignTemplate(template)}
                                                className="p-2 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/30 rounded-lg transition"
                                                title="Design template in editor"
                                            >
                                                <Edit size={18} />
                                            </button>
                                            {template.hasFile ? (
                                                <button
                                                    onClick={() => handleDownload(template)}
                                                    className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition"
                                                    title="Download template"
                                                >
                                                    <Download size={18} />
                                                </button>
                                            ) : (
                                                <label
                                                    className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30 rounded-lg transition cursor-pointer"
                                                    title="Upload template file"
                                                >
                                                    {uploadingId === template.id ? (
                                                        <div className="animate-spin rounded-full h-[18px] w-[18px] border-2 border-green-600 border-t-transparent"></div>
                                                    ) : (
                                                        <Upload size={18} />
                                                    )}
                                                    <input
                                                        type="file"
                                                        accept=".docx"
                                                        className="hidden"
                                                        onChange={(e) => {
                                                            const file = e.target.files?.[0];
                                                            if (file) handleFileUpload(template.id, file);
                                                        }}
                                                        disabled={uploadingId === template.id}
                                                    />
                                                </label>
                                            )}
                                            <button
                                                onClick={() => handleEdit(template)}
                                                className="p-2 text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition"
                                                title="Edit template metadata"
                                            >
                                                <Edit2 size={18} />
                                            </button>
                                        </div>
                                        <button
                                            onClick={() => handleDelete(template.id)}
                                            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition"
                                            title="Delete template"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <WordTemplateModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleSubmit}
                template={selectedTemplate}
            />

            <WordTemplateDesigner
                isOpen={isDesignerOpen}
                onClose={() => {
                    setIsDesignerOpen(false);
                    setDesignerTemplate(undefined);
                }}
                template={designerTemplate}
                onSave={handleDesignerSave}
            />
        </div>
    );
};

export default WordTemplatesPage;
