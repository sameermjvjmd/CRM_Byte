import React, { useState, useRef, useEffect } from 'react';
import { DocumentEditorContainerComponent, Toolbar } from '@syncfusion/ej2-react-documenteditor';
import { registerLicense } from '@syncfusion/ej2-base';
import { X, Save, FileText, Upload, Download, Edit } from 'lucide-react';
import type { WordTemplate } from '../../api/wordTemplateApi';
import { wordTemplateApi } from '../../api/wordTemplateApi';
import { toast } from 'react-hot-toast';

// Import Syncfusion styles
import '@syncfusion/ej2-base/styles/material.css';
import '@syncfusion/ej2-buttons/styles/material.css';
import '@syncfusion/ej2-inputs/styles/material.css';
import '@syncfusion/ej2-popups/styles/material.css';
import '@syncfusion/ej2-lists/styles/material.css';
import '@syncfusion/ej2-navigations/styles/material.css';
import '@syncfusion/ej2-splitbuttons/styles/material.css';
import '@syncfusion/ej2-dropdowns/styles/material.css';
import '@syncfusion/ej2-react-documenteditor/styles/material.css';

// Register Syncfusion license globally in main.tsx

interface WordTemplateDesignerProps {
    isOpen: boolean;
    onClose: () => void;
    template?: WordTemplate;
    onSave: (blob: Blob, template: WordTemplate) => Promise<void>;
}

const WordTemplateDesigner: React.FC<WordTemplateDesignerProps> = ({ isOpen, onClose, template, onSave }) => {
    const editorRef = useRef<DocumentEditorContainerComponent>(null);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (isOpen && editorRef.current && template?.hasFile) {
            // Load existing template
            loadTemplate();
        }
    }, [isOpen, template]);

    const loadTemplate = async () => {
        if (!template || !editorRef.current) return;

        try {
            const response = await fetch(`/api/WordTemplates/${template.id}/download`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
            });
            const blob = await response.blob();
            const reader = new FileReader();
            reader.onload = (e) => {
                if (e.target && editorRef.current) {
                    editorRef.current.documentEditor.open(e.target.result as string);
                }
            };
            reader.readAsDataURL(blob);
        } catch (error) {
            console.error('Failed to load template:', error);
            toast.error('Failed to load template');
        }
    };

    const insertMergeField = (fieldName: string) => {
        if (editorRef.current) {
            editorRef.current.documentEditor.editor.insertText(`{{${fieldName}}}`);
        }
    };

    const handleSave = async () => {
        if (!editorRef.current || !template) return;

        setIsSaving(true);
        try {
            const blob = await editorRef.current.documentEditor.saveAsBlob('Docx');
            await onSave(blob, template);
            toast.success('Template saved successfully');
            onClose();
        } catch (error) {
            console.error('Failed to save template:', error);
            toast.error('Failed to save template');
        } finally {
            setIsSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-[95vw] h-[90vh] flex flex-col overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-slate-50">
                    <div className="flex items-center gap-4">
                        <FileText className="text-blue-600" size={24} />
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">
                                {template?.name || 'Template Designer'}
                            </h2>
                            <p className="text-sm text-gray-600">Design your Word template with merge fields</p>
                        </div>
                    </div>

                    {/* Merge Fields Helper */}
                    {/* Merge Fields Helper */}
                    {template && template.mergeFields.length > 0 && (
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-600 font-medium">Insert Field:</span>
                            <div className="relative group">
                                <select
                                    onChange={(e) => {
                                        if (e.target.value) {
                                            insertMergeField(e.target.value);
                                            e.target.value = ''; // Reset
                                        }
                                    }}
                                    className="appearance-none pl-3 pr-8 py-1.5 text-sm border border-gray-300 rounded-md bg-white hover:border-blue-500 focus:ring-2 focus:ring-blue-500 cursor-pointer w-48 transition-colors"
                                >
                                    <option value="">Select field...</option>
                                    {template.mergeFields.map((field) => (
                                        <option key={field} value={field}>
                                            {field}
                                        </option>
                                    ))}
                                </select>
                                <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none text-gray-500">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="flex items-center gap-2">
                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                        >
                            <Save size={18} />
                            {isSaving ? 'Saving...' : 'Save Template'}
                        </button>
                        <button
                            onClick={onClose}
                            className="p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100"
                        >
                            <X size={24} />
                        </button>
                    </div>
                </div>

                {/* Document Editor */}
                <div className="flex-1 overflow-hidden">
                    <DocumentEditorContainerComponent
                        ref={editorRef}
                        height="100%"
                        enableToolbar={true}
                        serviceUrl="https://ej2services.syncfusion.com/production/web-services/api/documenteditor/"
                        toolbarItems={[
                            'New',
                            'Open',
                            'Separator',
                            'Undo',
                            'Redo',
                            'Separator',
                            'Image',
                            'Table',
                            'Hyperlink',
                            'Separator',
                            'Header',
                            'Footer',
                            'PageSetup',
                            'PageNumber',
                            'Break',
                            'Separator',
                            'Find',
                            'Separator',
                            'Comments',
                            'TrackChanges',
                            'Separator',
                            'LocalClipboard',
                            'RestrictEditing',
                        ]}
                    />
                </div>
            </div>
        </div>
    );
};

export default WordTemplateDesigner;
