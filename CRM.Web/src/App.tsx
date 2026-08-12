import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import TopNavigation from './components/TopNavigation';
import ActionToolbar from './components/ActionToolbar';
import ReminderNotification from './components/ReminderNotification';
import { CopilotWidget } from './components/Copilot/CopilotWidget';

import Sidebar from './components/Sidebar';
import ContactsPage from './pages/ContactsPage';
import DashboardPage from './pages/DashboardPage';
import PipelineBoardPage from './pages/PipelineBoardPage';
import PipelineAnalyticsPage from './pages/PipelineAnalyticsPage';
import SalesForecastPage from './pages/SalesForecastPage';
import AIIntelligencePage from './pages/AIIntelligencePage';
import OpportunityDetailPage from './pages/OpportunityDetailPage';
import OpportunitiesPage from './pages/OpportunitiesPage';
import ActivitiesPage from './pages/ActivitiesPage';
import ContactDetailPage from './pages/ContactDetailPage';
import CompaniesPage from './pages/CompaniesPage';
import MarketingPage from './pages/MarketingPage';
import GroupsPage from './pages/GroupsPage';
import HistoryPage from './pages/HistoryPage';
import ReportsPage from './pages/ReportsPage';
import CompanyDetailPage from './pages/CompanyDetailPage';
import GroupDetailPage from './pages/GroupDetailPage';
import LoginPage from './pages/LoginPage';
import TwoFactorChallengePage from './pages/auth/TwoFactorChallengePage';
import RegisterTenantPage from './pages/RegisterTenantPage';
import GCCCompliancePage from './pages/GCCCompliancePage';
import { LanguageProvider } from './context/LanguageContext';
import ToolsPage from './pages/ToolsPage';
import UserManagementPage from './pages/UserManagementPage';
import TasksPage from './pages/TasksPage';
import LookupPage from './pages/LookupPage';
import WritePage from './pages/WritePage';
import SMSPage from './pages/SMSPage';
import InsightPage from './pages/InsightPage';
import CustomTablesPage from './pages/CustomTablesPage';
import CustomTableDetailPage from './pages/CustomTableDetailPage';
import AccountingPage from './pages/AccountingPage';
import ImportDataPage from './pages/tools/ImportDataPage';
import ExportDataPage from './pages/tools/ExportDataPage';
import DuplicateScanPage from './pages/tools/DuplicateScanPage';
import DefineFieldsPage from './pages/tools/DefineFieldsPage';
import ActivityDemoPage from './pages/ActivityDemoPage';
import RolesPage from './pages/admin/RolesPage';
import RoleManagePage from './pages/admin/RoleManagePage';
import PublicQuotePage from './pages/PublicQuotePage';
import EmailTemplatesPage from './pages/EmailTemplatesPage';
import WordTemplatesPage from './pages/WordTemplatesPage';
import EmailSignaturesPage from './pages/EmailSignaturesPage';
import SentEmailsPage from './pages/SentEmailsPage';
import EmailSettingsPage from './pages/settings/EmailSettingsPage';
import IntegrationsSettingsPage from './pages/settings/IntegrationsSettingsPage';
import ProductsPage from './pages/ProductsPage';
import QuotesPage from './pages/QuotesPage';
import QuoteDetailPage from './pages/QuoteDetailPage';
import WorkflowsPage from './pages/WorkflowsPage';
import TicketsPage from './pages/TicketsPage';
import TicketDetailPage from './pages/TicketDetailPage';
import HelpdeskAnalyticsPage from './pages/HelpdeskAnalyticsPage';
import CustomFieldsPage from './pages/CustomFieldsPage';
import LandingPageBuilder from './components/marketing/LandingPageBuilder';
import QuoteTemplatesPage from './pages/settings/QuoteTemplatesPage';
import { CurrenciesPage } from './pages/settings/CurrenciesPage';
import InventoryPage from './pages/InventoryPage';

