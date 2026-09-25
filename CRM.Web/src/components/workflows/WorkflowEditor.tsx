import { useState, useEffect } from 'react';
import {
    X, Save, Plus, Trash2, ChevronRight, Zap,
    Filter, Mail, CheckSquare, Bell, Globe,
    Calendar, Edit, Play
} from 'lucide-react';
import api from '../../api/api';

// Types
export interface WorkflowRule {
    id?: number;
    name: string;
    description?: string;
    isActive: boolean;
    triggerType: string;
    entityType: string;
    triggerConditions?: string;
    actionType: string;
    actionParameters?: string;
    priority: number;
    delayMinutes: number;
}

interface WorkflowEditorProps {
    workflow?: WorkflowRule | null;
    onClose: () => void;
    onSuccess: () => void;
}

// Configuration Constants
const ENTITY_Types = [
    { value: 'Contact', label: 'Contact' },
    { value: 'Company', label: 'Company' },
    { value: 'Opportunity', label: 'Opportunity' },
    { value: 'Quote', label: 'Quote' },
    { value: 'Activity', label: 'Activity' }
];

const TRIGGER_TYPES = [
    { value: 'OnRecordCreate', label: 'Record Created' },
    { value: 'OnRecordUpdate', label: 'Record Updated' },
    { value: 'OnFieldChange', label: 'Field Changed' },
    { value: 'OnStageChange', label: 'Stage Changed' },
    { value: 'OnSchedule', label: 'Schedule (Time-based)' }
];

const ACTION_TYPES = [
    { value: 'SendEmail', label: 'Send Email' },
    { value: 'CreateTask', label: 'Create Task' },
    { value: 'UpdateField', label: 'Update Field' },
    { value: 'SendNotification', label: 'Send Notification' },
    { value: 'Webhook', label: 'Call Webhook' }
];

const OPERATORS = [
    { value: 'equals', label: 'Equals' },
    { value: 'notEquals', label: 'Not Equals' },
    { value: 'contains', label: 'Contains' },
    { value: 'greaterThan', label: 'Greater Than' },
    { value: 'lessThan', label: 'Less Than' },
    { value: 'startsWith', label: 'Starts With' }
];

