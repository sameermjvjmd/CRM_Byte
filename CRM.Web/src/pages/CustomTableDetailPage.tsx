import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { customTablesApi, type CustomEntity, type CustomTableField, type CustomTableRecord } from '../api/customTablesApi';
import { Loader2, Plus, ArrowLeft, Settings, Trash2, Edit, Save, X, MoreVertical } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useConfirm } from '../hooks/useConfirm';

const CustomTableDetailPage = () => {
    const { id } = useParams<{ id: string }>();
    const entityId = parseInt(id || '0');
    const { confirm, ConfirmComponent, close, showLoading } = useConfirm();

    const [entity, setEntity] = useState<CustomEntity | null>(null);
    const [records, setRecords] = useState<CustomTableRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'records' | 'fields'>('records');

    // Field Management State
    const [showFieldModal, setShowFieldModal] = useState(false);
    const [editingField, setEditingField] = useState<CustomTableField | null>(null);
    const [fieldForm, setFieldForm] = useState({
        name: '',
        displayName: '',
        dataType: 'Text',
        isRequired: false,
        options: '',
        defaultValue: ''
    });

    // Record Management State
    const [showRecordModal, setShowRecordModal] = useState(false);
    const [editingRecord, setEditingRecord] = useState<CustomTableRecord | null>(null);
    const [recordForm, setRecordForm] = useState<Record<string, any>>({});

    useEffect(() => {
        if (entityId) {
            fetchData();
        }
    }, [entityId]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [entityData, recordsData] = await Promise.all([
                customTablesApi.getById(entityId),
                customTablesApi.getRecords(entityId)
            ]);
            setEntity(entityData);
            setRecords(recordsData);
        } catch (error) {
            console.error('Error fetching data:', error);
            toast.error('Failed to load table data');
        } finally {
            setLoading(false);
        }
    };

    // --- Field Handlers ---

    const handleSaveField = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = {
                id: editingField ? editingField.id : 0,
                customEntityId: entityId,
                name: fieldForm.name || fieldForm.displayName.toLowerCase().replace(/[^a-z0-9]/g, '_'),
                displayName: fieldForm.displayName,
                dataType: fieldForm.dataType,
                isRequired: fieldForm.isRequired,
                options: fieldForm.options || '',
                defaultValue: fieldForm.defaultValue || '',
                displayOrder: editingField ? editingField.displayOrder : (entity?.fields.length || 0)
            };

            if (editingField) {
                await customTablesApi.updateField(entityId, editingField.id, payload as any);
                toast.success('Field updated');
            } else {
                await customTablesApi.addField(entityId, payload as any);
                toast.success('Field created');
            }
            setShowFieldModal(false);
            setEditingField(null);
            setFieldForm({ name: '', displayName: '', dataType: 'Text', isRequired: false, options: '', defaultValue: '' });
            // Refresh entity to get new fields
            const updatedEntity = await customTablesApi.getById(entityId);
            setEntity(updatedEntity);
        } catch (error) {
            console.error('Error saving field:', error);
            toast.error('Failed to save field');
        }
    };

    const handleDeleteField = async (fieldId: number) => {
        const confirmed = await confirm({
            title: 'Delete Field',
            message: 'Are you sure you want to delete this field? Data in this column will be lost forever.',
            confirmText: 'Delete Field',
            type: 'danger'
        });
        if (!confirmed) return;

        try {
            showLoading();
            await customTablesApi.deleteField(entityId, fieldId);
            toast.success('Field deleted');
            const updatedEntity = await customTablesApi.getById(entityId);
            setEntity(updatedEntity);
        } catch (error) {
            toast.error('Failed to delete field');
        } finally {
            close();
        }
    };

    // --- Record Handlers ---

    const handleSaveRecord = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const json = JSON.stringify(recordForm);
            if (editingRecord) {
                await customTablesApi.updateRecord(entityId, editingRecord.id, json);
                toast.success('Record updated');
            } else {
                await customTablesApi.createRecord(entityId, json);
                toast.success('Record added');
            }
            setShowRecordModal(false);
            setEditingRecord(null);
            setRecordForm({});
            const updatedRecords = await customTablesApi.getRecords(entityId);
            setRecords(updatedRecords);
        } catch (error) {
            console.error('Error saving record:', error);
            toast.error('Failed to save record');
        }
    };

    const handleDeleteRecord = async (recordId: number) => {
        const confirmed = await confirm({
            title: 'Delete Record',
            message: 'Are you sure you want to delete this record? This action cannot be undone.',
            confirmText: 'Delete',
            type: 'danger'
        });
        if (!confirmed) return;

        try {
            showLoading();
            await customTablesApi.deleteRecord(entityId, recordId);
            toast.success('Record deleted');
            setRecords(records.filter(r => r.id !== recordId));
        } catch (error) {
            toast.error('Failed to delete record');
        } finally {
            close();
        }
    };

    const openRecordModal = (record?: CustomTableRecord) => {
        if (record) {
            setEditingRecord(record);
            try {
                setRecordForm(JSON.parse(record.dataJson));
            } catch {
                setRecordForm({});
            }
        } else {
            setEditingRecord(null);
            setRecordForm({});
        }
        setShowRecordModal(true);
    };

    if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-indigo-600" /></div>;
    if (!entity) return <div className="p-6">Table not found</div>;

    return (
        <div className="p-6 md:p-8 space-y-6 bg-slate-50 min-h-screen">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Link to="/custom-tables" className="p-2 hover:bg-white rounded-lg transition-colors text-slate-500 hover:text-indigo-600">
                        <ArrowLeft size={20} />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-black text-slate-900">{entity.displayName}</h1>
                        <p className="text-sm text-slate-500 font-medium">{entity.description}</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => { setActiveTab('fields'); setShowFieldModal(true); }}
                        className="px-4 py-2 bg-white text-slate-700 border border-slate-200 rounded-lg font-bold text-sm hover:bg-slate-50 transition-all shadow-sm flex items-center gap-2"
                    >
                        <Settings size={16} />
                        Configure Fields
                    </button>
                    <button
                        onClick={() => openRecordModal()}
                        className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-bold text-sm hover:bg-indigo-700 transition-all shadow-md flex items-center gap-2"
                    >
                        <Plus size={18} />
                        Add Record
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-200">
                <button
                    onClick={() => setActiveTab('records')}
                    className={`px-6 py-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'records' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    Records ({records.length})
                </button>
                {/* <button 
                    onClick={() => setActiveTab('fields')}
                    className={`px-6 py-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'fields' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    Structure ({entity.fields?.length || 0})
                </button> */}
            </div>

            {activeTab === 'records' && (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
                    {entity.fields && entity.fields.length === 0 ? (
                        <div className="p-12 text-center">
                            <Settings className="mx-auto h-12 w-12 text-slate-300 mb-3" />
                            <h3 className="text-lg font-bold text-slate-900">No Fields Defined</h3>
                            <p className="text-slate-500 mb-6">You need to define what data to track before adding records.</p>
                            <button
                                onClick={() => { setActiveTab('fields'); setShowFieldModal(true); }}
                                className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-bold text-sm hover:bg-indigo-700"
                            >
                                Add First Field
                            </button>
                        </div>
                    ) : (
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200">
                                    {entity.fields.map(field => (
                                        <th key={field.id} className="px-6 py-4 text-xs font-bold text-slate-500 uppercase whitespace-nowrap">
                                            {field.displayName}
                                        </th>
                                    ))}
                                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {records.length === 0 ? (
                                    <tr>
                                        <td colSpan={entity.fields.length + 1} className="p-8 text-center text-slate-500">No records found.</td>
                                    </tr>
                                ) : (
                                    records.map(record => {
                                        const data = JSON.parse(record.dataJson || '{}');
                                        return (
                                            <tr key={record.id} className="hover:bg-slate-50 transition-colors group">
                                                {entity.fields.map(field => (
                                                    <td key={field.id} className="px-6 py-4 text-sm text-slate-700 whitespace-nowrap">
                                                        {data[field.name] || '-'}
                                                    </td>
                                                ))}
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button onClick={() => openRecordModal(record)} className="p-1.5 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded">
                                                            <Edit size={16} />
                                                        </button>
                                                        <button onClick={() => handleDeleteRecord(record.id)} className="p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-600 rounded">
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            )}

            {/* Field Modal */}
            {showFieldModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="font-bold text-lg text-slate-900">{editingField ? 'Edit Field' : 'Add New Field'}</h3>
                            <button onClick={() => setShowFieldModal(false)}><X size={20} className="text-slate-400" /></button>
                        </div>
                        <form onSubmit={handleSaveField} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Display Name</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                    value={fieldForm.displayName}
                                    onChange={e => setFieldForm({ ...fieldForm, displayName: e.target.value })}
                                    placeholder="e.g. Purchase Date"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Data Type</label>
                                <select
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                                    value={fieldForm.dataType}
                                    onChange={e => setFieldForm({ ...fieldForm, dataType: e.target.value as any })}
                                >
                                    <option value="Text">Text</option>
                                    <option value="Number">Number</option>
                                    <option value="Date">Date</option>
                                    <option value="Currency">Currency</option>
                                    <option value="Select">Dropdown Select</option>
                                </select>
                            </div>
                            {(fieldForm.dataType === 'Select') && (
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Options (comma separated)</label>
                                    <input
                                        type="text"
                                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                        value={fieldForm.options}
                                        onChange={e => setFieldForm({ ...fieldForm, options: e.target.value })}
                                        placeholder="Option 1, Option 2, Option 3"
                                    />
                                </div>
                            )}
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Default Value</label>
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                    value={fieldForm.defaultValue}
                                    onChange={e => setFieldForm({ ...fieldForm, defaultValue: e.target.value })}
                                    placeholder="Optional"
                                />
                            </div>
                            <div className="flex items-center gap-2 pt-2">
                                <input
                                    type="checkbox"
                                    id="isRequired"
                                    checked={fieldForm.isRequired}
                                    onChange={e => setFieldForm({ ...fieldForm, isRequired: e.target.checked })}
                                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                />
                                <label htmlFor="isRequired" className="text-sm font-bold text-slate-700">Required Field</label>
                            </div>
                            <button type="submit" className="w-full py-2.5 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 mt-4">
                                Save Field
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Record Modal */}
            {showRecordModal && entity?.fields && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden max-h-[90vh] overflow-y-auto">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="font-bold text-lg text-slate-900">{editingRecord ? 'Edit Record' : 'New Record'}</h3>
                            <button onClick={() => setShowRecordModal(false)}><X size={20} className="text-slate-400" /></button>
                        </div>
                        <form onSubmit={handleSaveRecord} className="p-6 space-y-4">
                            {entity.fields.map(field => (
                                <div key={field.id}>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                                        {field.displayName} {field.isRequired && <span className="text-red-500">*</span>}
                                    </label>

                                    {field.dataType === 'Select' ? (
                                        <select
                                            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                                            value={recordForm[field.name] || ''}
                                            onChange={e => setRecordForm({ ...recordForm, [field.name]: e.target.value })}
                                            required={field.isRequired}
                                        >
                                            <option value="">Select...</option>
                                            {field.options?.split(',').map(opt => (
                                                <option key={opt.trim()} value={opt.trim()}>{opt.trim()}</option>
                                            ))}
                                        </select>
                                    ) : field.dataType === 'Date' ? (
                                        <input
                                            type="date"
                                            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                            value={recordForm[field.name] ? new Date(recordForm[field.name]).toISOString().split('T')[0] : ''}
                                            onChange={e => setRecordForm({ ...recordForm, [field.name]: e.target.value })}
                                            required={field.isRequired}
                                        />
                                    ) : (
                                        <input
                                            type={field.dataType === 'Number' || field.dataType === 'Currency' ? 'number' : 'text'}
                                            className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                            value={recordForm[field.name] || ''}
                                            onChange={e => setRecordForm({ ...recordForm, [field.name]: e.target.value })}
                                            required={field.isRequired}
                                        />
                                    )}
                                </div>
                            ))}
                            <button type="submit" className="w-full py-2.5 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 mt-4">
                                Save Record
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {ConfirmComponent}
        </div>
    );
};

export default CustomTableDetailPage;
