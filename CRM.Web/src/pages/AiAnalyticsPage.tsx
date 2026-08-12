import React, { useState, useRef, useEffect } from 'react';
import {
    Sparkles, Loader2, Send, Table as TableIcon, BarChart3,
    PieChart as PieChartIcon, TrendingUp, Download, Clock,
    RotateCcw, ChevronRight, Database, Users, Building2,
    TrendingDown, Package, Megaphone, CreditCard, Ticket,
    FileText, ShoppingCart, Star, X, Layers
} from 'lucide-react';
import api from '../api/api';
import toast from 'react-hot-toast';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
    ResponsiveContainer, PieChart, Pie, Cell, Legend,
    LineChart, Line, AreaChart, Area
} from 'recharts';

// ─── Types ────────────────────────────────────────────────────────────────────

interface AiMeta {
    title: string;
    summary: string;
    chartSuggestion: 'table' | 'bar' | 'pie' | 'line' | 'kpi';
    chartLabelColumn?: string;
    chartValueColumn?: string;
}

interface ReportData {
    columns: string[];
    rows: Record<string, any>[];
    totalCount: number;
    page: number;
    pageSize: number;
}

interface AiResponse {
    config: { category: string; columns: string[]; filters: any[]; sorting: any; page: number; pageSize: number };
    data: ReportData;
    meta: AiMeta;
}

interface HistoryItem { prompt: string; timestamp: string; category: string; }

// ─── Constants ─────────────────────────────────────────────────────────────────

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#14b8a6', '#f97316', '#84cc16'];

const MODULES = [
    { key: 'Contacts', label: 'Contacts', icon: Users, color: 'bg-blue-500' },
    { key: 'Companies', label: 'Companies', icon: Building2, color: 'bg-indigo-500' },
    { key: 'Opportunities', label: 'Opportunities', icon: TrendingUp, color: 'bg-emerald-500' },
    { key: 'Invoices', label: 'Invoices', icon: FileText, color: 'bg-amber-500' },
    { key: 'Quotes', label: 'Quotes', icon: FileText, color: 'bg-cyan-500' },
    { key: 'Tickets', label: 'Tickets', icon: Ticket, color: 'bg-red-500' },
    { key: 'Products', label: 'Products', icon: Package, color: 'bg-purple-500' },
    { key: 'Campaigns', label: 'Campaigns', icon: Megaphone, color: 'bg-pink-500' },
    { key: 'Payments', label: 'Payments', icon: CreditCard, color: 'bg-green-500' },
    { key: 'Subscriptions', label: 'Subscriptions', icon: Star, color: 'bg-orange-500' },
    { key: 'Activities', label: 'Activities', icon: Layers, color: 'bg-teal-500' },
    { key: 'Users', label: 'Users', icon: Users, color: 'bg-slate-500' },
];

const SUGGESTIONS: Record<string, string[]> = {
    Contacts: [
        'Show all contacts added this month',
        'Contacts by status breakdown',
        'Top contacts by lead score',
        'Contacts without email',
    ],
    Companies: [
        'Show all companies by industry',
        'Top companies by annual revenue',
        'Companies added this year',
    ],
    Opportunities: [
        'Top 10 opportunities by amount',
        'Show open pipeline by stage',
        'Opportunities closing this month',
        'Won deals this quarter',
    ],
    Invoices: [
        'Latest 10 invoices',
        'Overdue invoices',
        'Invoices by status',
        'Paid invoices this month',
    ],
    Quotes: [
        'Latest 5 quotes',
        'Quotes by status',
        'Accepted quotes this month',
    ],
    Tickets: [
        'Open tickets by priority',
        'Unresolved tickets',
        'Tickets assigned to team',
        'Recently created tickets',
    ],
    Products: [
        'Show all active products',
        'Products by category',
        'Top priced products',
    ],
    Campaigns: [
        'Active campaigns',
        'Campaigns by status',
        'Top campaigns by recipients',
        'Email campaigns performance',
    ],
    Payments: [
        'Latest payments received',
        'Payments by method',
        'Total payments this month',
    ],
    Subscriptions: [
        'Active subscriptions',
        'Subscriptions by billing frequency',
        'Expiring subscriptions',
    ],
    Activities: [
        'Activities due today',
        'Completed activities this week',
        'Activities by type',
    ],
    Users: [
        'All active users',
        'Users by role',
        'Recently added users',
    ],
};

// ─── Shimmer Skeleton ──────────────────────────────────────────────────────────