const WorkflowEditor = ({ workflow, onClose, onSuccess }: WorkflowEditorProps) => {
    const [formData, setFormData] = useState<WorkflowRule>({
        name: '',
        description: '',
        isActive: true,
        triggerType: 'OnRecordCreate',
        entityType: 'Contact',
        triggerConditions: '[]',
        actionType: 'SendEmail',
        actionParameters: '{}',
        priority: 0,
        delayMinutes: 0,
        ...workflow
    });

    const [conditions, setConditions] = useState<any[]>([]);
    const [actionParams, setActionParams] = useState<any>({});
    const [loading, setLoading] = useState(false);

    // Initialize state from props
    useEffect(() => {
        if (workflow) {
            try {
                const parsedConditions = JSON.parse(workflow.triggerConditions || '[]');
                setConditions(Array.isArray(parsedConditions) ? parsedConditions : (parsedConditions.conditions || []));
            } catch { setConditions([]); }

            try {
                setActionParams(JSON.parse(workflow.actionParameters || '{}'));
            } catch { setActionParams({}); }
        }
    }, [workflow]);

    // Condition Management
    const addCondition = () => {
        setConditions([...conditions, { field: '', operator: 'equals', value: '' }]);
    };

    const updateCondition = (index: number, field: string, val: string) => {
        const newConditions = [...conditions];
        newConditions[index] = { ...newConditions[index], [field]: val };
        setConditions(newConditions);
    };

    const removeCondition = (index: number) => {
        setConditions(conditions.filter((_, i) => i !== index));
    };

    // Action Params Management
    const updateActionParam = (key: string, value: string) => {
        setActionParams({ ...actionParams, [key]: value });
    };

    const handleSubmit = async () => {
        if (!formData.name) return alert('Please enter a workflow name');

        setLoading(true);
        try {
            const payload = {
                ...formData,
                triggerConditions: JSON.stringify(conditions),
                actionParameters: JSON.stringify(actionParams)
            };

            if (formData.id) {
                await api.put(`/workflows/${formData.id}`, payload);
            } else {
                await api.post('/workflows', payload);
            }
            onSuccess();
        } catch (error: any) {
            console.error('Save failed', error);
            alert('Failed to save workflow');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl w-full max-w-5xl h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-white z-10">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">
                            {workflow ? 'Edit Workflow' : 'Create Automation'}
                        </h2>
                        <p className="text-sm text-slate-500">Configure triggers, conditions, and actions</p>
                    </div>
                    <div className="flex gap-3">
                        <button onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium transition-colors">
                            Cancel
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 transition-all shadow-lg shadow-indigo-100"
                        >
                            {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Save size={18} />}
                            Save Workflow
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto bg-slate-50/50 p-8">
                    <div className="max-w-4xl mx-auto space-y-8">

                        {/* 1. Basic Info */}
                        <section className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                            <div className="grid grid-cols-3 gap-6">
                                <div className="col-span-2">
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Workflow Name</label>
                                    <input
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-4 py-2.5 border border-slate-200 rounded-lg font-bold text-lg focus:ring-2 focus:ring-indigo-500"
                                        placeholder="e.g. Email New Lead"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Status</label>
                                    <div className="flex items-center gap-3 px-4 py-2.5 border border-slate-200 rounded-lg bg-slate-50">
                                        <div className={`w-3 h-3 rounded-full ${formData.isActive ? 'bg-green-500' : 'bg-slate-400'}`} />
                                        <select
                                            value={formData.isActive ? 'true' : 'false'}
                                            onChange={e => setFormData({ ...formData, isActive: e.target.value === 'true' })}
                                            className="bg-transparent border-none p-0 font-medium text-slate-700 focus:ring-0 w-full cursor-pointer"
                                        >
                                            <option value="true">Active</option>
                                            <option value="false">Inactive</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* 2. Trigger */}
                        <section className="relative">
                            <div className="absolute left-8 -top-8 bottom-0 w-0.5 bg-slate-200 -z-10" />
                            <div className="flex items-start gap-4">
                                <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200 shrink-0 z-10">
                                    <Zap size={32} />
                                </div>
                                <div className="flex-1 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                    <h3 className="text-lg font-bold text-slate-800 mb-4">When this happens...</h3>
                                    <div className="grid grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Target Entity</label>
                                            <select
                                                value={formData.entityType}
                                                onChange={e => setFormData({ ...formData, entityType: e.target.value })}
                                                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg font-medium focus:ring-2 focus:ring-indigo-500"
                                            >
                                                {ENTITY_Types.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Trigger Event</label>
                                            <select
                                                value={formData.triggerType}
                                                onChange={e => setFormData({ ...formData, triggerType: e.target.value })}
                                                className="w-full px-4 py-2.5 border border-slate-200 rounded-lg font-medium focus:ring-2 focus:ring-indigo-500"
                                            >
                                                {TRIGGER_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                                            </select>
                                        </div>
                                    </div>

                                    {/* Conditions */}
                                    <div className="mt-6 pt-6 border-t border-slate-100">
                                        <div className="flex justify-between items-center mb-4">
                                            <label className="text-xs font-bold text-slate-500 uppercase">Conditions (Optional)</label>
                                            <button onClick={addCondition} className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1">
                                                <Plus size={14} /> Add Condition
                                            </button>
                                        </div>

                                        <div className="space-y-3">
                                            {conditions.length === 0 && (
                                                <div className="text-sm text-slate-400 italic">No conditions set. Workflow will run for all events.</div>
                                            )}
                                            {conditions.map((cond, idx) => (
                                                <div key={idx} className="flex gap-3 items-center">
                                                    <input
                                                        placeholder="Field (e.g. Status)"
                                                        value={cond.field}
                                                        onChange={e => updateCondition(idx, 'field', e.target.value)}
                                                        className="flex-1 px-3 py-2 border border-slate-200 rounded-md text-sm"
                                                    />
                                                    <select
                                                        value={cond.operator}
                                                        onChange={e => updateCondition(idx, 'operator', e.target.value)}
                                                        className="w-32 px-3 py-2 border border-slate-200 rounded-md text-sm"
                                                    >
                                                        {OPERATORS.map(op => <option key={op.value} value={op.value}>{op.label}</option>)}
                                                    </select>
                                                    <input
                                                        placeholder="Value"
                                                        value={cond.value}
                                                        onChange={e => updateCondition(idx, 'value', e.target.value)}
                                                        className="flex-1 px-3 py-2 border border-slate-200 rounded-md text-sm"
                                                    />
                                                    <button onClick={() => removeCondition(idx)} className="text-slate-400 hover:text-red-500">
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* 3. Action */}
                        <section className="relative">
                            <div className="flex items-start gap-4">
                                <div className="w-16 h-16 rounded-2xl bg-emerald-600 flex items-center justify-center text-white shadow-lg shadow-emerald-200 shrink-0 z-10">
                                    <Play size={32} />
                                </div>
                                <div className="flex-1 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                                    <h3 className="text-lg font-bold text-slate-800 mb-4">Then do this...</h3>

                                    <div className="mb-6">
                                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Action Type</label>
                                        <select
                                            value={formData.actionType}
                                            onChange={e => setFormData({ ...formData, actionType: e.target.value })}
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-lg font-medium focus:ring-2 focus:ring-emerald-500"
                                        >
                                            {ACTION_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                                        </select>
                                    </div>

                                    {/* Action Specific Fields */}
                                    <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-4">
                                        {formData.actionType === 'SendEmail' && (
                                            <>
                                                <div>
                                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Recipient</label>
                                                    <input
                                                        placeholder="e.g. {Contact.Email} or specific@email.com"
                                                        value={actionParams.to || ''}
                                                        onChange={e => updateActionParam('to', e.target.value)}
                                                        className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm"
                                                    />
                                                    <p className="text-xs text-slate-400 mt-1">Use {'{Contact.Email}'} for dynamic values</p>
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Subject</label>
                                                    <input
                                                        value={actionParams.subject || ''}
                                                        onChange={e => updateActionParam('subject', e.target.value)}
                                                        className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Body</label>
                                                    <textarea
                                                        value={actionParams.body || ''}
                                                        onChange={e => updateActionParam('body', e.target.value)}
                                                        rows={4}
                                                        className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm"
                                                    />
                                                </div>
                                            </>
                                        )}

                                        {formData.actionType === 'CreateTask' && (
                                            <>
                                                <div>
                                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Task Title</label>
                                                    <input
                                                        value={actionParams.title || ''}
                                                        onChange={e => updateActionParam('title', e.target.value)}
                                                        className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Priority</label>
                                                    <select
                                                        value={actionParams.priority || 'Medium'}
                                                        onChange={e => updateActionParam('priority', e.target.value)}
                                                        className="w-full px-3 py-2 border border-slate-200 rounded-md text-sm"
                                                    >
                                                        <option>Low</option>
                                                        <option>Medium</option>
                                                        <option>High</option>
                                                    </select>
                                                </div>
                                            </>
                                        )}

                                        {(formData.actionType !== 'SendEmail' && formData.actionType !== 'CreateTask') && (
                                            <div className="text-center text-sm text-slate-400 py-4">
                                                Configurable parameters coming soon for this action type.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </section>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default WorkflowEditor;
