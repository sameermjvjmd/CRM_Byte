import { useState, useEffect } from 'react';
import { X, Save, Plus, Trash2 } from 'lucide-react';
import type { WordTemplate, CreateWordTemplateDto, UpdateWordTemplateDto } from '../../api/wordTemplateApi';

interface WordTemplateModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: CreateWordTemplateDto | UpdateWordTemplateDto) => Promise<void>;
    template?: WordTemplate;
}

const WordTemplateModal: React.FC<WordTemplateModalProps> = ({
    isOpen,
    onClose,
    onSubmit,
    template,
}) => {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        mergeFields: [] as string[],
        isActive: true,
    });
    const [newField, setNewField] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (template) {
            setFormData({
                name: template.name,
                description: template.description,
                mergeFields: [...template.mergeFields],
                isActive: template.isActive,
            });
        } else {
            setFormData({
                name: '',
                description: '',
                mergeFields: [],
                isActive: true,
            });
        }
    }, [template, isOpen]);

    const handleAddField = () => {
        if (newField.trim() && !formData.mergeFields.includes(newField.trim())) {
            setFormData({
                ...formData,
                mergeFields: [...formData.mergeFields, newField.trim()],
            });
            setNewField('');
        }
    };

    const handleRemoveField = (field: string) => {
        setFormData({
            ...formData,
            mergeFields: formData.mergeFields.filter((f) => f !== field),
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await onSubmit(formData);
            onClose();
        } catch (error) {
            console.error('Failed to submit:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
                <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        {template ? 'Edit Template' : 'Create Template'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Template Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                            placeholder="e.g., Sales Proposal Template"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Description
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            rows={3}
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white"
                            placeholder="Describe the purpose of this template..."
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Merge Fields
                        </label>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                            Add fields that will be replaced with contact data (e.g., FirstName, Email, Company)
                        </p>

                        <div className="flex gap-2 mb-3">
                            <div className="relative flex-1">
                                <select
                                    value={newField}
                                    onChange={(e) => setNewField(e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 dark:bg-gray-700 dark:text-white appearance-none"
                                >
                                    <option value="">Select a field to add...</option>
                                    <optgroup label="Contact Fields">
                                        <option value="FirstName">First Name</option>
                                        <option value="LastName">Last Name</option>
                                        <option value="FullName">Full Name</option>
                                        <option value="Email">Email</option>
                                        <option value="Phone">Phone</option>
                                        <option value="JobTitle">Job Title</option>
                                    </optgroup>
                                    <optgroup label="Company Fields">
                                        <option value="Company">Company Name</option>
                                        <option value="CompanyWebsite">Company Website</option>
                                        <option value="CompanyIndustry">Company Industry</option>
                                    </optgroup>
                                    <optgroup label="System Fields">
                                        <option value="CurrentDate">Current Date</option>
                                        <option value="CurrentYear">Current Year</option>
                                    </optgroup>
                                </select>
                                <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-gray-500">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={handleAddField}
                                disabled={!newField}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Plus size={16} />
                                Add
                            </button>
                        </div>

                        {formData.mergeFields.length > 0 && (
                            <div className="space-y-2 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg max-h-48 overflow-y-auto">
                                {formData.mergeFields.map((field, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center justify-between p-2 bg-white dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-700"
                                    >
                                        <span className="font-mono text-sm text-gray-900 dark:text-gray-100">
                                            {`{{${field}}}`}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveField(field)}
                                            className="text-red-600 hover:text-red-700 p-1"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {template && (
                        <div className="flex items-center">
                            <input
                                type="checkbox"
                                id="isActive"
                                checked={formData.isActive}
                                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <label htmlFor="isActive" className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                                Template is active
                            </label>
                        </div>
                    )}
                </form>

                <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3 bg-gray-50 dark:bg-gray-900">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-6 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600 dark:hover:bg-gray-600"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={isSubmitting || !formData.name.trim()}
                        className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 flex items-center gap-2 disabled:opacity-50"
                    >
                        <Save className="w-4 h-4" />
                        {isSubmitting ? 'Saving...' : 'Save Template'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default WordTemplateModal;