import PublicLandingPage from './pages/PublicLandingPage';
import KnowledgeBasePage from './pages/KnowledgeBasePage';
import ArticleEditorPage from './pages/ArticleEditorPage';
import ArticleViewPage from './pages/ArticleViewPage';
import WinLossAnalysisPage from './pages/WinLossAnalysisPage';
import DealVelocityPage from './pages/DealVelocityPage';
import SalesLeaderboardPage from './pages/SalesLeaderboardPage';
import LeadAssignmentRules from './pages/marketing/LeadAssignmentRules';
import SavedSearchesPage from './pages/SavedSearchesPage';
import UserGuidePage from './pages/UserGuidePage';
import GlobalSearch from './components/search/GlobalSearch';
import ProfilePage from './pages/ProfilePage';
import AuditLogsPage from './pages/admin/AuditLogsPage';
import WebhooksPage from './pages/admin/WebhooksPage';
import O365CallbackPage from './pages/O365CallbackPage';
import GmailCallbackPage from './pages/GmailCallbackPage';
import AiAnalyticsPage from './pages/AiAnalyticsPage';
import { useGlobalSearch } from './hooks/useGlobalSearch';

const AppContent = () => {
    const location = useLocation();
    const { isOpen, closeSearch } = useGlobalSearch();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const isPublicPage = location.pathname === '/login' ||
        location.pathname === '/login/verify-2fa' ||
        location.pathname === '/register' ||
        location.pathname.startsWith('/portal') ||
        location.pathname.startsWith('/pages');

    return (
        <div className="flex flex-col h-screen w-full bg-[#f8fafc] overflow-hidden">
            {/* Global Search Modal */}
            <GlobalSearch isOpen={isOpen} onClose={closeSearch} />

            {!isPublicPage && (
                <>
                    <TopNavigation onToggleSidebar={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />
                    <ReminderNotification />
                </>
            )}

            <div className="flex flex-1 min-h-0">
                {!isPublicPage && (
                    <Sidebar
                        isOpen={isMobileMenuOpen}
                        onClose={() => setIsMobileMenuOpen(false)}
                    />
                )}

                <div className="flex-1 flex flex-col min-w-0">
                    {!isPublicPage && <ActionToolbar />}

                    <main className={`flex-1 overflow-y-auto ${isPublicPage ? 'bg-white' : ''}`}>
                        <Routes>
                            {/* Public Routes */}
                            <Route path="/login" element={<LoginPage />} />
                            <Route path="/login/verify-2fa" element={<TwoFactorChallengePage />} />
                            <Route path="/register" element={<RegisterTenantPage />} />

                            <Route path="/portal/quotes/:token" element={<PublicQuotePage />} />
                            <Route path="/pages/:slug" element={<PublicLandingPage />} />

                            {/* Protected Routes */}
                            <Route path="/" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                            <Route path="/contacts" element={<ProtectedRoute><ContactsPage /></ProtectedRoute>} />
                            <Route path="/contacts/:id" element={<ProtectedRoute><ContactDetailPage /></ProtectedRoute>} />
                            <Route path="/companies" element={<ProtectedRoute><CompaniesPage /></ProtectedRoute>} />
                            <Route path="/companies/:id" element={<ProtectedRoute><CompanyDetailPage /></ProtectedRoute>} />
                            <Route path="/groups" element={<ProtectedRoute><GroupsPage /></ProtectedRoute>} />
                            <Route path="/groups/:id" element={<ProtectedRoute><GroupDetailPage /></ProtectedRoute>} />

                            {/* Opportunities */}
                            <Route path="/opportunities" element={<ProtectedRoute><PipelineBoardPage /></ProtectedRoute>} />
                            <Route path="/opportunities/list" element={<ProtectedRoute><OpportunitiesPage /></ProtectedRoute>} />
                            <Route path="/opportunities/analytics" element={<ProtectedRoute><PipelineAnalyticsPage /></ProtectedRoute>} />
                            <Route path="/opportunities/forecast" element={<ProtectedRoute><SalesForecastPage /></ProtectedRoute>} />
                            <Route path="/ai-intelligence" element={<ProtectedRoute><AIIntelligencePage /></ProtectedRoute>} />
                            <Route path="/opportunities/win-loss" element={<ProtectedRoute><WinLossAnalysisPage /></ProtectedRoute>} />
                            <Route path="/opportunities/velocity" element={<ProtectedRoute><DealVelocityPage /></ProtectedRoute>} />
                            <Route path="/opportunities/leaderboard" element={<ProtectedRoute><SalesLeaderboardPage /></ProtectedRoute>} />
                            <Route path="/analytics/reports" element={<ProtectedRoute><ReportsPage /></ProtectedRoute>} />
                            <Route path="/analytics/ai" element={<ProtectedRoute><AiAnalyticsPage /></ProtectedRoute>} />
                            <Route path="/opportunities/:id" element={<ProtectedRoute><OpportunityDetailPage /></ProtectedRoute>} />
                            <Route path="/insights/forecast" element={<Navigate to="/opportunities/forecast" replace />} />

                            {/* Activities */}
                            <Route path="/schedule" element={<ProtectedRoute><ActivitiesPage /></ProtectedRoute>} />
                            <Route path="/tasks" element={<ProtectedRoute><TasksPage /></ProtectedRoute>} />
                            <Route path="/history" element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />

                            {/* Tools & Others */}
                            <Route path="/lookup" element={<ProtectedRoute><LookupPage /></ProtectedRoute>} />
                            <Route path="/write" element={<ProtectedRoute><WritePage /></ProtectedRoute>} />
                            <Route path="/sms" element={<ProtectedRoute><SMSPage /></ProtectedRoute>} />
                            <Route path="/reports" element={<ProtectedRoute><ReportsPage /></ProtectedRoute>} />
                            <Route path="/marketing" element={<ProtectedRoute><MarketingPage /></ProtectedRoute>} />
                            <Route path="/marketing/lead-assignment" element={<ProtectedRoute><LeadAssignmentRules /></ProtectedRoute>} />
                            <Route path="/insight" element={<ProtectedRoute><InsightPage /></ProtectedRoute>} />
                            <Route path="/templates" element={<ProtectedRoute><EmailTemplatesPage /></ProtectedRoute>} />
                            <Route path="/word-templates" element={<ProtectedRoute><WordTemplatesPage /></ProtectedRoute>} />
                            <Route path="/signatures" element={<ProtectedRoute><EmailSignaturesPage /></ProtectedRoute>} />
                            <Route path="/sent-emails" element={<ProtectedRoute><SentEmailsPage /></ProtectedRoute>} />
                            <Route path="/saved-searches" element={<ProtectedRoute><SavedSearchesPage /></ProtectedRoute>} />

                            <Route path="/tools" element={<ProtectedRoute><ToolsPage /></ProtectedRoute>} />
                            <Route path="/tools/import" element={<ProtectedRoute><ImportDataPage /></ProtectedRoute>} />
                            <Route path="/tools/export" element={<ProtectedRoute><ExportDataPage /></ProtectedRoute>} />
                            <Route path="/tools/duplicates" element={<ProtectedRoute><DuplicateScanPage /></ProtectedRoute>} />
                            <Route path="/tools/define-fields" element={<ProtectedRoute><DefineFieldsPage /></ProtectedRoute>} />

                            <Route path="/auth/o365/callback" element={<O365CallbackPage />} />
                            <Route path="/auth/gmail/callback" element={<GmailCallbackPage />} />

                            <Route path="/custom-tables" element={<ProtectedRoute><CustomTablesPage /></ProtectedRoute>} />
                            <Route path="/custom-tables/:id" element={<ProtectedRoute><CustomTableDetailPage /></ProtectedRoute>} />
                            <Route path="/accounting" element={<ProtectedRoute><AccountingPage /></ProtectedRoute>} />
                            <Route path="/inventory" element={<ProtectedRoute><InventoryPage /></ProtectedRoute>} />
                            <Route path="/products" element={
                                <ProtectedRoute>
                                    <ProductsPage />
                                </ProtectedRoute>
                            } />
                            <Route path="/quotes" element={
                                <ProtectedRoute>
                                    <QuotesPage />
                                </ProtectedRoute>
                            } />
                            <Route path="/quotes/:id" element={
                                <ProtectedRoute>
                                    <QuoteDetailPage />
                                </ProtectedRoute>
                            } />
                            <Route path="/workflows" element={
                                <ProtectedRoute>
                                    <WorkflowsPage />
                                </ProtectedRoute>
                            } />
                            <Route path="/tickets" element={
                                <ProtectedRoute>
                                    <TicketsPage />
                                </ProtectedRoute>
                            } />
                            <Route path="/tickets/:id" element={
                                <ProtectedRoute>
                                    <TicketDetailPage />
                                </ProtectedRoute>
                            } />
                            <Route path="/tickets/analytics" element={
                                <ProtectedRoute>
                                    <HelpdeskAnalyticsPage />
                                </ProtectedRoute>
                            } />
                            <Route path="/admin/custom-fields" element={
                                <ProtectedRoute>
                                    <CustomFieldsPage />
                                </ProtectedRoute>
                            } />
                            <Route path="/admin/quote-templates" element={
                                <ProtectedRoute>
                                    <QuoteTemplatesPage />
                                </ProtectedRoute>
                            } />



                            {/* Knowledge Base */}
                            <Route path="/knowledge-base" element={
                                <ProtectedRoute>
                                    <KnowledgeBasePage />
                                </ProtectedRoute>
                            } />
                            <Route path="/knowledge-base/new" element={
                                <ProtectedRoute>
                                    <ArticleEditorPage />
                                </ProtectedRoute>
                            } />
                            <Route path="/knowledge-base/:id" element={
                                <ProtectedRoute>
                                    <ArticleViewPage />
                                </ProtectedRoute>
                            } />
                            <Route path="/knowledge-base/:id/edit" element={
                                <ProtectedRoute>
                                    <ArticleEditorPage />
                                </ProtectedRoute>
                            } />
                            <Route path="/marketing/pages/:id/edit" element={
                                <ProtectedRoute>
                                    <LandingPageBuilder />
                                </ProtectedRoute>
                            } />

                            {/* Admin Only */}
                            <Route path="/users" element={
                                <ProtectedRoute requiredRole="Admin">
                                    <UserManagementPage />
                                </ProtectedRoute>
                            } />

                            <Route path="/settings/roles" element={
                                <ProtectedRoute requiredRole="Admin">
                                    <RolesPage />
                                </ProtectedRoute>
                            } />
                            <Route path="/settings/roles/new" element={
                                <ProtectedRoute requiredRole="Admin">
                                    <RoleManagePage />
                                </ProtectedRoute>
                            } />
                            <Route path="/settings/roles/:id" element={
                                <ProtectedRoute requiredRole="Admin">
                                    <RoleManagePage />
                                </ProtectedRoute>
                            } />

                            {/* Email Settings - Admin Only */}
                            <Route path="/settings/email" element={
                                <ProtectedRoute requiredRole="Admin">
                                    <EmailSettingsPage />
                                </ProtectedRoute>
                            } />

                            <Route path="/settings/integrations" element={
                                <ProtectedRoute requiredRole="Admin">
                                    <IntegrationsSettingsPage />
                                </ProtectedRoute>
                            } />

                            <Route path="/settings/currencies" element={
                                <ProtectedRoute requiredRole="Admin">
                                    <CurrenciesPage />
                                </ProtectedRoute>
                            } />

                            <Route path="/settings/gcc" element={
                                <ProtectedRoute>
                                    <GCCCompliancePage />
                                </ProtectedRoute>
                            } />

                            <Route path="/admin/audit-logs" element={
                                <ProtectedRoute requiredRole="Admin">
                                    <AuditLogsPage />
                                </ProtectedRoute>
                            } />

                            <Route path="/admin/webhooks" element={
                                <ProtectedRoute requiredRole="Admin">
                                    <WebhooksPage />
                                </ProtectedRoute>
                            } />

                            <Route path="/user-guide" element={<ProtectedRoute><UserGuidePage /></ProtectedRoute>} />
                            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

                            <Route path="/activity-demo" element={<ProtectedRoute><ActivityDemoPage /></ProtectedRoute>} />
                        </Routes>
                    </main>
                </div>
            </div>

            {!isPublicPage && <CopilotWidget />}
        </div>
    );
};

function App() {
    return (
        <Router>
            <AuthProvider>
                <LanguageProvider>
                    <Toaster position="top-right" />
                    <AppContent />
                </LanguageProvider>
            </AuthProvider>
        </Router>
    );
}

export default App;
