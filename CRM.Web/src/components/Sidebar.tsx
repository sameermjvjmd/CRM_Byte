import { useNavigate, useLocation } from 'react-router-dom';
import {
    Home, Users, Building2, UsersRound, Briefcase, CheckSquare, History,
    BarChart3, Megaphone, Lightbulb, TrendingUp, Calendar, Search, Mail,
    Settings, Table, MessageSquare, Calculator, FileText, Cloud, Package, Zap, Layout, BookOpen,
    GitBranch, LifeBuoy, X, Send, Inbox, PenSquare, Truck, Webhook, DollarSign, Sparkles, Globe
} from 'lucide-react';

interface SidebarProps {
    isOpen?: boolean;
    onClose?: () => void;
}

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
    const navigate = useNavigate();
    const location = useLocation();

    // Close sidebar on navigation (mobile)
    const handleNavigation = (path: string) => {
        navigate(path);
        if (onClose) onClose();
    };

    const dashboardItems = [
        { path: '/', icon: Home, label: 'Dashboard' },
    ];

    const salesItems = [
        { path: '/opportunities', icon: Briefcase, label: 'Opportunities' },
        { path: '/opportunities/analytics', icon: BarChart3, label: 'Pipeline' },
        { path: '/opportunities/forecast', icon: TrendingUp, label: 'Forecast' },
        { path: '/ai-intelligence', icon: Sparkles, label: 'AI Intelligence' },
        { path: '/contacts', icon: Users, label: 'Contacts' },
        { path: '/companies', icon: Building2, label: 'Companies' },
        { path: '/groups', icon: UsersRound, label: 'Groups' },
        { path: '/products', icon: Package, label: 'Products' },
        { path: '/inventory', icon: Truck, label: 'Inventory' },
        { path: '/quotes', icon: FileText, label: 'Quotes' },
    ];

    const marketingItems = [
        { path: '/marketing', icon: Megaphone, label: 'Campaigns' },
        { path: '/templates', icon: Layout, label: 'Email Templates' },
        { path: '/word-templates', icon: FileText, label: 'Word Templates' },
        { path: '/signatures', icon: PenSquare, label: 'Signatures' },
    ];

    const communicationItems = [
        { path: '/schedule', icon: Calendar, label: 'Calendar' },
        { path: '/tasks', icon: CheckSquare, label: 'Tasks' },
        { path: '/sent-emails', icon: Inbox, label: 'Sent Emails' },
        { path: '/write', icon: Send, label: 'Compose' },
        { path: '/sms', icon: MessageSquare, label: 'SMS' },
        { path: '/history', icon: History, label: 'History' },
    ];

    const supportItems = [
        { path: '/tickets', icon: LifeBuoy, label: 'Tickets' },
        { path: '/tickets/analytics', icon: BarChart3, label: 'Support Stats' },
        { path: '/knowledge-base', icon: BookOpen, label: 'Knowledge Base' },
    ];

    const analyticsItems = [
        { path: '/analytics/ai', icon: Sparkles, label: 'AI Analytics' },
        { path: '/reports', icon: BarChart3, label: 'Reports' },
        { path: '/insight', icon: Lightbulb, label: 'Insights' },
        { path: '/lookup', icon: Search, label: 'Lookup' },
    ];

    const systemItems = [
        { path: '/workflows', icon: GitBranch, label: 'Workflows' },
        { path: '/settings/integrations', icon: Cloud, label: 'Integrations' },
        { path: '/settings/currencies', icon: DollarSign, label: 'Manage Currencies' },
        { path: '/tools', icon: Settings, label: 'Settings' },
        { path: '/custom-tables', icon: Table, label: 'Custom Tables' },
        { path: '/admin/custom-fields', icon: Layout, label: 'Custom Fields' },
        { path: '/admin/quote-templates', icon: FileText, label: 'Quote Templates' },
        { path: '/accounting', icon: Calculator, label: 'Accounting' },
        { path: '/settings/gcc', icon: Globe, label: 'GCC Compliance' },
        { path: '/admin/audit-logs', icon: History, label: 'Audit Logs' },
        { path: '/admin/webhooks', icon: Webhook, label: 'Webhooks' },
    ];

    const helpItems = [
        { path: '/user-guide', icon: BookOpen, label: 'User Guide' },
    ];

    const renderMenuSection = (title: string, items: any[]) => (
        <div className="p-4 border-b border-[#34495E]">
            <div className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3">
                {title}
            </div>
            <div className="space-y-1">
                {items.map((item) => (
                    <MenuItem
                        key={item.path}
                        item={item}
                        isActive={location.pathname === item.path}
                        onClick={() => handleNavigation(item.path)}
                    />
                ))}
            </div>
        </div>
    );

    return (
        <>
            {/* Mobile Backdrop */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar Container */}
            <div className={`
                fixed inset-y-0 left-0 z-[60] w-64 bg-[#2C3E50] text-white shadow-2xl transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:h-screen lg:flex lg:flex-col overflow-y-auto custom-scrollbar
                ${isOpen ? 'translate-x-0' : '-translate-x-full'}
            `}>
                {/* Mobile Header */}
                <div className="lg:hidden flex items-center justify-between p-4 border-b border-[#34495E]">
                    <img src="/logo.jpg" alt="Relavo CRM" className="h-8 object-contain" />
                    <button onClick={onClose} className="p-2 hover:bg-[#34495E] rounded-lg">
                        <X size={20} />
                    </button>
                </div>

                {renderMenuSection('Dashboard', dashboardItems)}
                {renderMenuSection('Sales', salesItems)}
                {renderMenuSection('Marketing', marketingItems)}
                {renderMenuSection('Communications', communicationItems)}
                {renderMenuSection('Support', supportItems)}
                {renderMenuSection('Analytics', analyticsItems)}
                {renderMenuSection('System', systemItems)}
                {renderMenuSection('Help', helpItems)}

                {/* Relavo CRM Footer */}
                <div className="p-4 mt-auto border-t border-[#34495E]">
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-[#1a252f] hover:bg-[#253340] transition-all cursor-pointer group">
                        <img src="/favicon.jpg" alt="Relavo CRM" className="w-8 h-8 rounded object-cover" />
                        <div className="flex-1">
                            <div className="text-xs font-black text-white">Relavo CRM</div>
                            <div className="text-[9px] font-bold text-slate-400">Pro Edition</div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

const MenuItem = ({ item, isActive, onClick }: any) => {
    const Icon = item.icon;
    return (
        <button
            onClick={onClick}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all group ${isActive
                ? 'bg-[#6366F1] text-white shadow-lg shadow-indigo-900/50'
                : 'text-slate-300 hover:bg-[#34495E] hover:text-white'
                } `}
        >
            <Icon size={18} className={`${isActive ? 'text-white' : 'text-slate-400 group-hover:text-indigo-400'} transition-colors`} />
            <span className="text-xs font-bold uppercase tracking-wide">{item.label}</span>
            {isActive && (
                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white shadow-lg"></div>
            )}
        </button>
    );
};

export default Sidebar;
