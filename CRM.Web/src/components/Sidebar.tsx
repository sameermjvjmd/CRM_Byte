import { useNavigate, useLocation } from 'react-router-dom';
import {
    Home, Users, Building2, UsersRound, Briefcase, CheckSquare, History,
    BarChart3, Megaphone, Lightbulb, TrendingUp, Calendar, Search, Mail,
    Settings, Table, MessageSquare, Calculator, FileText, Cloud, Package, Zap, Layout, BookOpen,
    GitBranch, LifeBuoy, X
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

    const workspaceItems = [
        { path: '/', icon: Home, label: 'Home' },
    ];

    const entityItems = [
        { path: '/contacts', icon: Users, label: 'Contacts' },
        { path: '/companies', icon: Building2, label: 'Companies' },
        { path: '/groups', icon: UsersRound, label: 'Groups' },
        { path: '/opportunities', icon: Briefcase, label: 'Opportunities' },
        { path: '/opportunities/analytics', icon: BarChart3, label: 'Pipeline Analytics' },
        { path: '/opportunities/forecast', icon: TrendingUp, label: 'Sales Forecast' },
        { path: '/products', icon: Package, label: 'Products' },
        { path: '/quotes', icon: FileText, label: 'Quotes' },
        { path: '/workflows', icon: GitBranch, label: 'Workflows' }, // Week 16
        { path: '/tickets', icon: LifeBuoy, label: 'Support' }, // Week 17
        { path: '/tickets/analytics', icon: BarChart3, label: 'Support Analytics' },
        { path: '/knowledge-base', icon: BookOpen, label: 'Knowledge Base' },
    ];

    const activityItems = [
        { path: '/schedule', icon: Calendar, label: 'Schedule' },
        { path: '/tasks', icon: CheckSquare, label: 'Task List' },
        { path: '/history', icon: History, label: 'History' },
    ];

    const toolItems = [
        { path: '/lookup', icon: Search, label: 'Lookup' },
        { path: '/write', icon: Mail, label: 'Write' },
        { path: '/sms', icon: MessageSquare, label: 'SMS' },
    ];

    const insightItems = [
        { path: '/reports', icon: BarChart3, label: 'Reports' },
        { path: '/marketing', icon: Megaphone, label: 'Marketing' },
        { path: '/templates', icon: FileText, label: 'Templates' },
        { path: '/signatures', icon: FileText, label: 'Signatures' },
        { path: '/sent-emails', icon: Mail, label: 'Sent Emails' },
        { path: '/insight', icon: Lightbulb, label: 'Insight' },
    ];

    const adminItems = [
        { path: '/tools', icon: Settings, label: 'Tools' },
        { path: '/custom-tables', icon: Table, label: 'Custom Tables' },
        { path: '/admin/custom-fields', icon: Layout, label: 'Custom Fields' },
        { path: '/admin/quote-templates', icon: FileText, label: 'Quote Templates' },
        { path: '/settings/integrations', icon: Cloud, label: 'Integrations' },
        { path: '/accounting', icon: Calculator, label: 'Accounting' },
        { path: '/admin/audit-logs', icon: History, label: 'Audit Logs' },
    ];

    const helpItems = [
        { path: '/user-guide', icon: BookOpen, label: 'User Guide' },
    ];

    return (
        <>
            {/* Mobile Backdrop */}
            {/* z-40 to sit below sidebar (z-50) but above top nav (z-30 or similar) */}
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
                    <span className="font-black text-lg">MENU</span>
                    <button onClick={onClose} className="p-2 hover:bg-[#34495E] rounded-lg">
                        <X size={20} />
                    </button>
                </div>

                {/* Workspace Section */}
                <div className="p-4 border-b border-[#34495E]">
                    <div className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3">
                        Workspace
                    </div>
                    <div className="space-y-1">
                        {workspaceItems.map((item) => (
                            <MenuItem key={item.path} item={item} isActive={location.pathname === item.path} onClick={() => handleNavigation(item.path)} />
                        ))}
                    </div>
                </div>

                {/* Entities Section */}
                <div className="p-4 border-b border-[#34495E]">
                    <div className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3">
                        Sales & Tasks
                    </div>
                    <div className="space-y-1">
                        {entityItems.map((item) => (
                            <MenuItem key={item.path} item={item} isActive={location.pathname === item.path} onClick={() => handleNavigation(item.path)} />
                        ))}
                    </div>
                </div>

                {/* Activities Section */}
                <div className="p-4 border-b border-[#34495E]">
                    <div className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3">
                        Activities
                    </div>
                    <div className="space-y-1">
                        {activityItems.map((item) => (
                            <MenuItem key={item.path} item={item} isActive={location.pathname === item.path} onClick={() => handleNavigation(item.path)} />
                        ))}
                    </div>
                </div>

                {/* Tools Section */}
                <div className="p-4 border-b border-[#34495E]">
                    <div className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3">
                        Tools
                    </div>
                    <div className="space-y-1">
                        {toolItems.map((item) => (
                            <MenuItem key={item.path} item={item} isActive={location.pathname === item.path} onClick={() => handleNavigation(item.path)} />
                        ))}
                    </div>
                </div>

                {/* Insights Section */}
                <div className="p-4 border-b border-[#34495E]">
                    <div className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3">
                        Insights
                    </div>
                    <div className="space-y-1">
                        {insightItems.map((item) => (
                            <MenuItem key={item.path} item={item} isActive={location.pathname === item.path} onClick={() => handleNavigation(item.path)} />
                        ))}
                    </div>
                </div>

                {/* Admin Section */}
                <div className="p-4 border-b border-[#34495E]">
                    <div className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3">
                        Administration
                    </div>
                    <div className="space-y-1">
                        {adminItems.map((item) => (
                            <MenuItem key={item.path} item={item} isActive={location.pathname === item.path} onClick={() => handleNavigation(item.path)} />
                        ))}
                    </div>
                </div>

                {/* Help & Support Section */}
                <div className="p-4 border-b border-[#34495E]">
                    <div className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3">
                        Help & Support
                    </div>
                    <div className="space-y-1">
                        {helpItems.map((item) => (
                            <MenuItem key={item.path} item={item} isActive={location.pathname === item.path} onClick={() => handleNavigation(item.path)} />
                        ))}
                    </div>
                </div>

                {/* Nexus Cloud */}
                <div className="p-4 mt-auto border-t border-[#34495E]">
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-[#1a252f] hover:bg-[#253340] transition-all cursor-pointer group">
                        <Cloud size={18} className="text-blue-400" />
                        <div className="flex-1">
                            <div className="text-xs font-black text-white">Relavo CRM</div>
                            <div className="text-[9px] font-bold text-slate-400">User: Sameer MJ</div>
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
