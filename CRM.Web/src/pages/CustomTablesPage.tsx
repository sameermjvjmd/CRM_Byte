import { useState, useEffect } from 'react';
import { Table, Plus, Edit, Trash2, Database, X, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { customTablesApi, type CustomEntity } from '../api/customTablesApi';
import { toast } from 'react-hot-toast';

const CustomTablesPage = () => {
    const [tables, setTables] = useState<CustomEntity[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newTableName, setNewTableName] = useState('');
    const [newTableDesc, setNewTableDesc] = useState('');
    const [creating, setCreating] = useState(false);

    useEffect(() => {
        fetchTables();
    }, []);

    const fetchTables = async () => {
        try {
            setLoading(true);
            const data = await customTablesApi.getAll();
            setTables(data);
        } catch (error) {
            console.error('Error fetching tables:', error);
            toast.error('Failed to load custom tables');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateTable = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTableName.trim()) return;

        try {
            setCreating(true);
            await customTablesApi.create({
                name: newTableName.toLowerCase().replace(/[^a-z0-9]/g, '_'),
                displayName: newTableName,
                description: newTableDesc
            });
            toast.success('Table created successfully');
            setShowCreateModal(false);
            setNewTableName('');
            setNewTableDesc('');
            fetchTables();
        } catch (error) {
            console.error('Error creating table:', error);
            toast.error('Failed to create table');
        } finally {
            setCreating(false);
        }
    };

    const handleDeleteTable = async (id: number, name: string) => {
        if (!confirm(`Are you sure you want to delete the table "${name}"? All data in this table will be lost forever.`)) return;

        try {
            await customTablesApi.delete(id);
            toast.success('Table deleted successfully');
            fetchTables();
        } catch (error) {
            console.error('Error deleting table:', error);
            toast.error('Failed to delete table');
        }
    };

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Custom Tables</h1>
                    <p className="text-sm text-slate-500 font-bold mt-1">Manage custom data structures</p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg font-bold text-sm uppercase tracking-wide hover:bg-indigo-700 transition-all shadow-md"
                >
                    <Plus size={18} />
                    New Table
                </button>
            </div>

            {/* Tables Grid */}
            {loading ? (
                <div className="flex items-center justify-center p-12">
                    <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                </div>
            ) : tables.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
                    <Table size={48} className="mx-auto text-slate-300 mb-4" />
                    <h3 className="text-lg font-bold text-slate-900 mb-2">No Custom Tables Yet</h3>
                    <p className="text-slate-500 mb-6 max-w-md mx-auto">
                        Create your first custom table to start tracking unique data types for your business.
                    </p>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-bold text-sm uppercase tracking-wide hover:bg-indigo-700 transition-all shadow-md"
                    >
                        Create First Table
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {tables.map((table) => (
                        <div
                            key={table.id}
                            className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition-all group"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="w-12 h-12 rounded-lg bg-indigo-100 flex items-center justify-center group-hover:bg-indigo-600 transition-colors">
                                    <Database size={24} className="text-indigo-600 group-hover:text-white transition-colors" />
                                </div>
                                <div className="flex items-center gap-2">
                                    <Link
                                        to={`/custom-tables/${table.id}`}
                                        className="p-2 hover:bg-slate-100 rounded-lg transition-all text-slate-400 hover:text-indigo-600"
                                        title="View Data"
                                    >
                                        <Table size={18} />
                                    </Link>
                                    <button
                                        onClick={() => handleDeleteTable(table.id, table.displayName)}
                                        className="p-2 hover:bg-red-50 rounded-lg transition-all text-slate-400 hover:text-red-500"
                                        title="Delete Table"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>

                            <h3 className="text-lg font-black text-slate-900 mb-1">{table.displayName}</h3>
                            <p className="text-sm text-slate-500 mb-4 line-clamp-2 h-10">
                                {table.description || 'No description provided.'}
                            </p>

                            <div className="flex items-center gap-4 py-3 border-t border-slate-100 mt-auto">
                                <div className="flex flex-col">
                                    <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Fields</span>
                                    <span className="text-lg font-black text-slate-700">{table.fields?.length || 0}</span>
                                </div>
                                <div className="w-px h-8 bg-slate-200"></div>
                                <div className="flex flex-col">
                                    <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Records</span>
                                    <span className="text-lg font-black text-slate-700">-</span>
                                </div>
                            </div>

                            <Link
                                to={`/custom-tables/${table.id}`}
                                className="mt-4 block w-full py-2 bg-slate-50 text-slate-600 font-bold text-center rounded-lg hover:bg-indigo-50 hover:text-indigo-600 transition-colors text-sm"
                            >
                                View Data
                            </Link>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="font-bold text-lg text-slate-900">Create New Table</h3>
                            <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateTable} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Table Name</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-slate-700"
                                    placeholder="e.g. Asset Management"
                                    value={newTableName}
                                    onChange={e => setNewTableName(e.target.value)}
                                    autoFocus
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Description</label>
                                <textarea
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none h-24 text-sm"
                                    placeholder="What will this table track?"
                                    value={newTableDesc}
                                    onChange={e => setNewTableDesc(e.target.value)}
                                />
                            </div>

                            <div className="pt-2 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-50 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={creating || !newTableName.trim()}
                                    className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                >
                                    {creating && <Loader2 size={16} className="animate-spin" />}
                                    Create Table
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CustomTablesPage;
