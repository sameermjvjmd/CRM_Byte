import React, { useState, useEffect } from 'react';
import { 
    Sparkles, TrendingUp, AlertTriangle, ShieldAlert, CheckCircle2, 
    PhoneCall, Mail, Tag, RefreshCw, ArrowUpRight, DollarSign, Brain, Target, Flame 
} from 'lucide-react';
import { aiIntelligenceApi, type AIDashboardData } from '../api/aiIntelligenceApi';
import toast from 'react-hot-toast';

export default function AIIntelligencePage() {
    const [data, setData] = useState<AIDashboardData | null>(null);
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        try {
            setLoading(true);
            const res = await aiIntelligenceApi.getDashboard();
            setData(res);
        } catch (err: any) {
            toast.error('Failed to load AI Intelligence data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const formatCurrency = (val: number, symbol = '₹') => {
        return `${symbol}${val.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
    };

    const handleExecuteAction = (type: string, title: string) => {
        toast.success(`Action initiated: ${type} for "${title}"`);
    };

    return (
        <div className="p-6 bg-slate-50 min-h-screen space-y-6">
            
            {/* Header / Hero Banner */}
            <div className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 text-white rounded-2xl p-8 shadow-xl relative overflow-hidden">
                <div className="absolute right-0 top-0 bottom-0 opacity-10 flex items-center pr-12 pointer-events-none">
                    <Brain size={260} />
                </div>
                <div className="relative z-10 max-w-3xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-indigo-200 text-xs font-bold uppercase tracking-wider mb-4 border border-white/10">
                        <Sparkles size={14} className="text-amber-300" /> Relavo AI Intelligence Core
                    </div>
                    <h1 className="text-3xl font-black tracking-tight text-white mb-2">
                        Predictive Sales & Customer Intelligence
                    </h1>
                    <p className="text-indigo-100 text-sm leading-relaxed">
                        Real-time AI machine learning engine that calculates deal win probability, forecasts risk-adjusted pipeline revenue, suggests next best actions, and flags customer churn risks automatically.
                    </p>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center items-center py-20">
                    <RefreshCw className="w-10 h-10 text-indigo-600 animate-spin" />
                </div>
            ) : data ? (
                <>
                    {/* Top KPI Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                        
                        {/* KPI 1 */}
                        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                            <div className="flex items-center justify-between text-slate-500 mb-2">
                                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Nominal Pipeline</span>
                                <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600"><DollarSign size={18} /></div>
                            </div>
                            <div>
                                <div className="text-2xl font-black text-slate-900">{formatCurrency(data.nominalPipelineTotal)}</div>
                                <p className="text-xs text-slate-500 mt-1 font-medium">{data.totalOpenDeals} Active Sales Deals</p>
                            </div>
                        </div>

                        {/* KPI 2 */}
                        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                            <div className="flex items-center justify-between text-slate-500 mb-2">
                                <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Risk-Adjusted Pipeline</span>
                                <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600"><TrendingUp size={18} /></div>
                            </div>
                            <div>
                                <div className="text-2xl font-black text-emerald-700">{formatCurrency(data.riskAdjustedPipelineTotal)}</div>
                                <p className="text-xs text-emerald-600 mt-1 font-semibold">Real AI Win-Weighted Forecast</p>
                            </div>
                        </div>

                        {/* KPI 3 */}
                        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                            <div className="flex items-center justify-between text-slate-500 mb-2">
                                <span className="text-xs font-bold uppercase tracking-wider text-amber-600">High Win Probability</span>
                                <div className="p-2 bg-amber-50 rounded-lg text-amber-600"><Flame size={18} /></div>
                            </div>
                            <div>
                                <div className="text-2xl font-black text-slate-900">{data.highProbabilityDealsCount} <span className="text-sm font-normal text-slate-500">deals</span></div>
                                <p className="text-xs text-emerald-600 mt-1 font-bold">≥ 75% Win Likelihood</p>
                            </div>
                        </div>

                        {/* KPI 4 */}
                        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                            <div className="flex items-center justify-between text-slate-500 mb-2">
                                <span className="text-xs font-bold uppercase tracking-wider text-red-600">Churn Risk Accounts</span>
                                <div className="p-2 bg-red-50 rounded-lg text-red-600"><ShieldAlert size={18} /></div>
                            </div>
                            <div>
                                <div className="text-2xl font-black text-red-600">{data.flaggedChurnRiskAccountsCount} <span className="text-sm font-normal text-slate-500">accounts</span></div>
                                <p className="text-xs text-red-500 mt-1 font-bold">Needs Executive Outreach</p>
                            </div>
                        </div>
                    </div>

                    {/* Main Content Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                        {/* Left 2 Cols: Smart Recommendations & Deal Matrix */}
                        <div className="lg:col-span-2 space-y-6">

                            {/* Panel 1: Smart Next Best Actions */}
                            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                                <div className="flex items-center justify-between mb-5">
                                    <div className="flex items-center gap-2">
                                        <div className="p-2 bg-indigo-100 text-indigo-700 rounded-lg"><Sparkles size={18} /></div>
                                        <div>
                                            <h2 className="text-base font-bold text-slate-900">AI Smart Next Best Actions</h2>
                                            <p className="text-xs text-slate-500">Automated AI recommendations to unblock stagnant deals and increase win rates</p>
                                        </div>
                                    </div>
                                    <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full">
                                        {data.recommendations.length} Suggestions
                                    </span>
                                </div>

                                <div className="space-y-3">
                                    {data.recommendations.length === 0 ? (
                                        <div className="text-center py-8 text-slate-400 text-sm">
                                            No urgent deal interventions required right now!
                                        </div>
                                    ) : (
                                        data.recommendations.map((rec) => (
                                            <div key={rec.opportunityId} className="p-4 bg-slate-50 hover:bg-indigo-50/50 border border-slate-200 hover:border-indigo-200 rounded-xl transition-all flex items-start justify-between gap-4">
                                                <div className="space-y-1.5 flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <span className={`px-2 py-0.5 text-[10px] font-extrabold uppercase rounded ${rec.priority === 'High' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>
                                                            {rec.priority} Priority
                                                        </span>
                                                        <span className="text-xs font-bold text-slate-800">{rec.customerName}</span>
                                                        <span className="text-xs text-slate-400">• {rec.stage}</span>
                                                    </div>
                                                    <p className="text-xs font-semibold text-slate-900">{rec.title}</p>
                                                    <p className="text-xs text-slate-600 leading-relaxed">{rec.recommendationText}</p>
                                                </div>

                                                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                                                    <div className="text-xs font-black text-slate-900">{rec.currency}{rec.amount.toLocaleString()}</div>
                                                    <button
                                                        onClick={() => handleExecuteAction(rec.actionType, rec.title)}
                                                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
                                                    >
                                                        {rec.actionType === 'Call' && <PhoneCall size={12} />}
                                                        {rec.actionType === 'Email' && <Mail size={12} />}
                                                        {rec.actionType === 'Discount' && <Tag size={12} />}
                                                        <span>Execute</span>
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                            {/* Panel 2: Predictive Open Deals Table */}
                            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h2 className="text-base font-bold text-slate-900">Predictive Deal Win Matrix</h2>
                                        <p className="text-xs text-slate-500">Open sales opportunities ranked by win probability score</p>
                                    </div>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50">
                                                <th className="py-3 px-3">Opportunity</th>
                                                <th className="py-3 px-3">Stage</th>
                                                <th className="py-3 px-3">Win Score</th>
                                                <th className="py-3 px-3">Nominal Value</th>
                                                <th className="py-3 px-3">Risk-Adjusted Value</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 text-xs">
                                            {data.scoredDeals.map((deal) => (
                                                <tr key={deal.id} className="hover:bg-slate-50/80 transition-colors">
                                                    <td className="py-3 px-3 font-semibold text-slate-900">
                                                        <div>{deal.title}</div>
                                                        <div className="text-[11px] font-normal text-slate-500">{deal.customerName}</div>
                                                    </td>
                                                    <td className="py-3 px-3">
                                                        <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[11px] font-medium">
                                                            {deal.stage}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-3">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-12 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                                                                <div 
                                                                    className={`h-full ${deal.winProbability >= 75 ? 'bg-emerald-500' : (deal.winProbability >= 45 ? 'bg-amber-500' : 'bg-red-500')}`} 
                                                                    style={{ width: `${deal.winProbability}%` }}
                                                                />
                                                            </div>
                                                            <span className={`font-bold ${deal.winProbability >= 75 ? 'text-emerald-700' : (deal.winProbability >= 45 ? 'text-amber-700' : 'text-red-600')}`}>
                                                                {deal.winProbability}%
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-3 font-bold text-slate-900">
                                                        {deal.currency}{deal.value.toLocaleString()}
                                                    </td>
                                                    <td className="py-3 px-3 font-bold text-emerald-700">
                                                        {deal.currency}{deal.riskAdjustedValue.toLocaleString()}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                        </div>

                        {/* Right Col: AI Churn Risk Center */}
                        <div className="space-y-6">
                            
                            {/* Churn Warning Card */}
                            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                                <div className="flex items-center gap-2">
                                    <div className="p-2 bg-red-100 text-red-700 rounded-lg"><ShieldAlert size={18} /></div>
                                    <div>
                                        <h2 className="text-base font-bold text-slate-900">Customer Churn Warning Center</h2>
                                        <p className="text-xs text-slate-500">Accounts flagged by AI sentiment analysis</p>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    {data.churnRisks.length === 0 ? (
                                        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-medium text-center">
                                            ✅ All customer accounts show healthy sentiment scores!
                                        </div>
                                    ) : (
                                        data.churnRisks.map((c) => (
                                            <div key={c.contactId} className="p-4 bg-red-50/50 border border-red-200 rounded-xl space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-xs font-bold text-slate-900">{c.contactName}</span>
                                                    <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded ${c.riskLevel === 'Critical Risk' ? 'bg-red-600 text-white' : 'bg-amber-500 text-white'}`}>
                                                        {c.riskLevel}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-slate-600 font-medium">{c.companyName}</p>
                                                <div className="text-[11px] text-red-700 font-semibold bg-white/80 p-2 rounded border border-red-100">
                                                    ⚠️ {c.primaryConcern}
                                                </div>
                                                <p className="text-[11px] text-slate-600">
                                                    <strong>AI Action:</strong> {c.suggestedAction}
                                                </p>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                            {/* AI Model Summary */}
                            <div className="bg-indigo-900 text-white rounded-2xl p-6 shadow-md space-y-3">
                                <div className="flex items-center gap-2">
                                    <Target className="text-amber-300" size={18} />
                                    <h3 className="text-sm font-bold">How AI Scoring Works</h3>
                                </div>
                                <p className="text-xs text-indigo-200 leading-relaxed">
                                    The Relavo AI Intelligence model analyzes deal stage benchmarks, activity touchpoints (emails, calls, meetings), stagnation duration, and support ticket sentiment to calculate real-time win probability and risk-adjusted revenue.
                                </p>
                            </div>

                        </div>

                    </div>
                </>
            ) : null}

        </div>
    );
}
