import React from 'react';
import {
    LayoutDashboard, Users, Building2, Briefcase, Calendar, CheckSquare,
    BarChart3, Mail, FileText, Ticket, Megaphone, Zap, Link2, FolderOpen,
    FileSignature, Settings, Shield, Search, Package, Receipt, BookOpen,
    History, Info, ChevronRight, AlertCircle, Lightbulb, Star
} from 'lucide-react';

// ─── Reusable UI helpers ──────────────────────────────────────────────────────

const Tip = ({ children }: { children: React.ReactNode }) => (
    <div className="flex gap-3 bg-amber-50 border border-amber-200 rounded-lg p-4 mt-4">
        <Lightbulb className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-amber-800">{children}</p>
    </div>
);

const Warning = ({ children }: { children: React.ReactNode }) => (
    <div className="flex gap-3 bg-red-50 border border-red-200 rounded-lg p-4 mt-4">
        <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-red-800">{children}</p>
    </div>
);

const Example = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="bg-indigo-50 border-l-4 border-indigo-500 rounded-r-xl p-5 mt-4">
        <p className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-2">📌 Real Example — {title}</p>
        <div className="text-sm text-indigo-900 leading-relaxed">{children}</div>
    </div>
);

const Step = ({ n, title, desc }: { n: number; title: string; desc: React.ReactNode }) => (
    <div className="flex gap-4 items-start">
        <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold text-sm flex items-center justify-center flex-shrink-0">
            {n}
        </div>
        <div>
            <p className="font-semibold text-slate-800">{title}</p>
            <p className="text-sm text-slate-600 mt-0.5">{desc}</p>
        </div>
    </div>
);

const Badge = ({ label, color }: { label: string; color: string }) => (
    <span className={`inline-block px-2.5 py-1 text-xs font-bold rounded-full ${color}`}>{label}</span>
);

const FeatureCard = ({ icon, title, desc, color }: { icon: React.ReactNode; title: string; desc: string; color: string }) => (
    <div className={`rounded-xl border p-4 ${color}`}>
        <div className="mb-2">{icon}</div>
        <h4 className="font-bold text-slate-800 mb-1">{title}</h4>
        <p className="text-sm text-slate-600">{desc}</p>
    </div>
);

// ─── Guide Sections ───────────────────────────────────────────────────────────

