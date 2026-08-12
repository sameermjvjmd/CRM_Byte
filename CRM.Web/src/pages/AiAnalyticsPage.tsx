import React, { useState } from 'react';
import { Sparkles, Loader2, Send, Table as TableIcon, BarChart3, PieChart as PieChartIcon } from 'lucide-react';
import api from '../api/api';
import toast from 'react-hot-toast';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip,
    ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import type { ReportResult } from '../types/reporting';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#14b8a6'];

interface AiAnalyticsResponse {
    config: any;
    data: ReportResult;
}

export default function AiAnalyticsPage() {
    const [prompt, setPrompt] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [result, setResult] = useState<AiAnalyticsResponse | null>(null);
    const [preferredChart, setPreferredChart] = useState<'table' | 'bar' | 'pie'>('table');

    const handleGenerate = async () => {
        if (!prompt.trim()) return;

        setIsLoading(true);
        try {
            const response = await api.post('/AiAnalytics/generate', { prompt: prompt.trim() });
            setResult(response.data);
            
            // Auto-detect best chart type based on data shape
            const cols = response.data.config.columns || [];
            if (cols.length === 2 && response.data.data.rows.length > 0) {
                // If 2 columns (e.g., Name and Amount), it's great for a Pie or Bar
                setPreferredChart('bar');
            } else {
                setPreferredChart('table');
            }

            toast.success('Report generated successfully!');
        } catch (error: any) {
            console.error('AI Error:', error);
            toast.error(error.response?.data?.message || 'Failed to generate report.');
        } finally {
            setIsLoading(false);
        }
    };

    const renderChart = () => {
        if (!result || !result.data || result.data.rows.length === 0) return null;

        const data = result.data.rows;
        const columns = result.config.columns || Object.keys(data[0] || {});

        if (preferredChart === 'table') {
            return (
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-200">
                            <tr>
                                {columns.map((col: string) => (
                                    <th key={col} className="px-6 py-3 font-semibold">{col}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((row: any, i: number) => (
                                <tr key={i} className="bg-white border-b border-slate-100 hover:bg-slate-50/50">
                                    {columns.map((col: string) => (
                                        <td key={col} className="px-6 py-4">{String(row[col] ?? '')}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            );
        }

        if (columns.length >= 2) {
            const labelCol = columns[0];
            const valueCol = columns[1];
            
            // Try to parse values as numbers for charting
            const chartData = data.map((d: any) => ({
                name: String(d[labelCol] || 'Unknown'),
                value: Number(d[valueCol]) || 0
            }));

            if (preferredChart === 'bar') {
                return (
                    <div className="h-[400px] w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                <XAxis dataKey="name" angle={-45} textAnchor="end" tick={{fontSize: 11}} height={70} />
                                <YAxis tick={{fontSize: 11}} />
                                <RechartsTooltip contentStyle={{ borderRadius: '8px' }} />
                                <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                );
            }

            if (preferredChart === 'pie') {
                return (
                    <div className="h-[400px] w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={chartData}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={130}
                                    label={({name, percent}) => `${name} (${(percent * 100).toFixed(0)}%)`}
                                >
                                    {chartData.map((entry: any, index: number) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <RechartsTooltip contentStyle={{ borderRadius: '8px' }} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                );
            }
        }

        return <div className="text-center p-8 text-slate-500">Selected chart type is not compatible with this data shape.</div>;
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
                <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
                    <Sparkles size={24} />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">AI Analytics</h1>
                    <p className="text-slate-500 text-sm">Ask Gemini to instantly generate reports and charts from your CRM data.</p>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="e.g., 'Show me top 10 opportunities by amount' or 'Show contacts grouped by state'"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                        className="w-full pl-5 pr-14 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-700"
                        disabled={isLoading}
                    />
                    <button
                        onClick={handleGenerate}
                        disabled={isLoading || !prompt.trim()}
                        className="absolute right-2 top-2 p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
                    </button>
                </div>
            </div>

            {result && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-slate-50/50">
                        <div>
                            <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                                <Sparkles size={16} className="text-indigo-500" />
                                AI Generated Report: {result.config.category}
                            </h3>
                            <p className="text-xs text-slate-500 mt-1">Found {result.data.totalCount} records</p>
                        </div>
                        <div className="flex bg-slate-100 p-1 rounded-lg">
                            <button
                                onClick={() => setPreferredChart('table')}
                                className={`p-1.5 rounded-md transition-colors ${preferredChart === 'table' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                                title="Table View"
                            >
                                <TableIcon size={16} />
                            </button>
                            <button
                                onClick={() => setPreferredChart('bar')}
                                className={`p-1.5 rounded-md transition-colors ${preferredChart === 'bar' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                                title="Bar Chart"
                            >
                                <BarChart3 size={16} />
                            </button>
                            <button
                                onClick={() => setPreferredChart('pie')}
                                className={`p-1.5 rounded-md transition-colors ${preferredChart === 'pie' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
                                title="Pie Chart"
                            >
                                <PieChartIcon size={16} />
                            </button>
                        </div>
                    </div>
                    <div className="p-2">
                        {renderChart()}
                    </div>
                </div>
            )}
        </div>
    );
}