function ShimmerSkeleton() {
    return (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden animate-pulse">
            <div className="p-5 border-b border-slate-100">
                <div className="flex items-center gap-3">
                    <div className="w-32 h-5 bg-slate-200 rounded-lg" />
                    <div className="w-48 h-4 bg-slate-100 rounded-lg" />
                </div>
                <div className="mt-2 w-64 h-3 bg-slate-100 rounded" />
            </div>
            <div className="p-6 space-y-3">
                <div className="h-4 bg-slate-100 rounded w-full" />
                <div className="h-4 bg-slate-100 rounded w-5/6" />
                <div className="h-4 bg-slate-100 rounded w-4/6" />
                <div className="h-4 bg-slate-100 rounded w-5/6" />
                <div className="h-4 bg-slate-100 rounded w-3/6" />
            </div>
        </div>
    );
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────

function KpiCards({ rows, columns }: { rows: Record<string, any>[]; columns: string[] }) {
    if (rows.length === 0) return null;
    const row = rows[0];
    const displayCols = columns.filter(c => c !== 'Id');
    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 p-6">
            {displayCols.map((col) => (
                <div key={col} className="bg-gradient-to-br from-indigo-50 to-white border border-indigo-100 rounded-xl p-4">
                    <p className="text-xs text-slate-500 uppercase tracking-widest font-semibold mb-1">{col}</p>
                    <p className="text-xl font-bold text-slate-900 break-all">{String(row[col] ?? '—')}</p>
                </div>
            ))}
        </div>
    );
}

// ─── Data Table ───────────────────────────────────────────────────────────────