export const userGuideSections = [

    // ─── 1. GETTING STARTED ───────────────────────────────────────────────────
    {
        id: 'getting-started',
        title: 'Getting Started',
        icon: Info,
        content: (
            <div className="space-y-8">
                <div className="bg-gradient-to-br from-indigo-600 to-purple-700 text-white rounded-2xl p-8">
                    <h2 className="text-2xl font-black mb-3">Welcome to Relavo CRM 👋</h2>
                    <p className="text-indigo-100 text-base leading-relaxed">
                        Relavo CRM is your all-in-one business management platform. It helps you manage
                        <strong className="text-white"> customers, track sales, send emails, create quotes, manage
                        support tickets, run marketing campaigns</strong>, and much more — all from one place.
                        This guide explains every module in simple, everyday language with real examples.
                    </p>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">What is a CRM?</h3>
                    <p className="text-slate-600 leading-relaxed">
                        CRM stands for <strong>Customer Relationship Management</strong>. Think of it as a
                        super-powered address book combined with a sales tracker, calendar, email tool, and
                        reporting engine. Without a CRM, businesses lose track of customers, miss follow-ups, and
                        have no clear picture of their sales performance. Relavo solves all of this.
                    </p>
                    <Example title="Without vs. With a CRM">
                        <p><strong>❌ Without CRM:</strong> You call a client, but your colleague already called them yesterday. Nobody knew. The client is annoyed. A deal is lost.</p>
                        <p className="mt-2"><strong>✅ With Relavo:</strong> Every call, email, and note is recorded. Anyone on the team opens the contact and sees the full history instantly. No confusion. No missed deals.</p>
                    </Example>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">How to Navigate</h3>
                    <div className="grid md:grid-cols-3 gap-4">
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                            <p className="font-bold text-slate-800 mb-2">🗂️ Left Sidebar</p>
                            <p className="text-sm text-slate-600">The main menu. Click any section to navigate to it. It is always visible on the left side of your screen.</p>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                            <p className="font-bold text-slate-800 mb-2">🔍 Top Search Bar</p>
                            <p className="text-sm text-slate-600">Press <kbd className="px-1.5 py-0.5 bg-white border rounded text-xs font-mono">Ctrl+K</kbd> or click the search icon to instantly find any contact, company, or deal.</p>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                            <p className="font-bold text-slate-800 mb-2">⚡ Action Toolbar</p>
                            <p className="text-sm text-slate-600">The bar below the top navigation. It changes based on which module you are in and shows relevant quick actions.</p>
                        </div>
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Your First 5 Minutes</h3>
                    <div className="space-y-4">
                        <Step n={1} title="Log in" desc="Enter your email and password. If your organization uses 2-Factor Authentication, enter the code from your authenticator app." />
                        <Step n={2} title="Check the Dashboard" desc="You will land on the Dashboard automatically. It shows your business at a glance — revenue, active deals, and tasks due today." />
                        <Step n={3} title="Add your first Contact" desc="Click 'Contacts' in the sidebar, then '+ New Contact'. Fill in the name, email, and phone." />
                        <Step n={4} title="Create an Opportunity" desc="Go to 'Opportunities' and create a deal linked to that contact. Set a value and a close date." />
                        <Step n={5} title="Schedule a follow-up" desc="On the contact's page, click '+ Activity' to schedule a call or meeting. It will remind you on the due date." />
                    </div>
                </div>
            </div>
        )
    },

    // ─── 2. DASHBOARD ─────────────────────────────────────────────────────────
    {
        id: 'dashboard',
        title: 'Dashboard',
        icon: LayoutDashboard,
        content: (
            <div className="space-y-8">
                <div>
                    <p className="text-slate-600 text-base leading-relaxed">
                        The Dashboard is your <strong>business command centre</strong>. Every time you log in,
                        it gives you an instant snapshot of how your business is performing — without having to
                        open any report or run any query.
                    </p>
                    <Example title="A Sales Manager's Morning">
                        It is 9:00 AM. The Sales Manager opens Relavo. The Dashboard shows: <strong>₹4.2L total pipeline value, 3 deals closing this week, 5 overdue tasks assigned to the team, and a conversion rate of 28%</strong>. In 30 seconds, they know exactly where to focus attention for the day.
                    </Example>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">What Each Widget Means</h3>
                    <div className="space-y-3">
                        {[
                            { label: 'Total Revenue', desc: 'The sum of all won deals so far. This is actual confirmed money.', color: 'bg-green-50 border-green-200' },
                            { label: 'Pipeline Value', desc: 'The total value of all open (not yet won or lost) deals. This is potential revenue.', color: 'bg-blue-50 border-blue-200' },
                            { label: 'Deals Closing This Week', desc: 'Opportunities whose Expected Close Date falls within the next 7 days. These need your immediate attention.', color: 'bg-orange-50 border-orange-200' },
                            { label: 'Conversion Rate', desc: 'Out of all deals you have worked on, what percentage were won. If you worked 10 deals and won 3, that is a 30% conversion rate.', color: 'bg-purple-50 border-purple-200' },
                            { label: 'Latest Activities', desc: 'Recent calls, meetings, and notes logged by you or your team. Quick verification that follow-ups are happening.', color: 'bg-slate-50 border-slate-200' },
                            { label: 'Revenue Chart', desc: 'A visual bar or line chart showing revenue by month, so you can spot trends — "Sales were high in March but dropped in April".', color: 'bg-slate-50 border-slate-200' },
                        ].map(w => (
                            <div key={w.label} className={`flex gap-4 items-start border rounded-xl p-4 ${w.color}`}>
                                <Star className="h-4 w-4 mt-0.5 text-indigo-400 flex-shrink-0" />
                                <div>
                                    <p className="font-bold text-slate-800">{w.label}</p>
                                    <p className="text-sm text-slate-600">{w.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <Tip>The Dashboard is read-only — you cannot edit data here. It is purely for viewing your business health. To change data, go to the relevant module (e.g., Contacts, Opportunities).</Tip>
            </div>
        )
    },

    // ─── 3. CONTACTS ─────────────────────────────────────────────────────────
    {
        id: 'contacts',
        title: 'Contacts',
        icon: Users,
        content: (
            <div className="space-y-8">
                <div>
                    <p className="text-slate-600 text-base leading-relaxed">
                        Contacts are <strong>individual people</strong> — your customers, leads, prospects, partners, or vendors.
                        Every person you do business with or want to do business with should be a Contact in Relavo.
                        A contact can be linked to a Company, an Opportunity, Activities, Documents, and Emails.
                    </p>
                    <Example title="Who should be a Contact?">
                        <p>• <strong>Ravi Sharma</strong> — a potential customer who enquired about your product</p>
                        <p>• <strong>Priya Mehta</strong> — a current client at ABC Enterprises</p>
                        <p>• <strong>John Davis</strong> — a vendor you buy raw materials from</p>
                        <p>• <strong>Anita Roy</strong> — a partner who refers business to you</p>
                    </Example>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Creating a New Contact</h3>
                    <div className="space-y-4">
                        <Step n={1} title='Click "+ New Contact"' desc='Find this button in the top-right of the Contacts page. A form will slide open.' />
                        <Step n={2} title="Fill in the basics" desc="First Name, Last Name, Email, and Phone. The email is important — it is used for sending emails from within Relavo." />
                        <Step n={3} title="Link to a Company" desc='If this person works at a company, type the company name in the "Company" field. This links the two records together.' />
                        <Step n={4} title="Set a Status" desc='Choose Lead, Prospect, Customer, Inactive, or Vendor. This helps you filter and segment your contacts.' />
                        <Step n={5} title="Add Custom Fields" desc="Scroll down for any business-specific fields your admin has set up (e.g., Customer Tier, Budget Range, Region)." />
                        <Step n={6} title='Click "Save"' desc="The contact is now created and visible in your list." />
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Inside a Contact Record — The Tabs</h3>
                    <p className="text-slate-600 mb-4">When you open a contact, you see several tabs. Here is what each one is for:</p>
                    <div className="space-y-3">
                        {[
                            { tab: 'Overview', desc: 'The contact\'s full profile — all their details, contact info, address, and custom fields. Edit information here.', example: 'You need to update Ravi\'s phone number. Open his contact → Overview tab → click Edit.' },
                            { tab: 'History', desc: 'A complete chronological timeline of every interaction. Every email, call note, and system action appears here automatically. You cannot delete history.', example: 'Your colleague asks "Did anyone contact Priya last month?" Open Priya\'s contact → History tab → scroll down. You can see a call was logged on Oct 15th.' },
                            { tab: 'Notes', desc: 'Private internal notes for your team. Use this for context, reminders, or sensitive information not suitable for formal history.', example: '"Client prefers WhatsApp calls. Do not call before 10 AM. Budget is approx ₹5 Lakh."' },
                            { tab: 'Activities', desc: 'Scheduled tasks, calls, and meetings related to this contact. Shows upcoming and completed activities.', example: 'You have a meeting with Anita next Tuesday. Go to Activities tab → + Schedule → Meeting → set date/time → save.' },
                            { tab: 'Opportunities', desc: 'All sales deals associated with this contact. Click any opportunity to open the full deal details.', example: 'John has 2 active deals with your company worth ₹3L and ₹1.5L. Both appear in his Opportunities tab.' },
                            { tab: 'Documents', desc: 'Upload any files related to this contact — contracts, proposals, ID copies, agreements.', example: 'Upload the signed agreement PDF for client Priya so any team member can access it anytime.' },
                            { tab: 'Emails', desc: 'All emails sent to or received from this contact (if Gmail or O365 is connected). Full two-way email sync.', example: 'You sent 3 emails to Ravi last week. They all appear here automatically after Gmail sync.' },
                        ].map(t => (
                            <div key={t.tab} className="bg-white border border-slate-200 rounded-xl p-5">
                                <div className="flex items-center gap-3 mb-2">
                                    <Badge label={t.tab} color="bg-indigo-100 text-indigo-700" />
                                </div>
                                <p className="text-sm text-slate-600 mb-2">{t.desc}</p>
                                <p className="text-xs bg-green-50 border border-green-100 text-green-800 rounded-lg p-2">💡 Example: {t.example}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">List Management</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                            <p className="font-bold text-slate-800 mb-2">🔍 Search & Filter</p>
                            <p className="text-sm text-slate-600">Use the search bar to find a contact by name or email. Click the Filter icon to filter by Status, City, Company, or any custom field.</p>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                            <p className="font-bold text-slate-800 mb-2">☑️ Bulk Actions</p>
                            <p className="text-sm text-slate-600">Tick the checkboxes on the left. A toolbar appears allowing you to Delete, Export, or Send Email to multiple contacts at once.</p>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                            <p className="font-bold text-slate-800 mb-2">📤 Import from Excel/CSV</p>
                            <p className="text-sm text-slate-600">Go to Tools → Import. Download the template, fill it with your data, and upload. All records appear instantly.</p>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                            <p className="font-bold text-slate-800 mb-2">📥 Export to Excel</p>
                            <p className="text-sm text-slate-600">Click the Export button in the toolbar to download your current contact list (with all applied filters) as a CSV file.</p>
                        </div>
                    </div>
                </div>

                <Tip>Always add a contact's email address. Without it, you cannot send emails from Relavo or track email history.</Tip>
            </div>
        )
    },

    // ─── 4. COMPANIES ─────────────────────────────────────────────────────────
    {
        id: 'companies',
        title: 'Companies',
        icon: Building2,
        content: (
            <div className="space-y-8">
                <div>
                    <p className="text-slate-600 text-base leading-relaxed">
                        Companies represent <strong>organizations</strong> that you deal with — your clients' businesses,
                        vendors, partners, or any other entity. A Company can have <strong>multiple Contacts</strong> linked to
                        it (e.g., the company "ABC Enterprises" can have contacts Ravi Sharma (CEO) and Priya Mehta (Finance)).
                    </p>
                    <Example title="B2B Business Use Case">
                        You sell software to businesses. Your customer is "Horizon Technologies". Within that company, you deal with:
                        <br />• <strong>Anil Kumar</strong> — the Decision Maker (CEO)
                        <br />• <strong>Sara Patel</strong> — the Technical Contact (IT Manager)
                        <br />• <strong>Rohit Jain</strong> — the Finance Contact (CFO)
                        <br /><br />All three are Contacts. "Horizon Technologies" is the Company. Link all three contacts to the company.
                        Now when you open Horizon Technologies, you see all people, all deals, all history — in one place.
                    </Example>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Inside a Company Record</h3>
                    <div className="space-y-3">
                        {[
                            { tab: 'Overview', desc: 'Company details — address, phone, industry, size, website, and custom fields. This is the master profile of the business.' },
                            { tab: 'Contacts', desc: 'All people at this company. Click any name to jump to their Contact record.' },
                            { tab: 'Opportunities', desc: 'All deals linked to this company across all contacts. Great for seeing total business potential of a single account.' },
                            { tab: 'History', desc: 'Timeline of all interactions your team has had with this company — calls, emails, meetings.' },
                            { tab: 'Documents', desc: 'Company-level files like NDAs, corporate agreements, partnership contracts.' },
                        ].map(t => (
                            <div key={t.tab} className="flex gap-4 border border-slate-200 bg-white rounded-xl p-4 items-start">
                                <Badge label={t.tab} color="bg-purple-100 text-purple-700" />
                                <p className="text-sm text-slate-600">{t.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <Tip>If you work in B2C (selling to individuals, not businesses), you may not use Companies much. But for B2B sales, Companies are essential for account management.</Tip>
            </div>
        )
    },

    // ─── 5. OPPORTUNITIES / PIPELINE ──────────────────────────────────────────
    {
        id: 'opportunities',
        title: 'Opportunities & Pipeline',
        icon: Briefcase,
        content: (
            <div className="space-y-8">
                <div>
                    <p className="text-slate-600 text-base leading-relaxed">
                        An <strong>Opportunity</strong> is a potential sale — a deal you are working on with a customer.
                        It has a monetary value, a stage (how far along the deal is), a contact or company it belongs to,
                        and an expected close date. The <strong>Pipeline</strong> is the visual view of all your deals
                        organized by stage.
                    </p>
                    <Example title="What is an Opportunity?">
                        Ravi Sharma from Horizon Technologies expressed interest in buying your ₹2,50,000 software package.
                        You create an Opportunity called <strong>"Horizon Technologies — Software Deal"</strong>, set the value to
                        ₹2,50,000, set the stage to "Proposal Sent", set the close date to "30th November", and link it to
                        Ravi's contact. Now you can track this deal every step of the way.
                    </Example>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Deal Stages — What They Mean</h3>
                    <div className="flex flex-wrap gap-2 mb-4">
                        {['Lead', 'Qualified', 'Proposal Sent', 'Negotiation', 'Won', 'Lost'].map((stage, i) => (
                            <div key={stage} className="flex items-center gap-1">
                                <span className={`px-3 py-1.5 text-sm font-bold rounded-full ${
                                    stage === 'Won' ? 'bg-green-100 text-green-800' :
                                    stage === 'Lost' ? 'bg-red-100 text-red-800' :
                                    'bg-indigo-100 text-indigo-800'
                                }`}>{stage}</span>
                                {i < 5 && <ChevronRight className="h-4 w-4 text-slate-300" />}
                            </div>
                        ))}
                    </div>
                    <div className="space-y-2">
                        {[
                            { stage: 'Lead', desc: 'Someone has shown interest but you have not yet verified if they are a real potential buyer.' },
                            { stage: 'Qualified', desc: 'You have confirmed they have the budget, authority, need, and timeline to buy. This is a real opportunity.' },
                            { stage: 'Proposal Sent', desc: 'You have sent them a quote or proposal. Now you are waiting for a response.' },
                            { stage: 'Negotiation', desc: 'They want to buy but are discussing pricing, terms, or scope. Actively in talks.' },
                            { stage: 'Won', desc: '🎉 The deal is closed! They agreed and the sale happened. Revenue is confirmed.' },
                            { stage: 'Lost', desc: 'The deal did not happen. They chose a competitor, ran out of budget, or said no. Log the reason so you can learn from it.' },
                        ].map(s => (
                            <div key={s.stage} className="flex gap-3 items-start text-sm">
                                <Badge label={s.stage} color={s.stage === 'Won' ? 'bg-green-100 text-green-700' : s.stage === 'Lost' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'} />
                                <p className="text-slate-600">{s.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Pipeline Board View</h3>
                    <p className="text-slate-600 mb-4">The Pipeline Board (also called Kanban view) shows all your deals as cards in columns. Each column is a stage. You can <strong>drag and drop</strong> a deal card from one column to another to update its stage.</p>
                    <Example title="Using the Pipeline Board">
                        Your "Horizon Technologies" deal was in "Proposal Sent". They just called to say they want to buy. You drag the card from "Proposal Sent" to "Won". The deal is now marked as won, and the revenue is counted in your reports.
                    </Example>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Analytics Sub-Modules</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                        {[
                            { title: 'Sales Forecast', desc: 'Predicts how much revenue you are likely to earn based on your current pipeline and probability of winning each deal.' },
                            { title: 'Win/Loss Analysis', desc: 'Shows why deals are being won or lost. Identifies patterns like "We lose 70% of deals in the Negotiation stage".' },
                            { title: 'Deal Velocity', desc: 'How fast deals move through your pipeline. Identifies bottlenecks — "Deals are stuck in Proposal Sent for an average of 22 days".' },
                            { title: 'Sales Leaderboard', desc: 'Ranks your sales team by performance — who won the most deals, who has the highest pipeline value.' },
                        ].map(a => (
                            <div key={a.title} className="bg-white border border-slate-200 rounded-xl p-4">
                                <p className="font-bold text-slate-800 mb-1">{a.title}</p>
                                <p className="text-sm text-slate-600">{a.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <Tip>Always set an Expected Close Date on every opportunity. This is how the Sales Forecast and "Closing This Week" widgets work. Without a date, the deal will not appear in forecasts.</Tip>
            </div>
        )
    },

    // ─── 6. ACTIVITIES & TASKS ────────────────────────────────────────────────
    {
        id: 'activities',
        title: 'Activities & Tasks',
        icon: Calendar,
        content: (
            <div className="space-y-8">
                <div>
                    <p className="text-slate-600 text-base leading-relaxed">
                        <strong>Activities</strong> are scheduled events — calls to make, meetings to attend, emails to send.
                        <strong> Tasks</strong> are to-do items without a specific time, like "Review proposal" or "Update CRM data".
                        Together, they ensure nothing falls through the cracks and you always know what action to take next.
                    </p>
                    <Example title="Daily Use of Activities">
                        Monday morning: You open Activities page. You see:
                        <br />• 9:00 AM — Call with Ravi Sharma (Horizon Technologies)
                        <br />• 11:00 AM — Demo meeting with Sara from TechVision
                        <br />• 2:00 PM — Follow-up call with John (pending since last Friday)
                        <br /><br />This is your daily action plan, all built automatically from activities you and your team scheduled.
                    </Example>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Activity Types</h3>
                    <div className="grid md:grid-cols-3 gap-3">
                        {[
                            { type: '📞 Call', desc: 'Scheduled telephone or video call with a contact.' },
                            { type: '🤝 Meeting', desc: 'In-person or virtual meeting. Can have a location or video link.' },
                            { type: '📧 Email', desc: 'A scheduled email you plan to send on a specific date.' },
                            { type: '✅ Task', desc: 'Any action item without a fixed time. "Prepare proposal", "Review contract".' },
                            { type: '📝 Note', desc: 'Record a note about a past interaction. "Called client, left voicemail."' },
                            { type: '🔁 Recurring', desc: 'An activity that repeats — daily, weekly, monthly. Good for standing meetings.' },
                        ].map(a => (
                            <div key={a.type} className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                                <p className="font-bold text-slate-800 mb-1">{a.type}</p>
                                <p className="text-xs text-slate-600">{a.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Scheduling an Activity</h3>
                    <div className="space-y-4">
                        <Step n={1} title="Open a Contact or Opportunity" desc="Navigate to the record you want to schedule the activity for (e.g., Ravi Sharma's contact page)." />
                        <Step n={2} title='Click the "Activities" tab' desc='Switch to the Activities tab inside the record.' />
                        <Step n={3} title='Click "+ Schedule Activity"' desc='A form appears asking for the activity type, date, time, and description.' />
                        <Step n={4} title="Fill in the details" desc='Choose "Call", set the date and time, write a note like "Discuss software pricing". Assign it to a team member if needed.' />
                        <Step n={5} title="Save" desc='The activity is saved. It will appear in the Activities calendar and send a reminder notification before the scheduled time.' />
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Calendar View</h3>
                    <p className="text-slate-600">The Schedule page (Activities) shows a full calendar view — day, week, or month. All activities appear as calendar blocks. You can click on any block to view or edit that activity.</p>
                </div>

                <Tip>When you complete an activity (like finishing a call), click "Mark Complete" and add a result note like "Client interested, will decide by Friday". This keeps your History tab accurate for everyone on the team.</Tip>
            </div>
        )
    },

    // ─── 7. REPORTS & ANALYTICS ───────────────────────────────────────────────
    {
        id: 'reports',
        title: 'Reports & Analytics',
        icon: BarChart3,
        content: (
            <div className="space-y-8">
                <div>
                    <p className="text-slate-600 text-base leading-relaxed">
                        Reports give you <strong>data-driven answers</strong> to questions like "How much did we earn last month?",
                        "Which salesperson is performing best?", "Which products are selling most?", and "How long does it take
                        to close a deal?". Reports turn raw data into clear, visual insights.
                    </p>
                    <Example title="Why Reports Matter">
                        Without reports: Your boss asks "How are sales this quarter?" You guess or manually count.
                        <br /><br />With Relavo Reports: You open the Sales by Month report. In 3 seconds you see a bar chart showing Q1 revenue was ₹12L, up 23% from last quarter. You also see Deal Stage conversion rates, average deal size, and top-performing salespeople.
                    </Example>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Available Reports</h3>
                    <div className="space-y-3">
                        {[
                            { name: 'Sales Summary', desc: 'Total revenue, deals won, deals lost, and average deal size — for any date range you choose.' },
                            { name: 'Pipeline Report', desc: 'Breakdown of deals by stage, showing value and count at each stage.' },
                            { name: 'Contact Growth', desc: 'How many new contacts were added per month — shows if your lead generation is growing.' },
                            { name: 'Activity Report', desc: 'How many calls, meetings, and emails your team logged. Shows team engagement levels.' },
                            { name: 'Won/Lost Analysis', desc: 'Why deals were won or lost. Requires your team to log a "Reason Lost" when marking a deal as lost.' },
                            { name: 'Custom Report Builder', desc: 'Build your own report — choose any fields, apply filters, group by any dimension.' },
                        ].map(r => (
                            <div key={r.name} className="flex gap-4 border border-slate-200 rounded-xl p-4 bg-white">
                                <BarChart3 className="h-5 w-5 text-indigo-500 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-bold text-slate-800">{r.name}</p>
                                    <p className="text-sm text-slate-600">{r.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Exporting Reports</h3>
                    <p className="text-slate-600 mb-4">Every report can be exported. After running a report, look for the export button to download as:</p>
                    <div className="flex gap-3 flex-wrap">
                        <Badge label="📊 Excel (.xlsx)" color="bg-green-100 text-green-800" />
                        <Badge label="📄 CSV" color="bg-blue-100 text-blue-800" />
                        <Badge label="🖨️ PDF" color="bg-red-100 text-red-800" />
                    </div>
                </div>

                <Tip>Use the date range filter at the top of every report. Comparing "This Month vs. Last Month" is the fastest way to spot whether your business is growing or declining.</Tip>
            </div>
        )
    },

    // ─── 8. EMAIL & INTEGRATIONS ──────────────────────────────────────────────
    {
        id: 'email',
        title: 'Email & Integrations',
        icon: Mail,
        content: (
            <div className="space-y-8">
                <div>
                    <p className="text-slate-600 text-base leading-relaxed">
                        Relavo integrates with <strong>Gmail</strong> and <strong>Microsoft Outlook (O365)</strong>
                        so your emails are automatically synced into the CRM. Every email you send to or receive from a contact
                        appears in their History tab — without you having to copy-paste anything manually.
                    </p>
                    <Example title="Email Sync in Practice">
                        You sent 15 emails to Ravi Sharma through Gmail over the past month. After connecting Gmail to Relavo, all 15 emails appear in Ravi's contact record under the Emails tab. Your colleague can see the full conversation even though they never used Gmail.
                    </Example>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Email Templates</h3>
                    <p className="text-slate-600 mb-4">Email Templates let you save pre-written emails that you use repeatedly. Instead of typing the same email 50 times, you create a template once and reuse it with one click.</p>
                    <Example title="Using Email Templates">
                        You always send the same "Welcome" email to new clients. Create a template called <strong>"New Client Welcome"</strong> with the standard content. When you onboard a new client, open their contact → Emails → Select Template → "New Client Welcome" → send. Done in 10 seconds instead of 5 minutes.
                    </Example>
                    <div className="space-y-3 mt-4">
                        <Step n={1} title='Go to Email Templates' desc='Click "Templates" in the sidebar under Communication.' />
                        <Step n={2} title='Click "+ New Template"' desc='Give it a name (e.g., "Follow-up after Demo"), a subject line, and write the email body.' />
                        <Step n={3} title="Use merge fields" desc='Insert {{contact.firstName}}, {{contact.company}} to personalize each email automatically.' />
                        <Step n={4} title="Save and use" desc='The template is now available when sending emails from any Contact or Opportunity record.' />
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Email Signatures</h3>
                    <p className="text-slate-600">Create a professional email signature (name, title, phone, logo) that is automatically added to every email you send from Relavo. Go to <strong>Signatures</strong> in the sidebar, click "+ New Signature", design it, and set it as your default.</p>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Connecting Gmail or Outlook</h3>
                    <div className="space-y-3">
                        <Step n={1} title="Go to Settings → Integrations" desc='Only Admins can connect email accounts on behalf of the organization.' />
                        <Step n={2} title="Click Connect Gmail or Connect Outlook" desc='A pop-up will appear asking you to log in to your Google or Microsoft account and grant permissions.' />
                        <Step n={3} title="Authorize access" desc='Relavo requests read and send email permissions. Click Allow.' />
                        <Step n={4} title="Sync begins automatically" desc='Emails from the past 30 days will sync within a few minutes. New emails sync in real time.' />
                    </div>
                </div>

                <Warning>Connecting your email account shares your email data with Relavo. Your admin controls this setting. Do not connect a personal email account — only use your work email.</Warning>
            </div>
        )
    },

    // ─── 9. QUOTES & PRODUCTS ─────────────────────────────────────────────────
    {
        id: 'quotes',
        title: 'Quotes & Products',
        icon: FileText,
        content: (
            <div className="space-y-8">
                <div>
                    <p className="text-slate-600 text-base leading-relaxed">
                        A <strong>Quote</strong> is a formal price proposal you send to a customer. It lists the products
                        or services, quantities, unit prices, discounts, taxes, and total amount. The customer can view the quote
                        online, digitally sign it, and accept or decline — without any back-and-forth printing or scanning.
                        <strong> Products</strong> is your product/service catalogue — the items you add to quotes.
                    </p>
                    <Example title="Full Quote Workflow">
                        Ravi from Horizon Technologies wants a quote for 10 software licences + 3 months of support.
                        <br /><br />1. You open his Opportunity → Create Quote.
                        <br />2. Add "Software Licence × 10 @ ₹15,000 each" and "Support Package × 3 months @ ₹5,000/month".
                        <br />3. Apply a 10% discount. The system calculates GST automatically.
                        <br />4. Click Send. Ravi gets an email with a link to view the professional quote online.
                        <br />5. Ravi clicks Accept and digitally signs. You get a notification immediately.
                        <br />6. The opportunity is automatically moved to "Won".
                    </Example>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Creating a Quote</h3>
                    <div className="space-y-3">
                        <Step n={1} title="Go to Quotes or open an Opportunity" desc='Click "+ New Quote". Fill in the subject, expiration date, and select the customer.' />
                        <Step n={2} title="Add line items" desc='Click "+ Add Item". Search for a product from your catalogue or type a custom item. Set quantity, unit price, and discount.' />
                        <Step n={3} title="Apply taxes" desc='Each line item can be marked as taxable. The tax rate (GST, VAT, etc.) is set in your Products catalogue.' />
                        <Step n={4} title="Choose a template" desc='Select a Quote Template (set up by your admin) to apply your company branding, logo, and colours.' />
                        <Step n={5} title="Preview and Send" desc='Preview the quote as your customer will see it. Click Send to email it directly from Relavo.' />
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Quote Statuses</h3>
                    <div className="flex flex-wrap gap-2">
                        {[
                            { status: 'Draft', color: 'bg-slate-100 text-slate-700', desc: 'Being prepared, not yet sent' },
                            { status: 'Sent', color: 'bg-blue-100 text-blue-700', desc: 'Emailed to the customer' },
                            { status: 'Viewed', color: 'bg-yellow-100 text-yellow-700', desc: 'Customer opened the link' },
                            { status: 'Accepted', color: 'bg-green-100 text-green-700', desc: 'Customer approved and signed' },
                            { status: 'Declined', color: 'bg-red-100 text-red-700', desc: 'Customer rejected the quote' },
                            { status: 'Expired', color: 'bg-gray-100 text-gray-700', desc: 'Passed the expiration date' },
                        ].map(s => (
                            <div key={s.status} className="flex flex-col items-center gap-1">
                                <Badge label={s.status} color={s.color} />
                                <p className="text-xs text-slate-500 text-center max-w-[100px]">{s.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Managing Your Products Catalogue</h3>
                    <p className="text-slate-600 mb-4">Go to <strong>Products</strong> in the sidebar to manage your product and service list.</p>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                            <p className="font-bold text-slate-800 mb-1">What to add</p>
                            <p className="text-sm text-slate-600">Every product or service you sell. Include the SKU code, description, unit price, unit of measure (piece, hour, month), and tax rate.</p>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                            <p className="font-bold text-slate-800 mb-1">Why it matters</p>
                            <p className="text-sm text-slate-600">When creating quotes, you search the catalogue instead of typing manually. This prevents pricing errors and ensures consistency across all quotes.</p>
                        </div>
                    </div>
                </div>

                <Tip>Set up your Products catalogue before creating any quotes. Even if you have 100 products, the time investment pays off — you will create accurate quotes 10× faster.</Tip>
            </div>
        )
    },

    // ─── 10. HELPDESK / TICKETS ───────────────────────────────────────────────
    {
        id: 'tickets',
        title: 'Helpdesk & Tickets',
        icon: Ticket,
        content: (
            <div className="space-y-8">
                <div>
                    <p className="text-slate-600 text-base leading-relaxed">
                        The Helpdesk module is your <strong>customer support system</strong>. When a customer has a problem,
                        complaint, or question, you create a <strong>Ticket</strong> to track it from open to resolved.
                        Each ticket has an assignee, priority, status, and conversation thread. No customer issue
                        gets forgotten or lost.
                    </p>
                    <Example title="Real Helpdesk Scenario">
                        Client Priya calls and says: "My login is not working."
                        <br /><br />Your support staff opens Relavo → Tickets → + New Ticket.
                        <br />• Subject: "Login not working"
                        <br />• Contact: Priya Mehta
                        <br />• Priority: High
                        <br />• Assigned to: Technical Support Team
                        <br /><br />The tech team investigates, adds notes to the ticket, and resolves the issue. The ticket is marked Resolved. Priya gets a notification. The full conversation is recorded for future reference.
                    </Example>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Ticket Statuses</h3>
                    <div className="space-y-2">
                        {[
                            { status: 'Open', color: 'bg-blue-100 text-blue-700', desc: 'Ticket is new and has not been worked on yet.' },
                            { status: 'In Progress', color: 'bg-yellow-100 text-yellow-700', desc: 'Team is actively working on this issue.' },
                            { status: 'Waiting', color: 'bg-orange-100 text-orange-700', desc: 'Waiting for the customer to reply or provide more information.' },
                            { status: 'Resolved', color: 'bg-green-100 text-green-700', desc: 'The issue has been fixed or the question has been answered.' },
                            { status: 'Closed', color: 'bg-gray-100 text-gray-700', desc: 'Ticket is fully closed — no further action required.' },
                        ].map(s => (
                            <div key={s.status} className="flex items-center gap-3">
                                <Badge label={s.status} color={s.color} />
                                <p className="text-sm text-slate-600">{s.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Ticket Priorities</h3>
                    <div className="flex gap-3 flex-wrap">
                        <Badge label="🔴 Critical" color="bg-red-100 text-red-800" />
                        <Badge label="🟠 High" color="bg-orange-100 text-orange-800" />
                        <Badge label="🟡 Medium" color="bg-yellow-100 text-yellow-800" />
                        <Badge label="🟢 Low" color="bg-green-100 text-green-800" />
                    </div>
                    <p className="text-sm text-slate-600 mt-3">Critical = system down / business halted. Low = minor question or cosmetic issue.</p>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Helpdesk Analytics</h3>
                    <p className="text-slate-600">The Helpdesk Analytics page shows: average ticket resolution time, number of open vs. resolved tickets, tickets by priority, and individual agent performance. This helps managers ensure support quality is maintained.</p>
                </div>

                <Tip>Always assign a Priority and an Assignee when creating a ticket. Unassigned tickets tend to be ignored. Priority levels ensure the right issues get attention first.</Tip>
            </div>
        )
    },

    // ─── 11. MARKETING ───────────────────────────────────────────────────────
    {
        id: 'marketing',
        title: 'Marketing & Campaigns',
        icon: Megaphone,
        content: (
            <div className="space-y-8">
                <div>
                    <p className="text-slate-600 text-base leading-relaxed">
                        The Marketing module lets you run <strong>email campaigns</strong>, build <strong>landing pages</strong>,
                        manage <strong>lead scoring</strong>, and set up <strong>lead assignment rules</strong>.
                        It connects your sales and marketing efforts — leads captured from a landing page automatically
                        appear as contacts in the CRM and get routed to the right salesperson.
                    </p>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Email Campaigns</h3>
                    <p className="text-slate-600 mb-4">Send a single email to hundreds or thousands of contacts simultaneously — like a newsletter, product announcement, or promotional offer.</p>
                    <Example title="Running an Email Campaign">
                        You have 500 contacts tagged as "Prospect" in your CRM. You want to send them an email about your new product launch.
                        <br /><br />1. Go to Marketing → New Campaign.
                        <br />2. Name it "Product Launch — Nov 2024".
                        <br />3. Select audience: Filter "Status = Prospect".
                        <br />4. Choose an email template or write the email.
                        <br />5. Schedule the send time: "Tomorrow at 9:00 AM".
                        <br />6. Relavo sends the email to all 500 contacts. You get a report showing opens, clicks, and bounces.
                    </Example>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Landing Pages</h3>
                    <p className="text-slate-600 mb-4">A Landing Page is a single webpage you create to capture leads. You can build it inside Relavo without any coding. Visitors fill in their details → contact is automatically created in Relavo.</p>
                    <Example title="Landing Page for a Free Trial">
                        You run a Facebook ad for a "Free Software Trial". The ad links to a Landing Page you built in Relavo. The page has a form: Name, Email, Phone, Company. When someone fills it, they appear as a new Contact in your CRM automatically, tagged as "Trial Lead", and routed to the right salesperson via Lead Assignment Rules.
                    </Example>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Lead Assignment Rules</h3>
                    <p className="text-slate-600 mb-4">Rules that automatically assign new leads to specific salespeople based on conditions like location, company size, or source. No manual assignment needed.</p>
                    <Example title="Lead Assignment Rules">
                        Rule 1: If lead City = "Mumbai" → Assign to Salesperson A
                        <br />Rule 2: If lead Company Size = "Enterprise" → Assign to Senior Account Manager
                        <br />Rule 3: If lead Source = "Website" → Assign to Inside Sales Team (Round Robin)
                    </Example>
                </div>

                <Tip>Lead Scoring helps prioritize hot leads. Set rules like "Add 10 points if they opened your email, Add 20 points if they clicked the pricing page link". Contacts with high scores are most likely to buy — focus your sales team there first.</Tip>
            </div>
        )
    },

    // ─── 12. WORKFLOWS / AUTOMATION ──────────────────────────────────────────
    {
        id: 'workflows',
        title: 'Workflows & Automation',
        icon: Zap,
        content: (
            <div className="space-y-8">
                <div>
                    <p className="text-slate-600 text-base leading-relaxed">
                        Workflows are <strong>automated sequences of actions</strong> triggered by specific events.
                        Instead of manually doing repetitive tasks, you set up a workflow once and Relavo does it
                        automatically every time the trigger condition is met. Think of it as hiring a robot assistant
                        that never forgets to do its job.
                    </p>
                    <Example title="Workflow: Auto Follow-Up Email">
                        <strong>Trigger:</strong> A new Contact is created with Status = "Lead"
                        <br /><strong>Action 1 (immediately):</strong> Send the "Welcome to Relavo" email template
                        <br /><strong>Action 2 (after 2 days):</strong> Create a Task for the assigned salesperson: "Follow up with new lead by phone"
                        <br /><strong>Action 3 (after 5 days, if no reply):</strong> Send follow-up email: "Did you get a chance to review our offer?"
                        <br /><br />This entire sequence runs automatically without any human doing anything manually.
                    </Example>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Workflow Triggers (What Starts It)</h3>
                    <div className="grid md:grid-cols-2 gap-3">
                        {[
                            'Contact created', 'Contact status changed', 'Deal stage changed', 'Deal marked as Won',
                            'Deal marked as Lost', 'Ticket created', 'Ticket status changed', 'Quote accepted',
                        ].map(t => (
                            <div key={t} className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm">
                                <Zap className="h-4 w-4 text-amber-500 flex-shrink-0" />
                                <span className="text-slate-700">{t}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Workflow Actions (What Happens)</h3>
                    <div className="grid md:grid-cols-2 gap-3">
                        {[
                            'Send an email template', 'Create a task', 'Schedule an activity', 'Update a field value',
                            'Assign to a user', 'Move deal to another stage', 'Send a webhook notification', 'Wait X days then do next step',
                        ].map(a => (
                            <div key={a} className="flex items-center gap-2 bg-green-50 border border-green-100 rounded-lg px-3 py-2 text-sm">
                                <CheckSquare className="h-4 w-4 text-green-600 flex-shrink-0" />
                                <span className="text-slate-700">{a}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Creating a Workflow</h3>
                    <div className="space-y-3">
                        <Step n={1} title='Go to Workflows' desc='Click Workflows in the sidebar. Click "+ New Workflow".' />
                        <Step n={2} title="Name and describe it" desc='Give it a clear name like "New Lead Nurture Sequence" so your team knows what it does.' />
                        <Step n={3} title="Set the Trigger" desc='Choose what event starts this workflow. E.g., "Contact created" + Condition: "Status is Lead".' />
                        <Step n={4} title="Add Actions" desc='Click "+ Add Step". Choose the action type, configure it, and set the delay if needed (e.g., "Wait 2 days, then send email").' />
                        <Step n={5} title='Activate the Workflow' desc='Toggle the workflow to Active. From this moment, it runs automatically for every matching event.' />
                    </div>
                </div>

                <Warning>Be careful with email-sending workflows. If you accidentally create a workflow that sends an email every time any field changes, you may flood your customers with unwanted emails. Always test with a small group first.</Warning>
            </div>
        )
    },

    // ─── 13. WEBHOOKS ─────────────────────────────────────────────────────────
    {
        id: 'webhooks',
        title: 'Webhooks & Integration Engine',
        icon: Link2,
        content: (
            <div className="space-y-8">
                <div>
                    <p className="text-slate-600 text-base leading-relaxed">
                        The <strong>Enterprise Webhooks & Integration Engine</strong> allows Relavo CRM to connect seamlessly with 
                        <strong> Slack, Zapier, Make.com, WhatsApp Business API</strong>, and your own custom microservices.
                        Whenever a key event occurs in Relavo (e.g. a web lead submits a form, a quote is signed, or an invoice is paid),
                        Relavo broadcasts a real-time HTTP POST JSON payload to all subscribed endpoints.
                    </p>
                    <Example title="Live Example: WhatsApp & Slack Automation">
                        A prospect fills out your Web-to-Lead landing page form.
                        <br /><br />
                        1. 💬 <strong>Slack Alert:</strong> Instantly sends a message to `#sales-leads`: <em>"🔥 New Lead! Alex Johnson from Innovate Inc. Phone: +1 555-0192"</em>
                        <br />
                        2. 📱 <strong>WhatsApp Notification:</strong> Automatically sends a WhatsApp welcome template to the lead's mobile phone!
                    </Example>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Setting Up a Webhook Endpoint</h3>
                    <div className="space-y-3">
                        <Step n={1} title="Go to System → Webhooks" desc='Access the Webhook Management dashboard under `/admin/webhooks` in the left sidebar.' />
                        <Step n={2} title="Click + Add Webhook" desc='Enter a friendly name (e.g. "Zapier Lead Handler") and your target HTTPS endpoint URL.' />
                        <Step n={3} title="Select Event Subscriptions" desc='Choose events like lead.created, opportunity.won, quote.signed, or invoice.paid.' />
                        <Step n={4} title="Set HMAC Secret Key" desc='Relavo signs all requests with an HMAC SHA256 header (X-Relavo-Signature) for bank-grade security.' />
                        <Step n={5} title="1-Click Live Test" desc='Click the ▶️ "Send Test" button on any webhook card to dispatch an instant test payload.' />
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Step-by-Step Integration Guides</h3>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                            <p className="font-bold text-slate-800 mb-2 flex items-center gap-2">💬 Slack Channel Notifications</p>
                            <p className="text-xs text-slate-600 leading-relaxed">
                                1. Open Slack → Apps → Add <strong>Incoming WebHooks</strong>.<br />
                                2. Pick channel (e.g. `#sales-leads`) & copy the Webhook URL.<br />
                                3. Paste URL in Relavo Webhooks & check <code>lead.created</code>.
                            </p>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                            <p className="font-bold text-slate-800 mb-2 flex items-center gap-2">⚡ Zapier Automation (5,000+ Apps)</p>
                            <p className="text-xs text-slate-600 leading-relaxed">
                                1. Create a Zap → Choose <strong>Webhooks by Zapier (Catch Hook)</strong>.<br />
                                2. Copy Zapier's webhook link & paste into Relavo CRM.<br />
                                3. Connect to Google Sheets, Trello, Gmail, or HubSpot!
                            </p>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                            <p className="font-bold text-slate-800 mb-2 flex items-center gap-2">🌀 Make.com (Integromat) Scenarios</p>
                            <p className="text-xs text-slate-600 leading-relaxed">
                                1. Create a Scenario in Make.com → Add <strong>Custom Webhook</strong> module.<br />
                                2. Copy scenario webhook URL & register in Relavo.<br />
                                3. Build complex multi-branch business logic.
                            </p>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                            <p className="font-bold text-slate-800 mb-2 flex items-center gap-2">📱 WhatsApp Business API (Twilio / Wati)</p>
                            <p className="text-xs text-slate-600 leading-relaxed">
                                1. Get your WhatsApp provider API endpoint (Twilio/Wati/Meta Cloud).<br />
                                2. Register webhook in Relavo for <code>lead.created</code>.<br />
                                3. Send automated instant WhatsApp templates to buyers.
                            </p>
                        </div>
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Sample JSON Payload (`lead.created`)</h3>
                    <div className="bg-slate-900 text-slate-100 rounded-xl p-4 font-mono text-xs overflow-x-auto">
                        <pre>{`{
  "event_type": "lead.created",
  "contact_id": 104,
  "email": "alex@innovate.com",
  "first_name": "Alex",
  "last_name": "Johnson",
  "phone": "+1 (555) 987-6543",
  "company": "Innovate Inc",
  "notes": "Interested in CRM enterprise pricing.",
  "submitted_at": "2026-08-12T18:44:00Z"
}`}</pre>
                    </div>
                </div>

                <Tip>Use free online tools like <a href="https://webhook.site" target="_blank" rel="noreferrer" className="underline font-bold text-indigo-600">webhook.site</a> to inspect live payloads and headers instantly when testing new webhooks.</Tip>
            </div>
        )
    },

    // ─── 14. GROUPS ───────────────────────────────────────────────────────────
    {
        id: 'groups',
        title: 'Groups',
        icon: FolderOpen,
        content: (
            <div className="space-y-8">
                <div>
                    <p className="text-slate-600 text-base leading-relaxed">
                        Groups are <strong>smart segments or lists of contacts</strong> grouped together for a common purpose.
                        You can manually add contacts to a group or create dynamic groups that automatically include contacts
                        matching specific criteria (e.g., all contacts in Mumbai with status "Customer").
                    </p>
                    <Example title="When to Use Groups">
                        <p>• <strong>"VIP Customers"</strong> — manually curated list of your top 50 accounts. Used for special pricing or priority support.</p>
                        <p>• <strong>"Mumbai Prospects"</strong> — auto-populated: Status=Lead, City=Mumbai. Used for a regional email campaign.</p>
                        <p>• <strong>"2024 Trade Show Leads"</strong> — contacts collected at the trade show. Used for a specific follow-up sequence.</p>
                        <p>• <strong>"Inactive Customers"</strong> — auto: last purchase more than 6 months ago. Used for re-engagement campaign.</p>
                    </Example>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Creating a Group</h3>
                    <div className="space-y-3">
                        <Step n={1} title='Click Groups in the sidebar → "+ New Group"' desc='Give the group a name and description.' />
                        <Step n={2} title="Choose: Manual or Dynamic" desc='Manual: you add contacts one by one. Dynamic: set filter rules and contacts are auto-included when they match.' />
                        <Step n={3} title="Add members" desc='For manual groups: search and add contacts. For dynamic groups: set filters (City = Mumbai, Status = Lead, etc.).' />
                        <Step n={4} title="Use the group" desc='Groups can be selected as audience when running email campaigns. They also appear on the contact record showing which groups the person belongs to.' />
                    </div>
                </div>

                <Tip>Dynamic Groups are the most powerful. Once set up, they update themselves automatically. A &quot;High Value Leads&quot; dynamic group (Lead Score {'>'} 70) always has the right people in it without any manual maintenance.</Tip>
            </div>
        )
    },

    // ─── 15. WORD TEMPLATES ───────────────────────────────────────────────────
    {
        id: 'word-templates',
        title: 'Word Templates (Mail Merge)',
        icon: FileSignature,
        content: (
            <div className="space-y-8">
                <div>
                    <p className="text-slate-600 text-base leading-relaxed">
                        Word Templates allow you to create <strong>professional documents</strong> — letters, contracts,
                        certificates, proposals — that are automatically personalized with contact data.
                        You design the template once with placeholders like <code className="text-xs bg-slate-100 px-1 rounded">{'{{contact.name}}'}</code>,
                        and Relavo fills in the real data for each contact when you generate the document.
                        This is often called <strong>Mail Merge</strong>.
                    </p>
                    <Example title="Contract Generation with Word Templates">
                        You have a standard Service Agreement contract template. It has placeholders:
                        <br />• "This agreement is between <strong>{'{{company.name}}'}</strong> and Your Company Ltd."
                        <br />• "Contact Person: <strong>{'{{contact.fullName}}'}</strong>"
                        <br />• "Effective Date: <strong>{'{{today}}'}</strong>"
                        <br /><br />When Ravi Sharma from Horizon Technologies signs a deal, you open his contact → Word Templates → Service Agreement → Generate. In 2 seconds, you have a fully filled-in PDF ready to share. No manual editing, no typos.
                    </Example>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Available Merge Fields</h3>
                    <div className="grid md:grid-cols-3 gap-3">
                        {[
                            { field: '{{contact.firstName}}', label: 'Contact first name' },
                            { field: '{{contact.fullName}}', label: 'Full name' },
                            { field: '{{contact.email}}', label: 'Email address' },
                            { field: '{{contact.phone}}', label: 'Phone number' },
                            { field: '{{company.name}}', label: 'Company name' },
                            { field: '{{today}}', label: "Today's date" },
                        ].map(f => (
                            <div key={f.field} className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                                <code className="text-xs text-indigo-700 font-mono">{f.field}</code>
                                <p className="text-xs text-slate-500 mt-1">{f.label}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Creating a Template</h3>
                    <div className="space-y-3">
                        <Step n={1} title='Go to Word Templates in the sidebar' desc='Click "+ New Template".' />
                        <Step n={2} title="Write your document" desc='Use the rich text editor built into Relavo. Insert merge fields by typing {{ or using the field picker.' />
                        <Step n={3} title="Save the template" desc='Give it a clear name (e.g., "Sales Proposal", "Service Agreement", "Welcome Letter").' />
                        <Step n={4} title="Generate a document" desc='Open any Contact or Opportunity → Word Templates tab → select your template → Generate. Download as DOCX or PDF.' />
                    </div>
                </div>
            </div>
        )
    },

    // ─── 16. KNOWLEDGE BASE ───────────────────────────────────────────────────
    {
        id: 'knowledge-base',
        title: 'Knowledge Base',
        icon: BookOpen,
        content: (
            <div className="space-y-8">
                <div>
                    <p className="text-slate-600 text-base leading-relaxed">
                        The Knowledge Base is an <strong>internal library of articles, how-to guides, and documentation</strong>
                        for your team. It is like an internal Wikipedia — a place to document processes, product information,
                        FAQs, and company policies so every team member has the answers they need without asking someone else.
                    </p>
                    <Example title="What Goes in the Knowledge Base?">
                        <p>• <strong>"How to process a refund"</strong> — Step-by-step guide for support agents.</p>
                        <p>• <strong>"Product Specifications — Model X200"</strong> — Technical details for the sales team.</p>
                        <p>• <strong>"Objection Handling Script"</strong> — How to respond when a customer says "it's too expensive".</p>
                        <p>• <strong>"Company Leave Policy 2024"</strong> — HR documents all teams can access.</p>
                    </Example>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Writing an Article</h3>
                    <div className="space-y-3">
                        <Step n={1} title='Go to Knowledge Base → "+ New Article"' desc='The article editor opens — a rich text editor similar to Google Docs.' />
                        <Step n={2} title="Write the article" desc='Add a title, category, and content. Use headings, bullet points, images, and code blocks to make it readable.' />
                        <Step n={3} title="Set visibility" desc='Mark as Published (visible to all) or Draft (visible only to editors).' />
                        <Step n={4} title="Save" desc='The article is searchable in the Knowledge Base immediately after publishing.' />
                    </div>
                </div>

                <Tip>A well-maintained Knowledge Base reduces repetitive questions and onboards new team members faster. If someone asks you the same question twice, write an article about it.</Tip>
            </div>
        )
    },

    // ─── 17. CUSTOM FIELDS ────────────────────────────────────────────────────
    {
        id: 'custom-fields',
        title: 'Custom Fields & Tables',
        icon: Settings,
        content: (
            <div className="space-y-8">
                <div>
                    <p className="text-slate-600 text-base leading-relaxed">
                        Every business is different. Relavo comes with standard fields (Name, Email, Phone, etc.),
                        but your business may need to track additional information like "Customer Tier", "Budget Range",
                        "Preferred Language", or "Contract Renewal Date". <strong>Custom Fields</strong> let you add
                        these extra fields to Contacts, Companies, or Opportunities without any coding.
                        <strong> Custom Tables</strong> let you create entire new data structures for unique business data.
                    </p>
                    <Example title="Custom Fields in Practice">
                        A real estate company using Relavo adds these custom fields to Contacts:
                        <br />• <strong>Property Interest</strong> (Dropdown: Apartment, Villa, Plot, Commercial)
                        <br />• <strong>Budget Range</strong> (Dropdown: Under 50L, 50L–1Cr, 1Cr+)
                        <br />• <strong>Preferred Location</strong> (Text)
                        <br />• <strong>Site Visit Done?</strong> (Checkbox: Yes/No)
                        <br /><br />Now every contact has real estate-specific info. Salespeople can filter "Show all contacts interested in Villas with budget 1Cr+ who have not done a site visit."
                    </Example>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Custom Field Types</h3>
                    <div className="grid md:grid-cols-3 gap-3">
                        {[
                            { type: 'Text', desc: 'Single line of text. For names, codes, identifiers.' },
                            { type: 'Text Area', desc: 'Multiple lines. For longer notes or descriptions.' },
                            { type: 'Number', desc: 'Numeric value. For quantities, scores, IDs.' },
                            { type: 'Dropdown', desc: 'Choose one from a predefined list of options.' },
                            { type: 'Multi-Select', desc: 'Choose multiple from a list. For tags or categories.' },
                            { type: 'Date', desc: 'A date picker. For renewal dates, birthdays.' },
                            { type: 'Checkbox', desc: 'True/False (Yes/No). For simple yes or no data.' },
                            { type: 'Currency', desc: 'A monetary value. Shows currency symbol.' },
                            { type: 'URL', desc: 'A web link. Clickable in the record.' },
                        ].map(f => (
                            <div key={f.type} className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                                <Badge label={f.type} color="bg-indigo-100 text-indigo-700" />
                                <p className="text-xs text-slate-600 mt-2">{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Custom Tables</h3>
                    <p className="text-slate-600 mb-4">
                        Custom Tables are for entirely new types of data your business needs to track that do not fit into
                        Contacts, Companies, or Opportunities. Think of them as custom spreadsheets inside Relavo —
                        but with relationships to your existing data.
                    </p>
                    <Example title="Custom Table: Support Visits">
                        A field service company needs to track on-site support visits for each customer. They create a Custom Table called "Service Visits" with fields: Visit Date, Engineer Name, Issue Description, Parts Used, Time Spent, Customer Signature. Each visit is a record linked to a Contact. When the contact is opened, all their service visit history appears.
                    </Example>
                </div>

                <Warning>Only Admins can create or modify Custom Fields and Custom Tables. Go to Admin → Custom Fields. Changes apply immediately to all records. Think carefully before deleting a field — you will lose all data stored in it.</Warning>
            </div>
        )
    },

    // ─── 18. HISTORY & AUDIT ──────────────────────────────────────────────────
    {
        id: 'history',
        title: 'History & Audit Logs',
        icon: History,
        content: (
            <div className="space-y-8">
                <div>
                    <p className="text-slate-600 text-base leading-relaxed">
                        <strong>History</strong> shows a chronological log of all activities and interactions
                        across the entire CRM — all calls, emails, and notes from all contacts in one place.
                        <strong> Audit Logs</strong> (Admin-only) record every change made to data — who changed what,
                        when, and what the old value was vs. the new value.
                    </p>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">History Page</h3>
                    <p className="text-slate-600 mb-4">Go to History in the sidebar to see a global feed of all team interactions. You can filter by date range, user, or activity type. This is useful for managers who want to see daily team activity at a glance.</p>
                    <Example title="Using History for Team Management">
                        The Sales Manager opens History for last week. They can see: "Anil made 12 calls, Sara had 5 meetings, Rohit logged 0 activities." This helps the manager give targeted feedback and coaching.
                    </Example>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Audit Logs (Admin Only)</h3>
                    <p className="text-slate-600 mb-4">Audit Logs record every data change — fields edited, records deleted, users added. Invaluable for data integrity and accountability.</p>
                    <Example title="Audit Log Investigation">
                        A customer's email was changed and now emails are bouncing. The Admin opens Audit Logs, searches for that contact, and sees: "Email changed from ravi@horizon.com to ravi@horixon.com by User ID 5 (Rohit) on Nov 10th at 2:34 PM." Typo identified. Problem solved.
                    </Example>
                    <Tip>Audit Logs are available at Admin → Audit Logs. Use them to investigate data errors, track who deleted records, or verify compliance with data policies.</Tip>
                </div>
            </div>
        )
    },

    // ─── 19. TOOLS ────────────────────────────────────────────────────────────
    {
        id: 'tools',
        title: 'Tools (Import, Export, Deduplication)',
        icon: Package,
        content: (
            <div className="space-y-8">
                <div>
                    <p className="text-slate-600 text-base leading-relaxed">
                        The Tools section contains utilities for managing your data in bulk — importing from external files,
                        exporting to spreadsheets, scanning for duplicate contacts, and defining global data lookup values.
                    </p>
                </div>

                <div className="space-y-6">
                    <div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">📤 Import Data</h3>
                        <p className="text-slate-600 mb-4">Bulk upload contacts, companies, or opportunities from a CSV or Excel file.</p>
                        <div className="space-y-3">
                            <Step n={1} title='Go to Tools → Import' desc='Select the type of data you are importing (Contacts, Companies, etc.).' />
                            <Step n={2} title="Download the template" desc='Click "Download Template" to get the correct column format. Fill your data into this file.' />
                            <Step n={3} title="Upload your file" desc='Drag and drop or browse your filled file. Relavo previews the first few rows.' />
                            <Step n={4} title="Map columns" desc='Match your file columns to Relavo fields (e.g., "Full Name" → First Name + Last Name).' />
                            <Step n={5} title="Import" desc='Relavo imports the data and shows a summary — records created, records skipped, errors.' />
                        </div>
                        <Warning>Importing with duplicate emails updates the existing record. Importing with a new email creates a new record. Always review the import summary carefully.</Warning>
                    </div>

                    <div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">📥 Export Data</h3>
                        <p className="text-slate-600 mb-4">Download your data as Excel, CSV, or PDF. You can export with active filters — so export only a specific segment.</p>
                        <Example title="Smart Export">
                            You want to share a list of all Mumbai customers with your regional manager. Filter Contacts by City=Mumbai, Status=Customer, then click Export. Send the CSV directly. No manual sorting needed.
                        </Example>
                    </div>

                    <div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">🔍 Duplicate Scanner</h3>
                        <p className="text-slate-600 mb-4">Scans your contact database for potential duplicates based on email, phone, or name similarity. Merge duplicates to keep your data clean.</p>
                        <Tip>Run the Duplicate Scanner monthly, especially after bulk imports. Duplicate contacts lead to sending the same email twice to one person, which looks unprofessional and damages your brand.</Tip>
                    </div>

                    <div>
                        <h3 className="text-xl font-bold text-slate-900 mb-3">📋 Lookup / Define Fields</h3>
                        <p className="text-slate-600">Manage global dropdown values — like Industry types, Contact Status options, Lead Source values. These are the options that appear in dropdown fields across the entire CRM. Admins can add, edit, or remove these values from here.</p>
                    </div>
                </div>
            </div>
        )
    },

    // ─── 20. ADMIN & USER MANAGEMENT ─────────────────────────────────────────
    {
        id: 'admin',
        title: 'Admin & User Management',
        icon: Shield,
        content: (
            <div className="space-y-8">
                <div>
                    <p className="text-slate-600 text-base leading-relaxed">
                        The Admin section is for <strong>system administrators</strong> — the people responsible for
                        configuring and managing the CRM for the entire organization. This includes managing user accounts,
                        defining access permissions through roles, and configuring system-wide settings.
                    </p>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">User Management</h3>
                    <p className="text-slate-600 mb-4">Found at <strong>Admin → Users</strong>. Add, edit, deactivate, or remove users who have access to Relavo.</p>
                    <div className="space-y-3">
                        <Step n={1} title='Click "+ Invite User"' desc={"Enter the new user's name and email address."} />
                        <Step n={2} title="Assign a Role" desc='Select a role (Admin, Manager, Sales, Support). The role controls what the user can see and do.' />
                        <Step n={3} title="Send Invite" desc='The user receives an email with a link to set their password and log in.' />
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Roles & Permissions</h3>
                    <p className="text-slate-600 mb-4">Roles define what each user can do. You can create custom roles or use the built-in ones.</p>
                    <div className="grid md:grid-cols-2 gap-3">
                        {[
                            { role: 'Admin', desc: 'Full access to everything — settings, all data, user management, audit logs, webhooks.' },
                            { role: 'Manager', desc: 'Can view and edit all records, run reports, view team activity. Cannot manage users or system settings.' },
                            { role: 'Sales', desc: 'Can create and manage contacts, companies, opportunities, and activities. Cannot see admin settings or other users\' private data.' },
                            { role: 'Support', desc: 'Can view contacts and manage support tickets. Cannot access opportunities or financial data.' },
                        ].map(r => (
                            <div key={r.role} className="bg-white border border-slate-200 rounded-xl p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <Shield className="h-4 w-4 text-indigo-500" />
                                    <Badge label={r.role} color="bg-indigo-100 text-indigo-700" />
                                </div>
                                <p className="text-sm text-slate-600">{r.desc}</p>
                            </div>
                        ))}
                    </div>
                    <Tip>Create custom roles for unique needs. For example, a "Finance" role that can only view Quotes and Invoices but not Contacts or Opportunities.</Tip>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Two-Factor Authentication (2FA)</h3>
                    <p className="text-slate-600 mb-4">2FA adds a second security layer. In addition to a password, users must enter a 6-digit code from an authenticator app (Google Authenticator, Microsoft Authenticator) when logging in. Highly recommended for all users, especially Admins.</p>
                    <div className="space-y-2">
                        <Step n={1} title='Go to your Profile → Security tab' desc='Click "Enable Two-Factor Authentication".' />
                        <Step n={2} title="Scan the QR code" desc='Open your authenticator app and scan the QR code shown on screen.' />
                        <Step n={3} title="Enter verification code" desc='Type the 6-digit code from your app to confirm setup.' />
                        <Step n={4} title="Save recovery codes" desc='Store the backup recovery codes in a safe place. These are needed if you lose access to your phone.' />
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Email Settings</h3>
                    <p className="text-slate-600">Found at <strong>Settings → Email</strong>. Configure the SMTP settings for system emails (password resets, notifications, campaign sending). This is a one-time setup by the Admin that enables all email functionality across Relavo.</p>
                </div>
            </div>
        )
    },

    // ─── 21. SEARCH & SAVED SEARCHES ─────────────────────────────────────────
    {
        id: 'search',
        title: 'Global Search & Saved Searches',
        icon: Search,
        content: (
            <div className="space-y-8">
                <div>
                    <p className="text-slate-600 text-base leading-relaxed">
                        <strong>Global Search</strong> lets you instantly find anything in Relavo — contacts, companies,
                        opportunities, quotes, or tickets — by typing a name, email, or keyword.
                        <strong> Saved Searches</strong> let you save complex filter combinations so you can rerun them
                        in one click instead of setting up the filters every time.
                    </p>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Using Global Search</h3>
                    <div className="bg-slate-900 text-slate-100 rounded-xl p-4 font-mono text-sm">
                        <p className="text-slate-400 text-xs mb-2">Press Ctrl+K (Windows) or ⌘+K (Mac)</p>
                        <p className="text-white">🔍 Search anything...</p>
                        <div className="mt-3 space-y-2">
                            <div className="bg-slate-800 rounded p-2">
                                <span className="text-indigo-400 text-xs">CONTACT</span>
                                <p className="text-white">Ravi Sharma — Horizon Technologies</p>
                            </div>
                            <div className="bg-slate-800 rounded p-2">
                                <span className="text-green-400 text-xs">OPPORTUNITY</span>
                                <p className="text-white">Software Deal — ₹2,50,000</p>
                            </div>
                            <div className="bg-slate-800 rounded p-2">
                                <span className="text-purple-400 text-xs">COMPANY</span>
                                <p className="text-white">Horizon Technologies</p>
                            </div>
                        </div>
                    </div>
                    <p className="text-sm text-slate-600 mt-3">Results appear instantly as you type. Click any result to jump directly to that record.</p>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Saved Searches</h3>
                    <p className="text-slate-600 mb-4">Found at <strong>Saved Searches</strong> in the sidebar. Create a search by applying filters in Contacts or Opportunities, then clicking "Save Search". Name it and it will appear in your Saved Searches for instant reuse.</p>
                    <Example title="Useful Saved Searches to Create">
                        <p>• <strong>"My Open Leads"</strong> — Contacts where Status=Lead, Assigned To=Me</p>
                        <p>• <strong>"Deals Closing This Month"</strong> — Opportunities where Close Date = this month, Stage ≠ Won/Lost</p>
                        <p>• <strong>"Inactive Customers"</strong> — Contacts where Status=Customer, Last Activity older than 90 days</p>
                        <p>• <strong>"High Value Prospects"</strong> — Contacts where Lead Score greater than 70</p>
                    </Example>
                </div>
            </div>
        )
    },

    // ─── 22. PROFILE & SETTINGS ───────────────────────────────────────────────
    {
        id: 'profile',
        title: 'Your Profile & Settings',
        icon: Receipt,
        content: (
            <div className="space-y-8">
                <div>
                    <p className="text-slate-600 text-base leading-relaxed">
                        Your Profile page is where you manage your personal account settings — your name, avatar, password,
                        two-factor authentication, email signature, and connected email accounts (Gmail or Outlook).
                        Access it by clicking your name or avatar in the top-right corner.
                    </p>
                </div>

                <div>
                    <h3 className="text-xl font-bold text-slate-900 mb-4">Profile Sections</h3>
                    <div className="space-y-3">
                        {[
                            { section: 'Personal Info', desc: 'Update your display name, job title, phone number, and profile photo. This is how colleagues see you in the CRM.' },
                            { section: 'Change Password', desc: 'Update your login password. Use a strong password with letters, numbers, and symbols. Minimum 8 characters.' },
                            { section: 'Two-Factor Auth', desc: 'Enable or disable 2FA for your account. Highly recommended for security.' },
                            { section: 'Login History', desc: 'See a log of every time your account was accessed — date, time, and IP address. Check this for any suspicious logins.' },
                            { section: 'Connected Apps', desc: 'Connect your personal Gmail or Outlook account to sync emails. Disconnect at any time.' },
                        ].map(s => (
                            <div key={s.section} className="border border-slate-200 rounded-xl p-4 bg-white">
                                <p className="font-bold text-slate-800 mb-1">{s.section}</p>
                                <p className="text-sm text-slate-600">{s.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <Warning>Never share your password with anyone — not even an IT Admin. If someone needs access to the system, the Admin should create a separate user account for them.</Warning>
            </div>
        )
    },

];

