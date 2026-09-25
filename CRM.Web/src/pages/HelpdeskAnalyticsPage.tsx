import { useState, useEffect, type ReactNode } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';
import {
    Clock, ListTodo, CheckCircle2, AlertCircle,
    Loader2, Users, TrendingUp, BarChart2
} from 'lucide-react';
import api from '../api/api';

interface HelpdeskStats {
    totalTickets: number;
    openTickets: number;
    resolvedTickets: number;
    pendingTickets: number;
    avgResolutionTimeHours: number;
    resolutionRate: number;
}

interface StatusData {
    status: string;
    count: number;
    [key: string]: string | number;
}

interface PriorityData {
    priority: string;
    count: number;
    [key: string]: string | number;
}

interface AgentData {
    agent: string;
    count: number;
    [key: string]: string | number;
}

interface TrendData {
    date: string;
    count: number;
    [key: string]: string | number;
}

const STATUS_COLORS: Record<string, string> = {
    'Open': '#3b82f6',
    'Pending': '#f59e0b',
    'Resolved': '#10b981',
    'Closed': '#94a3b8'
};

const PRIORITY_COLORS: Record<string, string> = {
    'Low': '#94a3b8',
    'Medium': '#3b82f6',
    'High': '#f97316',
    'Urgent': '#ef4444'
};

const HelpdeskAnalyticsPage = () => {
    const [stats, setStats] = useState<HelpdeskStats | null>(null);
    const [statusData, setStatusData] = useState<StatusData[]>([]);
    const [priorityData, setPriorityData] = useState<PriorityData[]>([]);
    const [agentData, setAgentData] = useState<AgentData[]>([]);
    const [trendData, setTrendData] = useState<TrendData[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            const [statsRes, statusRes, priorityRes, agentRes, trendRes] = await Promise.all([
                api.get('/helpdeskanalytics/stats'),
                api.get('/helpdeskanalytics/by-status'),
                api.get('/helpdeskanalytics/by-priority'),
                api.get('/helpdeskanalytics/by-agent'),
                api.get('/helpdeskanalytics/resolution-trends')
            ]);
            setStats(statsRes.data);
            setStatusData(statusRes.data);
            setPriorityData(priorityRes.data);
            setAgentData(agentRes.data);
            setTrendData(trendRes.data);
        } catch (error) {
            console.error('Error fetching helpdesk analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center min-h-[500px]">
                <div className="flex flex-col items-center gap-2">
                    <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
                    <p className="text-sm font-medium text-slate-500">Loading analytics...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 bg-slate-50/50 min-h-full">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-2xl font-black text-slate-800 tracking-tight">Helpdesk Analytics</h1>
                    <p className="text-sm text-slate-500 mt-1">Monitor support performance and ticket trends</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <StatCard
                        icon={<ListTodo className="text-blue-500" />}
                        title="Total Tickets"
                        value={stats?.totalTickets.toString() || '0'}
                        subtitle={`${stats?.openTickets || 0} Open, ${stats?.pendingTickets || 0} Pending`}
                        color="blue"
                    />
                    <StatCard
                        icon={<CheckCircle2 className="text-emerald-500" />}
                        title="Resolution Rate"
                        value={`${stats?.resolutionRate || 0}%`}
                        subtitle={`${stats?.resolvedTickets || 0} Tickets Resolved`}
                        color="emerald"
                    />
                    <StatCard
                        icon={<Clock className="text-indigo-500" />}
                        title="Avg Resolution"
                        value={`${stats?.avgResolutionTimeHours || 0}h`}
                        subtitle="From creation to resolved"
                        color="indigo"
                    />
                    <StatCard
                        icon={<TrendingUp className="text-orange-500" />}
                        title="Trend (30d)"
                        value={trendData.reduce((acc, curr) => acc + curr.count, 0).toString()}
                        subtitle="Resolved in last 30 days"
                        color="orange"
                    />
                </div>

                {/* Charts Row 1 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    {/* Status Distribution */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                        <h3 className="font-bold text-slate-800 mb-4">Tickets by Status</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={statusData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={5}
                                    dataKey="count"
                                    nameKey="status"
                                    label={({ name, percent }: any) => `${name} (${((percent || 0) * 100).toFixed(0)}%)`}
                                >
                                    {statusData.map((entry, index) => (
                                        <Cell key={index} fill={STATUS_COLORS[entry.status] || '#94a3b8'} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Priority Distribution */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                        <h3 className="font-bold text-slate-800 mb-4">Tickets by Priority</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={priorityData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="priority" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                                    {priorityData.map((entry, index) => (
                                        <Cell key={index} fill={PRIORITY_COLORS[entry.priority] || '#6366f1'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Charts Row 2 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    {/* Agent Performance */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                        <h3 className="font-bold text-slate-800 mb-4">Tickets by Agent</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={agentData} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis type="number" />
                                <YAxis dataKey="agent" type="category" width={100} tick={{ fontSize: 11 }} />
                                <Tooltip />
                                <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Resolution Trend */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
                        <h3 className="font-bold text-slate-800 mb-4">Resolution Trend (Last 30 Days)</h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={trendData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                                <YAxis />
                                <Tooltip />
                                <Line
                                    type="monotone"
                                    dataKey="count"
                                    stroke="#10b981"
                                    strokeWidth={3}
                                    dot={{ r: 4, fill: '#10b981' }}
                                    name="Resolved"
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

interface StatCardProps {
    icon: ReactNode;
    title: string;
    value: string;
    subtitle: string;
    color: string;
}

const StatCard = ({ icon, title, value, subtitle, color }: StatCardProps) => (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between mb-3">
            <div className={`p-2 rounded-lg bg-${color}-50`}>
                {icon}
            </div>
        </div>
        <div className="text-2xl font-black text-slate-800">{value}</div>
        <div className="text-xs font-bold text-slate-400 uppercase tracking-wide mt-1">{title}</div>
        <div className="text-sm text-slate-500 mt-2">{subtitle}</div>
    </div>
);

export default HelpdeskAnalyticsPage;