function DataTable({ rows, columns }: { rows: Record<string, any>[]; columns: string[] }) {
    const displayCols = columns.filter(c => c !== 'Id');
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase bg-slate-50/80 border-b border-slate-200">
                    <tr>
                        <th className="px-5 py-3 font-semibold w-10">#</th>
                        {displayCols.map(col => (
                            <th key={col} className="px-5 py-3 font-semibold whitespace-nowrap">{col}</th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row, i) => (
                        <tr key={i} className="border-b border-slate-100 hover:bg-indigo-50/30 transition-colors">
                            <td className="px-5 py-3.5 text-slate-400 text-xs">{i + 1}</td>
                            {displayCols.map(col => {
                                const val = row[col];
                                const isNum = typeof val === 'number';
                                const isBool = typeof val === 'boolean';
                                return (
                                    <td key={col} className="px-5 py-3.5 text-slate-700 whitespace-nowrap">
                                        {isBool ? (
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${val ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'}`}>
                                                {val ? 'Yes' : 'No'}
                                            </span>
                                        ) : isNum ? (
                                            <span className="font-semibold text-slate-800">{val.toLocaleString()}</span>
                                        ) : String(val ?? '—')}
                                    </td>
                                );
                            })}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

export default function AiAnalyticsPage() {
    const [prompt, setPrompt] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<AiResponse | null>(null);
    const [chartType, setChartType] = useState<'table' | 'bar' | 'pie' | 'line' | 'kpi'>('table');
    const [selectedModule, setSelectedModule] = useState<string | null>(null);
    const [history, setHistory] = useState<HistoryItem[]>(() => {
        try { return JSON.parse(localStorage.getItem('ai_query_history') || '[]'); } catch { return []; }
    });
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    }, [prompt]);

    const handleGenerate = async (queryOverride?: string) => {
        const q = (queryOverride ?? prompt).trim();
        if (!q) return;

        setIsLoading(true);
        setResult(null);
        try {
            const response = await api.post<AiResponse>('/AiAnalytics/generate', { prompt: q });
            const res = response.data;
            setResult(res);

            // Use AI's suggested chart type, fallback to smart detection
            const suggested = res.meta?.chartSuggestion ?? 'table';
            setChartType(suggested);

            // Save to history
            const newItem: HistoryItem = {
                prompt: q,
                timestamp: new Date().toLocaleTimeString(),
                category: res.config?.category ?? 'Report',
            };
            const updated = [newItem, ...history.filter(h => h.prompt !== q)].slice(0, 8);
            setHistory(updated);
            localStorage.setItem('ai_query_history', JSON.stringify(updated));

            toast.success('Report generated!', { duration: 2000 });
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed to generate report.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSuggestionClick = (s: string) => {
        setPrompt(s);
        setTimeout(() => handleGenerate(s), 50);
    };

    const exportCsv = () => {
        if (!result) return;
        const cols = result.data.columns.filter(c => c !== 'Id');
        const header = cols.join(',');
        const rows = result.data.rows.map(row =>
            cols.map(c => `"${String(row[c] ?? '').replace(/"/g, '""')}"`).join(',')
        );
        const csv = [header, ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `${result.meta?.title || 'report'}.csv`;
        a.click(); URL.revokeObjectURL(url);
    };

    const renderVisualization = () => {
        if (!result || !result.data || result.data.rows.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                    <Database size={48} className="mb-4 opacity-30" />
                    <p className="font-medium">No records found</p>
                    <p className="text-sm mt-1">Try adjusting your query</p>
                </div>
            );
        }

        const { rows, columns } = result.data;
        const meta = result.meta;

        if (chartType === 'kpi') return <KpiCards rows={rows} columns={columns} />;
        if (chartType === 'table') return <DataTable rows={rows} columns={columns} />;

        // Build chart data
        const labelCol = meta?.chartLabelColumn || columns.find(c => c !== 'Id') || columns[0];
        const valueCol = meta?.chartValueColumn || columns.find(c => {
            const sample = rows[0]?.[c];
            return typeof sample === 'number' && c !== 'Id';
        }) || columns[1];

        const chartData = rows.map(r => ({
            name: String(r[labelCol] ?? 'Unknown').slice(0, 20),
            value: Number(r[valueCol]) || 0,
        })).filter(d => d.name && d.name !== 'Unknown');

        if (chartType === 'bar') return (
            <div className="h-[380px] p-4">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 60 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="name" angle={-35} textAnchor="end" tick={{ fontSize: 11 }} height={70} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <RechartsTooltip contentStyle={{ borderRadius: '10px', fontSize: 13 }} />
                        <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                            {chartData.map((_, i) => (
                                <Cell key={i} fill={COLORS[i % COLORS.length]} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        );

        if (chartType === 'pie') return (
            <div className="h-[380px] p-4">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="48%" outerRadius={130}
                            label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                            labelLine={false}>
                            {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        </Pie>
                        <RechartsTooltip contentStyle={{ borderRadius: '10px', fontSize: 13 }} />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        );

        if (chartType === 'line') return (
            <div className="h-[380px] p-4">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 20, left: 10, bottom: 60 }}>
                        <defs>
                            <linearGradient id="aiGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="name" angle={-35} textAnchor="end" tick={{ fontSize: 11 }} height={70} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <RechartsTooltip contentStyle={{ borderRadius: '10px', fontSize: 13 }} />
                        <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={2.5} fill="url(#aiGrad)" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>
        );

        return <DataTable rows={rows} columns={columns} />;
    };

    const activeSuggestions = selectedModule
        ? SUGGESTIONS[selectedModule] ?? []
        : Object.values(SUGGESTIONS).flat().slice(0, 8);

    return (
        <div className="max-w-6xl mx-auto space-y-6 pb-10">

            {/* ── Header ── */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-violet-700 p-6 text-white shadow-xl">
                <div className="absolute inset-0 opacity-20"
                    style={{ backgroundImage: 'radial-gradient(circle at 80% 20%, white 1px, transparent 1px), radial-gradient(circle at 20% 80%, white 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
                <div className="relative flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                            <Sparkles size={28} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight">AI Analytics</h1>
                            <p className="text-indigo-200 text-sm mt-0.5">Ask anything about your CRM — Gemini generates instant reports</p>
                        </div>
                    </div>
                    <div className="hidden md:flex items-center gap-2 bg-white/10 rounded-xl px-4 py-2 backdrop-blur-sm">
                        <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                        <span className="text-sm font-medium">12 Modules Connected</span>
                    </div>
                </div>

                {/* Module pills */}
                <div className="relative mt-5 flex flex-wrap gap-2">
                    {MODULES.map(m => {
                        const Icon = m.icon;
                        const active = selectedModule === m.key;
                        return (
                            <button
                                key={m.key}
                                onClick={() => setSelectedModule(active ? null : m.key)}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                    active
                                        ? 'bg-white text-indigo-700 shadow-md scale-105'
                                        : 'bg-white/15 text-white hover:bg-white/25'
                                }`}
                            >
                                <Icon size={12} />
                                {m.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* ── Query Input ── */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
                <div className="relative">
                    <textarea
                        ref={textareaRef}
                        rows={1}
                        placeholder={selectedModule
                            ? `Ask about ${selectedModule}… e.g. "${SUGGESTIONS[selectedModule]?.[0]}"`
                            : 'Ask anything… e.g. "Show top 10 opportunities by amount" or "Tickets by priority"'}
                        value={prompt}
                        onChange={e => setPrompt(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleGenerate(); } }}
                        disabled={isLoading}
                        className="w-full resize-none pl-5 pr-16 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 transition-all text-slate-800 placeholder-slate-400 text-sm leading-relaxed overflow-hidden"
                    />
                    <button
                        onClick={() => handleGenerate()}
                        disabled={isLoading || !prompt.trim()}
                        className="absolute right-3 top-3 p-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white rounded-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
                    >
                        {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                    </button>
                </div>

                {/* Suggestion chips */}
                <div className="mt-3 flex flex-wrap gap-2">
                    {activeSuggestions.map((s, i) => (
                        <button
                            key={i}
                            onClick={() => handleSuggestionClick(s)}
                            disabled={isLoading}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-indigo-100 hover:text-indigo-700 text-slate-600 rounded-lg transition-all disabled:opacity-50 border border-transparent hover:border-indigo-200"
                        >
                            <ChevronRight size={11} />
                            {s}
                        </button>
                    ))}
                </div>
            </div>

            {/* ── Loading Skeleton ── */}
            {isLoading && <ShimmerSkeleton />}

            {/* ── Result Card ── */}
            {!isLoading && result && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">

                    {/* Result Header */}
                    <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white">
                        <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold uppercase tracking-wider">
                                    <Sparkles size={10} />
                                    {result.config?.category}
                                </span>
                                <h3 className="font-bold text-slate-900 text-base">{result.meta?.title}</h3>
                            </div>
                            {result.meta?.summary && (
                                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{result.meta.summary}</p>
                            )}
                            <p className="text-xs text-indigo-600 font-semibold mt-1">
                                {result.data.totalCount.toLocaleString()} record{result.data.totalCount !== 1 ? 's' : ''} found
                            </p>
                        </div>

                        {/* Controls */}
                        <div className="flex items-center gap-2 shrink-0">
                            {/* Chart type toggle */}
                            <div className="flex bg-slate-100 p-1 rounded-xl gap-0.5">
                                {([
                                    { t: 'table', Icon: TableIcon, label: 'Table' },
                                    { t: 'bar', Icon: BarChart3, label: 'Bar' },
                                    { t: 'pie', Icon: PieChartIcon, label: 'Pie' },
                                    { t: 'line', Icon: TrendingUp, label: 'Line' },
                                    { t: 'kpi', Icon: Database, label: 'KPI' },
                                ] as const).map(({ t, Icon, label }) => (
                                    <button
                                        key={t}
                                        onClick={() => setChartType(t)}
                                        title={label}
                                        className={`p-1.5 rounded-lg transition-all ${chartType === t
                                            ? 'bg-white shadow text-indigo-600'
                                            : 'text-slate-400 hover:text-slate-700'}`}
                                    >
                                        <Icon size={15} />
                                    </button>
                                ))}
                            </div>

                            {/* Export CSV */}
                            <button
                                onClick={exportCsv}
                                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-emerald-100 hover:text-emerald-700 rounded-xl transition-all border border-transparent hover:border-emerald-200"
                            >
                                <Download size={13} />
                                CSV
                            </button>
                        </div>
                    </div>

                    {/* Visualization */}
                    <div className="min-h-[120px]">
                        {renderVisualization()}
                    </div>

                    {/* Footer pagination hint */}
                    {result.data.totalCount > result.data.pageSize && (
                        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 text-xs text-slate-500">
                            Showing {result.data.pageSize} of {result.data.totalCount.toLocaleString()} records.
                            Refine your query to narrow results.
                        </div>
                    )}
                </div>
            )}

            {/* ── Query History ── */}
            {history.length > 0 && !isLoading && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                            <Clock size={15} className="text-slate-400" />
                            Recent Queries
                        </div>
                        <button
                            onClick={() => { setHistory([]); localStorage.removeItem('ai_query_history'); }}
                            className="text-xs text-slate-400 hover:text-red-500 transition-colors flex items-center gap-1"
                        >
                            <X size={12} /> Clear
                        </button>
                    </div>
                    <div className="space-y-1.5">
                        {history.map((item, i) => (
                            <button
                                key={i}
                                onClick={() => handleSuggestionClick(item.prompt)}
                                disabled={isLoading}
                                className="w-full flex items-center gap-3 px-3 py-2.5 text-left rounded-xl hover:bg-indigo-50 transition-colors group disabled:opacity-50"
                            >
                                <RotateCcw size={13} className="text-slate-300 group-hover:text-indigo-500 transition-colors shrink-0" />
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm text-slate-700 truncate">{item.prompt}</p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <span className="text-xs text-indigo-600 font-medium bg-indigo-50 px-2 py-0.5 rounded-md">
                                        {item.category}
                                    </span>
                                    <span className="text-xs text-slate-400">{item.timestamp}</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
