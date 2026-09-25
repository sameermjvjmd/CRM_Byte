import React, { useState, useEffect, useRef } from 'react';
import { Search, ChevronRight, BookOpen, Download, Loader2, CheckCircle } from 'lucide-react';
import { userGuideSections } from '../data/userGuideData';
import jsPDF from 'jspdf';

// ─── Structured PDF Content (plain text, no React/JSX) ───────────────────────

const pdfContent = [
    {
        title: 'Getting Started',
        overview: 'Relavo CRM is your all-in-one business management platform. It helps you manage customers, track sales, send emails, create quotes, manage support tickets, run marketing campaigns — all from one place.',
        whatItIs: 'CRM stands for Customer Relationship Management. Think of it as a super-powered address book combined with a sales tracker, calendar, email tool, and reporting engine.',
        steps: [
            'Log in with your email and password. If 2FA is enabled, enter the code from your authenticator app.',
            'Check the Dashboard — it shows your business at a glance (revenue, deals, tasks due today).',
            'Add your first Contact: Click Contacts → + New Contact. Fill in name, email, and phone.',
            'Create an Opportunity: Go to Opportunities and link a deal to your contact with a value and close date.',
            'Schedule a follow-up: On the contact page, click + Activity to set a call or meeting reminder.',
        ],
        example: 'Without CRM: You call a client, but a colleague already called them yesterday. Nobody knew. The client is annoyed. Deal is lost.\n\nWith Relavo: Every call, email and note is recorded. Anyone opens the contact and sees the full history instantly.',
        tip: 'Use the left sidebar to navigate between modules. Press Ctrl+K to open Global Search from anywhere.',
    },
    {
        title: 'Dashboard',
        overview: 'The Dashboard is your business command centre. Every time you log in, it gives you an instant snapshot of how your business is performing without opening any report.',
        whatItIs: 'The Dashboard is the first screen after login. It shows live widgets that summarise your pipeline, revenue, tasks, and team activity.',
        steps: [
            'Total Revenue: Sum of all won deals — actual confirmed money.',
            'Pipeline Value: Total value of all open deals — potential revenue.',
            'Deals Closing This Week: Opportunities whose close date falls within the next 7 days.',
            'Conversion Rate: Percentage of deals you have won out of all deals worked on.',
            'Revenue Chart: Bar or line chart showing revenue by month — spot trends at a glance.',
        ],
        example: 'It is 9:00 AM. The Sales Manager opens Relavo. Dashboard shows: ₹4.2L total pipeline, 3 deals closing this week, 5 overdue tasks. In 30 seconds they know exactly where to focus for the day.',
        tip: 'The Dashboard is read-only. To change data, go to the relevant module (e.g., Contacts, Opportunities).',
    },
    {
        title: 'Contacts',
        overview: 'Contacts are individual people — your customers, leads, prospects, partners, or vendors. Every person you do business with should be a Contact in Relavo.',
        whatItIs: 'A Contact record stores a person\'s full profile — name, email, phone, company, address, custom fields — plus a complete activity history, linked deals, documents, and emails.',
        steps: [
            'Click "+ New Contact" in the top-right of the Contacts page.',
            'Fill in First Name, Last Name, Email, and Phone number.',
            'Link to a Company by typing the company name in the Company field.',
            'Set a Status: Lead, Prospect, Customer, Inactive, or Vendor.',
            'Scroll down to fill any custom fields your admin has set up (Budget, Tier, Region).',
            'Click Save to create the contact.',
        ],
        example: 'Ravi Sharma from Horizon Technologies enquires about software. You create a Contact for Ravi, link him to the Horizon Technologies Company, set Status = Lead. Every future email, call, and note is automatically stored on his record.',
        tip: 'Always add an email address. Without it you cannot send emails from Relavo or track email history on the contact.',
    },
    {
        title: 'Companies',
        overview: 'Companies represent organisations you deal with — client businesses, vendors, partners. A Company can have multiple Contacts linked to it.',
        whatItIs: 'A Company record is the master profile of a business. It links all people (Contacts), all deals (Opportunities), and all interactions (History) related to that business in one place.',
        steps: [
            'Click Companies in the sidebar → "+ New Company".',
            'Enter the company name, industry, website, phone, and address.',
            'Save the company.',
            'Open any Contact record and link them to this company in the Company field.',
            'Open the Company to see all linked Contacts, Opportunities, and History.',
        ],
        example: 'Your customer is "Horizon Technologies". You deal with Anil Kumar (CEO), Sara Patel (IT Manager), and Rohit Jain (CFO). All three are Contacts linked to the Horizon Technologies Company. Open the company and see all three people, all deals, and all interaction history in one view.',
        tip: 'B2B businesses should always use Companies. B2C businesses selling to individuals may not need them.',
    },
    {
        title: 'Opportunities & Pipeline',
        overview: 'An Opportunity is a potential sale — a deal you are working on with a customer. The Pipeline is the visual Kanban board showing all deals organised by stage.',
        whatItIs: 'Each Opportunity has a name, monetary value, stage (how far along the deal is), an expected close date, and is linked to a Contact or Company.',
        steps: [
            'Go to Opportunities → "+ New Opportunity".',
            'Enter the deal name, value (₹), and select the contact or company.',
            'Set the Stage: Lead, Qualified, Proposal Sent, Negotiation, Won, or Lost.',
            'Set the Expected Close Date — this powers forecasting widgets.',
            'On the Pipeline Board, drag and drop deal cards between stage columns to update progress.',
            'When won, move to "Won" — revenue is counted in reports automatically.',
        ],
        example: 'Ravi wants a quote for ₹2,50,000 software. You create an Opportunity "Horizon Technologies — Software Deal", value ₹2,50,000, stage "Proposal Sent", close date 30th November. After he agrees, drag the card to "Won". Revenue is now confirmed.',
        tip: 'Always set an Expected Close Date on every opportunity. Without a date, the deal will not appear in forecasts or the "Closing This Week" dashboard widget.',
    },
    {
        title: 'Activities & Tasks',
        overview: 'Activities are scheduled events — calls, meetings, emails. Tasks are to-do items without a fixed time. Together they ensure nothing falls through the cracks.',
        whatItIs: 'Activities are linked to specific Contact or Opportunity records. They appear in the calendar view and trigger reminder notifications before the scheduled time.',
        steps: [
            'Open a Contact or Opportunity record.',
            'Click the Activities tab.',
            'Click "+ Schedule Activity".',
            'Choose type: Call, Meeting, Email, Task, or Note.',
            'Set the date and time. Add a description.',
            'Assign to a team member if needed, then Save.',
            'When complete, click "Mark Complete" and add a result note.',
        ],
        example: 'Monday morning: You open the Activities page. You see: 9:00 AM call with Ravi Sharma, 11:00 AM demo with Sara from TechVision, 2:00 PM follow-up call with John. This is your daily action plan — automatically built from scheduled activities.',
        tip: 'When you finish a call, always click "Mark Complete" and write a note like "Client interested, will decide by Friday". This keeps the History tab accurate for your whole team.',
    },
    {
        title: 'Reports & Analytics',
        overview: 'Reports give you data-driven answers to questions like "How much did we earn last month?", "Who is the top salesperson?", and "How long does a deal take to close?"',
        whatItIs: 'The Reports module has built-in templates plus a custom report builder. All reports support date range filtering and can be exported to Excel, CSV, or PDF.',
        steps: [
            'Click Reports in the sidebar.',
            'Choose a report type: Sales Summary, Pipeline, Contact Growth, Activity, or Won/Loss.',
            'Set the date range using the filter at the top.',
            'View the chart and data table.',
            'Click Export to download as Excel, CSV, or PDF.',
            'Use the Custom Report Builder to create your own report with any fields.',
        ],
        example: 'Your boss asks "How are sales this quarter?" Open Sales Summary → set date range to Q1. In 3 seconds: Q1 revenue ₹12L, up 23% from last quarter. Conversion rate 28%. Average deal size ₹1.4L. Top performer: Anil Kumar.',
        tip: 'Compare "This Month vs Last Month" in every report. This is the fastest way to spot whether your business is growing or declining.',
    },
    {
        title: 'Email & Integrations',
        overview: 'Relavo integrates with Gmail and Microsoft Outlook (O365) so all emails to and from contacts are automatically synced and visible on their record.',
        whatItIs: 'Email integration means every email you send from Gmail or Outlook appears on the relevant contact\'s record automatically — no manual copying needed.',
        steps: [
            'Go to Settings → Integrations (Admin only).',
            'Click "Connect Gmail" or "Connect Outlook".',
            'Log in to your Google or Microsoft account and grant permissions.',
            'Relavo syncs the past 30 days of emails within minutes.',
            'New emails sync in real time going forward.',
            'Use Email Templates to save pre-written emails for reuse.',
            'Create an Email Signature under Signatures in the sidebar.',
        ],
        example: 'You sent 15 emails to Ravi Sharma through Gmail last month. After connecting Gmail, all 15 appear on Ravi\'s contact record under Emails. Your colleague can read the full conversation without ever opening Gmail.',
        tip: 'Only connect your work email to Relavo. Do not connect a personal email account.',
    },
    {
        title: 'Quotes & Products',
        overview: 'Quotes are formal price proposals sent to customers. Products is your catalogue of items you sell — the building blocks of every quote.',
        whatItIs: 'A Quote lists products, quantities, prices, discounts, and taxes. The customer receives an email link to view and digitally accept or decline the quote.',
        steps: [
            'Go to Products and add your product/service catalogue first.',
            'Open an Opportunity → Create Quote, or go to Quotes → "+ New Quote".',
            'Select the customer and set an expiration date.',
            'Add line items by searching your Products catalogue.',
            'Apply discounts per line or overall. Tax is calculated automatically.',
            'Choose a Quote Template for branded formatting.',
            'Preview the quote and click Send to email it to the customer.',
            'Track status: Draft → Sent → Viewed → Accepted / Declined.',
        ],
        example: 'Ravi wants 10 software licences @ ₹15,000 each and 3 months support @ ₹5,000/month. You create a quote, apply a 10% discount, add GST. Click Send. Ravi gets the link, reviews it online, clicks Accept and signs digitally. You get notified instantly. The opportunity moves to Won automatically.',
        tip: 'Set up your Products catalogue before creating any quotes. It prevents pricing errors and lets you create accurate quotes 10x faster.',
    },
    {
        title: 'Helpdesk & Tickets',
        overview: 'The Helpdesk is your customer support system. Every customer issue is tracked as a Ticket from open to resolved — nothing gets forgotten.',
        whatItIs: 'A Ticket records a customer issue with a status, priority, assignee, and conversation thread. All communication about that issue is stored in one place.',
        steps: [
            'Go to Tickets → "+ New Ticket".',
            'Enter a subject (e.g., "Login not working").',
            'Link to the Contact who reported the issue.',
            'Set Priority: Critical, High, Medium, or Low.',
            'Assign to the responsible team member.',
            'Add notes as the investigation progresses.',
            'Change status: Open → In Progress → Waiting → Resolved → Closed.',
        ],
        example: 'Client Priya calls — "My login is not working." Support creates a Ticket: Subject = Login issue, Contact = Priya Mehta, Priority = High, Assigned to = Tech Support. Tech team resolves it, marks Resolved. Priya gets a notification. Full conversation is recorded for future reference.',
        tip: 'Always set a Priority and Assignee when creating a ticket. Unassigned tickets are frequently ignored and SLAs are missed.',
    },
    {
        title: 'Marketing & Campaigns',
        overview: 'The Marketing module lets you run email campaigns to many contacts, build lead capture landing pages, and automatically route incoming leads to the right salesperson.',
        whatItIs: 'Marketing connects your outreach efforts to your CRM data. Leads captured from landing pages automatically become Contacts and get routed via Lead Assignment Rules.',
        steps: [
            'Go to Marketing → New Campaign.',
            'Name the campaign and choose the audience (filter by Status, City, Group, etc.).',
            'Select or write the email content.',
            'Schedule the send time or send immediately.',
            'View the campaign analytics: opens, clicks, bounces.',
            'Build Landing Pages under Marketing → Pages to capture new leads.',
            'Set Lead Assignment Rules to auto-assign new leads to salespeople.',
        ],
        example: 'You have 500 Prospect contacts. You want to announce a new product. Create campaign "Product Launch Nov 2024", audience = Status: Prospect, email content = your template. Schedule for 9 AM tomorrow. Relavo sends to all 500 and shows you a report: 312 opens (62%), 89 clicks (28%), 3 bounces.',
        tip: 'Use Lead Scoring to prioritise hot leads. Add 10 points per email open, 20 points per link click. Focus your sales team on contacts with the highest scores.',
    },
    {
        title: 'Workflows & Automation',
        overview: 'Workflows are automated sequences that run on their own when triggered by specific events — like a robot assistant that never forgets to do its job.',
        whatItIs: 'A Workflow has a Trigger (what starts it) and one or more Actions (what it does). Actions can include sending emails, creating tasks, updating fields, or waiting a number of days before the next step.',
        steps: [
            'Go to Workflows → "+ New Workflow".',
            'Give it a clear name like "New Lead Nurture Sequence".',
            'Set the Trigger: e.g., "Contact created" + Condition: Status = Lead.',
            'Add Action 1: Send email template "Welcome Email" immediately.',
            'Add Action 2: Wait 2 days, then create a Task "Follow up by phone".',
            'Add Action 3: Wait 5 more days, then send "Did you get our offer?" email.',
            'Activate the workflow. It runs automatically for every matching trigger.',
        ],
        example: 'Every new Lead automatically receives a welcome email, then 2 days later a salesperson gets a task to call them, then 5 days later a follow-up email is sent — all without any human doing anything manually.',
        tip: 'Test workflows on a small group of contacts before activating them fully. An accidental mass email to all customers is very hard to undo.',
    },
    {
        title: 'Webhooks',
        overview: 'A Webhook instantly notifies an external system (like WhatsApp, Slack, or your own software) when something happens in Relavo — such as a deal being won or a ticket being created.',
        whatItIs: 'Webhooks are automated HTTP requests Relavo sends to a URL you specify. The external system receives the data and can take action (e.g., send a WhatsApp message or update a spreadsheet).',
        steps: [
            'Go to Admin → Webhooks (Admin only).',
            'Click "+ New Webhook".',
            'Enter the target URL from the external system (e.g., a Zapier webhook URL).',
            'Select the events to listen for: "Opportunity Won", "Contact Created", "Ticket Opened", etc.',
            'Add a secret key for security (optional but recommended).',
            'Save and click Test to send a sample payload and verify it works.',
            'View delivery logs to monitor successful and failed deliveries.',
        ],
        example: 'You set up a webhook: When a deal is "Won" → send data to your WhatsApp Business API. Now every won deal triggers an automatic WhatsApp message to management: "Deal Won! Horizon Technologies — ₹2,50,000. Rep: Anil Kumar." No manual action required.',
        tip: 'Webhooks require technical knowledge on the receiving end. Use Zapier for no-code integrations — it provides ready-made webhook URLs that connect to 5000+ apps.',
    },
    {
        title: 'Groups',
        overview: 'Groups are named lists of contacts — either manually curated or automatically populated based on filter criteria. Used for targeted campaigns and segmentation.',
        whatItIs: 'A Dynamic Group automatically adds or removes contacts when they match (or stop matching) the filter rules you define. A Manual Group requires you to add contacts yourself.',
        steps: [
            'Click Groups → "+ New Group".',
            'Give it a name (e.g., "Mumbai Prospects") and description.',
            'Choose Manual or Dynamic.',
            'For Dynamic: set filter rules (City = Mumbai, Status = Lead).',
            'For Manual: search and add specific contacts.',
            'Use the group as an audience target when running email campaigns.',
        ],
        example: '"VIP Customers" — manually curated top 50 accounts for priority support. "Mumbai Prospects" — auto-populated: City=Mumbai, Status=Lead, used for a regional campaign. "2024 Trade Show Leads" — contacts from the trade show for a specific follow-up.',
        tip: 'Dynamic Groups are the most powerful. Once created, they update themselves automatically. A "High Value Leads" group always has the right people without any manual maintenance.',
    },
    {
        title: 'Word Templates (Mail Merge)',
        overview: 'Word Templates let you create professional personalised documents — contracts, proposals, letters, certificates — in seconds by merging contact data into a pre-written template.',
        whatItIs: 'You design a template once with placeholders like {{contact.fullName}} and {{company.name}}. Relavo fills in the real data for each contact when you generate the document.',
        steps: [
            'Go to Word Templates → "+ New Template".',
            'Write your document using the rich text editor.',
            'Insert merge fields: {{contact.firstName}}, {{contact.email}}, {{company.name}}, {{today}}.',
            'Save with a clear name: "Service Agreement", "Welcome Letter", "Sales Proposal".',
            'Open any Contact or Opportunity → Word Templates tab.',
            'Select your template → Generate → Download as DOCX or PDF.',
        ],
        example: 'You have a standard Service Agreement. It has the placeholder "This agreement is between {{company.name}} and Your Company Ltd." When Ravi from Horizon Technologies signs a deal, you generate the agreement. In 2 seconds you have a filled contract with "Horizon Technologies" in the correct place. No manual editing, no typos.',
        tip: 'Create templates for your top 5 most-used documents first. Proposals, agreements, welcome letters, and certificates are the best starting points.',
    },
    {
        title: 'Knowledge Base',
        overview: 'The Knowledge Base is an internal library of articles and how-to guides for your team — like an internal Wikipedia where you document processes, product info, and company policies.',
        whatItIs: 'Team members can write articles, organise them by category, and search for them anytime. It reduces repetitive questions and speeds up onboarding of new staff.',
        steps: [
            'Go to Knowledge Base → "+ New Article".',
            'Enter a title and select a category.',
            'Write the content using the rich text editor (supports headings, bullets, images, code).',
            'Set visibility: Published (all team) or Draft (editors only).',
            'Save. The article is immediately searchable.',
            'Edit or update articles anytime as processes change.',
        ],
        example: '"How to process a refund" — step by step for support agents. "Product Specs — Model X200" — technical details for sales. "Objection Handling Script" — how to respond when clients say "too expensive". "Leave Policy 2024" — HR document all teams can access.',
        tip: 'If someone asks you the same question twice, write a Knowledge Base article about it. Over time this builds a valuable resource that saves hours every week.',
    },
    {
        title: 'Custom Fields & Tables',
        overview: 'Custom Fields let you add business-specific data fields to Contacts, Companies, or Opportunities without any coding. Custom Tables create entirely new data structures.',
        whatItIs: 'Every business tracks different information. Custom Fields extend Relavo\'s standard fields to match your exact business needs — dropdowns, dates, checkboxes, text, numbers, and more.',
        steps: [
            'Go to Admin → Custom Fields (Admin only).',
            'Click "+ Add Field".',
            'Choose the entity: Contact, Company, or Opportunity.',
            'Select the field type: Text, Number, Dropdown, Date, Checkbox, Currency, URL, etc.',
            'Enter the field name and options (for Dropdowns, enter each option).',
            'Save. The field appears immediately on all records of that type.',
        ],
        example: 'A real estate company adds: Property Interest (Dropdown: Apartment, Villa, Plot), Budget Range (Dropdown: Under 50L, 50L-1Cr, 1Cr+), Site Visit Done (Checkbox). Now they can filter "all contacts interested in Villas, budget 1Cr+, site visit not done yet" — a perfectly targeted sales list.',
        tip: 'Think carefully before deleting a Custom Field. Deleting it permanently removes all data stored in that field across all records. This cannot be undone.',
    },
    {
        title: 'History & Audit Logs',
        overview: 'History shows a global chronological timeline of all team interactions. Audit Logs (Admin only) record every data change — who changed what and when.',
        whatItIs: 'The History page aggregates all activities, calls, emails, and notes from across the entire CRM into one feed — filterable by date, user, or activity type.',
        steps: [
            'Click History in the sidebar to see all team interactions.',
            'Filter by date range, team member, or activity type.',
            'Click any entry to jump to the related contact or opportunity.',
            'For Audit Logs: Go to Admin → Audit Logs.',
            'Search by contact, user, or date to see what was changed.',
            'Each audit entry shows the old value, new value, user, and timestamp.',
        ],
        example: 'A customer\'s email was changed and emails are bouncing. Admin opens Audit Logs, searches for that contact: "Email changed from ravi@horizon.com to ravi@horixon.com by Rohit on Nov 10th at 2:34 PM." Typo identified. Problem solved in 60 seconds.',
        tip: 'Use Audit Logs to investigate data errors, verify compliance with data policies, and track who deleted important records.',
    },
    {
        title: 'Tools (Import, Export, Deduplication)',
        overview: 'The Tools section contains utilities for managing data in bulk — importing from files, exporting to spreadsheets, scanning for duplicates, and managing lookup dropdown values.',
        whatItIs: 'Import lets you bulk upload data from CSV/Excel. Export downloads your current filtered list. Duplicate Scanner finds and merges duplicate contact records.',
        steps: [
            'Go to Tools → Import.',
            'Select the type: Contacts, Companies, or Opportunities.',
            'Download the template file and fill in your data.',
            'Upload your filled file and map columns to Relavo fields.',
            'Review the import preview and click Import.',
            'For Export: apply filters first, then click Export in the toolbar.',
            'For Duplicates: Go to Tools → Duplicate Scanner → select merge strategy → merge.',
        ],
        example: 'You have 2000 contacts in an Excel file from your old system. Go to Tools → Import → Contacts. Download template. Copy your data into the template columns. Upload. Map "Full Name" to First Name + Last Name. Import. All 2000 contacts appear in Relavo in under 2 minutes.',
        tip: 'Run the Duplicate Scanner monthly, especially after bulk imports. Duplicate contacts mean the same person gets the same email twice — which looks unprofessional.',
    },
    {
        title: 'Admin & User Management',
        overview: 'The Admin section is for system administrators — managing user accounts, defining access roles, configuring email settings, and monitoring system-wide activity.',
        whatItIs: 'User Management lets Admins invite team members, assign roles, and deactivate users. Roles define exactly what each user can see and do in the system.',
        steps: [
            'Go to Admin → Users.',
            'Click "+ Invite User" and enter the person\'s name and email.',
            'Assign a Role: Admin, Manager, Sales, or Support.',
            'Click Send Invite. The user gets an email to set their password.',
            'To create custom roles: Go to Settings → Roles → "+ New Role".',
            'For 2FA: Each user enables it from Profile → Security → Enable 2FA.',
        ],
        example: 'Role breakdown: Admin = full access to everything. Manager = view/edit all records and reports, no user management. Sales = manage contacts, opportunities, activities. Support = view contacts, manage tickets only. Finance = view quotes and invoices only.',
        tip: 'Never share your password with anyone — not even IT Admin. If someone needs access, the Admin creates a separate user account for them.',
    },
    {
        title: 'Global Search & Saved Searches',
        overview: 'Global Search instantly finds any record in Relavo. Saved Searches let you store complex filter combinations for one-click reuse.',
        whatItIs: 'Press Ctrl+K (Windows) or Cmd+K (Mac) to open Global Search from anywhere in the system. Results appear instantly across Contacts, Companies, Opportunities, and Tickets.',
        steps: [
            'Press Ctrl+K to open Global Search.',
            'Type a name, email, company, or keyword.',
            'Click any result to jump directly to that record.',
            'For Saved Searches: Apply filters in Contacts or Opportunities.',
            'Click "Save Search" and give it a name.',
            'Access saved searches from Saved Searches in the sidebar.',
        ],
        example: 'Saved searches to create: "My Open Leads" (Status=Lead, Assigned=Me). "Deals Closing This Month" (Close Date = this month, Stage not Won/Lost). "Inactive Customers" (Status=Customer, Last Activity older than 90 days). "High Value Prospects" (Lead Score greater than 70).',
        tip: 'Create your 5 most-used searches as Saved Searches on day one. It saves significant time every single day.',
    },
    {
        title: 'Your Profile & Settings',
        overview: 'Your Profile page is where you manage your personal account — name, photo, password, two-factor authentication, and connected email accounts.',
        whatItIs: 'Each user has their own profile. Settings here only affect your own account — not the whole system (system settings are managed by the Admin).',
        steps: [
            'Click your name or avatar in the top-right corner.',
            'Select "Profile" from the dropdown.',
            'Update your display name, job title, phone, and photo in Personal Info.',
            'Change your password under the Security tab.',
            'Enable 2FA: Security → Enable Two-Factor Authentication → scan QR code with your authenticator app.',
            'Connect Gmail or Outlook under Connected Apps.',
            'Check Login History to see recent access to your account.',
        ],
        example: 'You suspect someone accessed your account. Open Profile → Login History. You see a login from an unfamiliar IP address in a different city. Contact your Admin immediately to reset your credentials and investigate.',
        tip: 'Save your 2FA recovery codes in a safe place when you set up two-factor authentication. You will need them if you lose access to your phone.',
    },
];

// ─── Pure jsPDF Generator (no html2canvas — avoids oklch CSS issue) ───────────

type PdfState = 'idle' | 'loading' | 'done';

const INDIGO   = [67, 56, 202]  as [number,number,number];
const PURPLE   = [88, 28, 135]  as [number,number,number];
const SLATE900 = [15, 23, 42]   as [number,number,number];
const SLATE600 = [71, 85, 105]  as [number,number,number];
const SLATE200 = [226, 232, 240] as [number,number,number];
const WHITE    = [255, 255, 255] as [number,number,number];
const AMBER    = [217, 119, 6]  as [number,number,number];
const GREEN    = [22, 163, 74]  as [number,number,number];

const generatePDF = async (
    setStatus: (s: PdfState) => void,
    setProgress: (p: number) => void
) => {
    setStatus('loading');
    setProgress(5);

    try {
        const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
        const pw  = doc.internal.pageSize.getWidth();   // 210
        const ph  = doc.internal.pageSize.getHeight();  // 297
        const mg  = 18;
        const cw  = pw - mg * 2;

        // ── helpers ──────────────────────────────────────────────────────────
        const setColor = (rgb: [number,number,number]) =>
            doc.setTextColor(rgb[0], rgb[1], rgb[2]);

        const fillBox = (x:number,y:number,w:number,h:number,rgb:[number,number,number], r=0) => {
            doc.setFillColor(rgb[0], rgb[1], rgb[2]);
            r > 0 ? doc.roundedRect(x,y,w,h,r,r,'F') : doc.rect(x,y,w,h,'F');
        };

        const drawLine = (y:number, rgb:[number,number,number]=[226,232,240], lw=0.3) => {
            doc.setDrawColor(rgb[0],rgb[1],rgb[2]);
            doc.setLineWidth(lw);
            doc.line(mg,y,pw-mg,y);
        };

        let curPage = 1;

        const addPageHeader = (sectionNum: number, sectionTitle: string) => {
            // thin indigo top bar
            fillBox(0,0,pw,4,INDIGO);
            // section badge
            fillBox(mg,7,24,7,INDIGO,2);
            doc.setFont('helvetica','bold');
            doc.setFontSize(7.5);
            setColor(WHITE);
            doc.text(`${String(sectionNum).padStart(2,'0')}`,mg+4,12.5);
            // title
            setColor(SLATE900);
            doc.setFontSize(9);
            doc.text(sectionTitle, mg+28, 12.5);
            // page number right
            doc.setFont('helvetica','normal');
            doc.setFontSize(8);
            setColor([148,163,184]);
            doc.text(`Page ${doc.getNumberOfPages()}`, pw-mg, 12.5, {align:'right'});
        };

        const addPageFooter = () => {
            drawLine(ph-10, SLATE200);
            doc.setFont('helvetica','normal');
            doc.setFontSize(7.5);
            setColor([148,163,184]);
            doc.text('Relavo CRM  ·  Complete User Guide', mg, ph-5);
            doc.text(`Generated ${new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}`, pw-mg, ph-5, {align:'right'});
        };

        // ── COVER PAGE ───────────────────────────────────────────────────────
        // hero gradient block
        fillBox(0,0,pw,90,INDIGO);
        fillBox(0,84,pw,8,PURPLE);
        // title
        doc.setFont('helvetica','bold');
        doc.setFontSize(32);
        setColor(WHITE);
        doc.text('Relavo CRM', mg, 38);
        doc.setFontSize(17);
        doc.setFont('helvetica','normal');
        doc.text('Complete User Guide', mg, 53);
        doc.setFontSize(10);
        setColor([196,181,253]);
        doc.text(`Generated on ${new Date().toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}`, mg, 67);
        doc.text(`${pdfContent.length} Modules  ·  Real-world examples  ·  Step-by-step instructions`, mg, 76);

        // badges row
        const badges = ['22 Modules','Step-by-Step','Real Examples','Tips & Warnings'];
        let bx = mg;
        badges.forEach(b => {
            const bw = doc.getTextWidth(b) + 8;
            fillBox(bx, 96, bw, 7, [238,242,255], 2);
            doc.setFont('helvetica','bold'); doc.setFontSize(8); setColor(INDIGO);
            doc.text(b, bx+4, 101.3);
            bx += bw + 4;
        });

        // TABLE OF CONTENTS
        doc.setFont('helvetica','bold'); doc.setFontSize(14); setColor(SLATE900);
        doc.text('Table of Contents', mg, 118);
        drawLine(122,[199,210,254],0.5);

        doc.setFont('helvetica','normal'); doc.setFontSize(9.5);
        const cols = 2, colW = cw / cols;
        pdfContent.forEach((s,i) => {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const x   = mg + col * colW;
            const y   = 130 + row * 9;
            // dot
            doc.setFillColor(INDIGO[0],INDIGO[1],INDIGO[2]);
            doc.circle(x+1.5, y-1.5, 1, 'F');
            setColor(SLATE900);
            doc.text(`${String(i+1).padStart(2,'0')}  ${s.title}`, x+5, y);
            // dotted leader to page
            setColor([148,163,184]);
            doc.setFontSize(8);
        });

        // cover page footer
        fillBox(0,ph-16,pw,16,[30,27,75]);
        doc.setFont('helvetica','bold'); doc.setFontSize(9); setColor([196,181,253]);
        doc.text('Relavo CRM  ·  User Guide  ·  Confidential', pw/2, ph-7, {align:'center'});

        setProgress(15);

        // ── SECTION PAGES ────────────────────────────────────────────────────
        const usableTop    = 20;   // after header
        const usableBottom = ph - 15; // before footer
        const lineH        = 5.5;

        pdfContent.forEach((sec, idx) => {
            setProgress(15 + Math.round(((idx+1)/pdfContent.length)*80));

            doc.addPage();
            addPageHeader(idx+1, sec.title);

            // Section title block
            fillBox(mg, usableTop, cw, 14, [238,242,255], 3);
            fillBox(mg, usableTop, 4, 14, INDIGO, 0);
            doc.setFont('helvetica','bold'); doc.setFontSize(15); setColor(INDIGO);
            doc.text(sec.title, mg+10, usableTop+9.5);
            doc.setFont('helvetica','bold'); doc.setFontSize(8); setColor([148,163,184]);
            doc.text(`MODULE ${String(idx+1).padStart(2,'0')}`, pw-mg-2, usableTop+9.5, {align:'right'});

            let y = usableTop + 20;

            const checkPage = (needed: number) => {
                if (y + needed > usableBottom) {
                    addPageFooter();
                    doc.addPage();
                    curPage++;
                    addPageHeader(idx+1, sec.title);
                    y = usableTop;
                }
            };

            const printLabel = (label: string, color: [number,number,number]) => {
                checkPage(8);
                doc.setFont('helvetica','bold');
                doc.setFontSize(8.5);
                setColor(color);
                doc.text(label, mg, y);
                y += 5;
                drawLine(y-1, [229,231,235], 0.2);
            };

            const printBodyText = (text: string, indent=0, size=9.5) => {
                const lines = doc.splitTextToSize(text, cw - indent) as string[];
                lines.forEach(line => {
                    checkPage(lineH);
                    doc.setFont('helvetica','normal');
                    doc.setFontSize(size);
                    setColor(SLATE600);
                    doc.text(line, mg + indent, y);
                    y += lineH;
                });
                y += 1;
            };

            // OVERVIEW
            printLabel('OVERVIEW', INDIGO);
            printBodyText(sec.overview);
            y += 2;

            // WHAT IT IS
            printLabel('WHAT IT IS', [71,85,105]);
            printBodyText(sec.whatItIs);
            y += 2;

            // HOW TO USE
            printLabel('HOW TO USE — STEP BY STEP', INDIGO);
            sec.steps.forEach((step, si) => {
                checkPage(lineH + 3);
                // Step number circle
                doc.setFillColor(INDIGO[0],INDIGO[1],INDIGO[2]);
                doc.circle(mg+3, y-1.5, 3, 'F');
                doc.setFont('helvetica','bold'); doc.setFontSize(8); setColor(WHITE);
                doc.text(String(si+1), mg+3, y-0.5, {align:'center'});
                // step text
                const stepLines = doc.splitTextToSize(step, cw-12) as string[];
                doc.setFont('helvetica','normal'); doc.setFontSize(9.5); setColor(SLATE900);
                doc.text(stepLines[0], mg+9, y);
                y += lineH;
                if (stepLines.length > 1) {
                    stepLines.slice(1).forEach(l => {
                        checkPage(lineH);
                        doc.setFont('helvetica','normal'); doc.setFontSize(9.5); setColor(SLATE600);
                        doc.text(l, mg+9, y);
                        y += lineH;
                    });
                }
                y += 1;
            });
            y += 2;

            // REAL EXAMPLE (blue box)
            const exLines = doc.splitTextToSize(sec.example, cw-10) as string[];
            const exH = exLines.length * lineH + 16;
            checkPage(exH);
            fillBox(mg, y, cw, exH, [239,246,255], 3);
            fillBox(mg, y, 4, exH, [59,130,246], 0);
            doc.setFont('helvetica','bold'); doc.setFontSize(8); setColor([29,78,216]);
            doc.text('📌  REAL EXAMPLE', mg+7, y+7);
            doc.setFont('helvetica','normal'); doc.setFontSize(9); setColor([30,64,175]);
            let ey = y+13;
            exLines.forEach(line => { doc.text(line, mg+7, ey); ey += lineH; });
            y += exH + 4;

            // TIP (amber box)
            const tipLines = doc.splitTextToSize(sec.tip, cw-10) as string[];
            const tipH = tipLines.length * lineH + 14;
            checkPage(tipH);
            fillBox(mg, y, cw, tipH, [255,251,235], 3);
            fillBox(mg, y, 4, tipH, AMBER, 0);
            doc.setFont('helvetica','bold'); doc.setFontSize(8); setColor(AMBER);
            doc.text('💡  TIP', mg+7, y+7);
            doc.setFont('helvetica','normal'); doc.setFontSize(9); setColor([120,53,15]);
            let ty = y+13;
            tipLines.forEach(line => { doc.text(line, mg+7, ty); ty += lineH; });
            y += tipH + 4;

            addPageFooter();
        });

        // ── BACK COVER ───────────────────────────────────────────────────────
        setProgress(98);
        doc.addPage();
        fillBox(0,0,pw,ph,[30,27,75]);
        fillBox(0,ph/2-40,pw,80,INDIGO);
        doc.setFont('helvetica','bold'); doc.setFontSize(24); setColor(WHITE);
        doc.text('Thank you for using', pw/2, ph/2-15, {align:'center'});
        doc.setFontSize(32); setColor([196,181,253]);
        doc.text('Relavo CRM', pw/2, ph/2+5, {align:'center'});
        doc.setFont('helvetica','normal'); doc.setFontSize(11); setColor([167,139,250]);
        doc.text('For support, open a ticket inside the application', pw/2, ph/2+20, {align:'center'});
        doc.setFontSize(9); setColor([99,102,241]);
        doc.text(`Version 2.0  ·  ${new Date().getFullYear()}  ·  Confidential`, pw/2, ph-20, {align:'center'});

        setProgress(100);
        doc.save('Relavo-CRM-User-Guide.pdf');
        setStatus('done');

        setTimeout(() => {
            setStatus('idle');
            setProgress(0);
        }, 3500);

    } catch (err) {
        console.error('PDF generation failed:', err);
        setStatus('idle');
        setProgress(0);
    }
};

// ─── Component ────────────────────────────────────────────────────────────────

const UserGuidePage = () => {
    const [activeSection, setActiveSection] = useState(userGuideSections[0].id);
    const [searchQuery, setSearchQuery]     = useState('');
    const [pdfStatus,   setPdfStatus]       = useState<PdfState>('idle');
    const [pdfProgress, setPdfProgress]     = useState(0);
    const observerRef = useRef<IntersectionObserver | null>(null);

    useEffect(() => {
        observerRef.current = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => { if (e.isIntersecting) setActiveSection(e.target.id); });
            },
            { rootMargin: '-10% 0px -80% 0px', threshold: 0 }
        );
        userGuideSections.forEach((s) => {
            const el = document.getElementById(s.id);
            if (el) observerRef.current?.observe(el);
        });
        return () => observerRef.current?.disconnect();
    }, []);

    const scrollToSection = (id: string) => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActiveSection(id);
    };

    const handleDownload = () => {
        if (pdfStatus !== 'idle') return;
        generatePDF(setPdfStatus, setPdfProgress);
    };

    const DownloadBtn = ({ variant = 'primary' }: { variant?: 'primary'|'ghost'|'banner' }) => {
        const base = 'inline-flex items-center justify-center gap-2 rounded-xl font-bold transition-all text-sm';
        const variants: Record<string, string> = {
            primary: 'w-full px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white shadow-sm',
            ghost:   'px-5 py-2.5 bg-indigo-700 border border-indigo-500 text-white hover:bg-indigo-600',
            banner:  'px-5 py-2.5 bg-white text-indigo-800 hover:bg-indigo-50 active:scale-95 shadow-lg',
        };
        const doneClass   = 'bg-green-600 text-white cursor-default';
        const loadingClass = variant === 'banner' ? 'bg-white/30 text-white cursor-wait' : 'bg-indigo-500 text-white cursor-wait';

        return (
            <button
                onClick={handleDownload}
                disabled={pdfStatus !== 'idle'}
                className={`${base} ${pdfStatus === 'done' ? doneClass : pdfStatus === 'loading' ? loadingClass : variants[variant]}`}
            >
                {pdfStatus === 'idle'    && <><Download className="h-4 w-4" />{variant === 'primary' ? 'Download PDF Guide' : 'Download Full PDF'}</>}
                {pdfStatus === 'loading' && <><Loader2  className="h-4 w-4 animate-spin" />Generating… {pdfProgress}%</>}
                {pdfStatus === 'done'    && <><CheckCircle className="h-4 w-4" />Downloaded!</>}
            </button>
        );
    };

    const filteredSections = userGuideSections.filter(s =>
        s.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="flex flex-col md:flex-row h-screen bg-slate-50 overflow-hidden">

            {/* ── Sidebar ── */}
            <div className="w-72 bg-white border-r border-slate-200 flex flex-col h-full flex-shrink-0 shadow-sm">
                <div className="p-5 border-b border-slate-100 flex-shrink-0">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="bg-indigo-600 p-2 rounded-xl"><BookOpen className="text-white" size={20} /></div>
                        <div>
                            <h1 className="text-lg font-black text-slate-900">User Guide</h1>
                            <p className="text-xs text-slate-500">Full Module Documentation</p>
                        </div>
                    </div>
                    <div className="relative mb-3">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
                        <input type="text" placeholder="Search modules..." value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
                        />
                    </div>
                    <DownloadBtn variant="primary" />
                    {pdfStatus === 'loading' && (
                        <div className="mt-2 h-1.5 bg-indigo-100 rounded-full overflow-hidden">
                            <div className="h-full bg-indigo-500 rounded-full transition-all duration-300" style={{ width: `${pdfProgress}%` }} />
                        </div>
                    )}
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-0.5">
                    {filteredSections.map((section, idx) => {
                        const Icon = section.icon;
                        const isActive = activeSection === section.id;
                        return (
                            <button key={section.id} onClick={() => scrollToSection(section.id)}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left ${isActive ? 'bg-indigo-50 text-indigo-700 shadow-sm' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}>
                                <span className={`text-xs w-5 text-center flex-shrink-0 font-mono ${isActive ? 'text-indigo-400' : 'text-slate-300'}`}>
                                    {String(idx+1).padStart(2,'0')}
                                </span>
                                <Icon className={`h-4 w-4 flex-shrink-0 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                                <span className="truncate flex-1">{section.title}</span>
                                {isActive && <ChevronRight className="h-3.5 w-3.5 text-indigo-400 flex-shrink-0" />}
                            </button>
                        );
                    })}
                </div>

                <div className="p-4 border-t border-slate-100 flex-shrink-0">
                    <p className="text-xs text-slate-400 text-center">{userGuideSections.length} Modules · Relavo CRM v2.0</p>
                </div>
            </div>

            {/* ── Main Content ── */}
            <div className="flex-1 overflow-y-auto scroll-smooth">
                <div className="max-w-4xl mx-auto px-6 py-10 pb-32 space-y-16">

                    {/* Hero */}
                    <div className="bg-gradient-to-br from-indigo-700 via-indigo-600 to-purple-700 text-white rounded-2xl p-8 shadow-xl">
                        <h1 className="text-3xl font-black mb-2">Relavo CRM — Complete User Guide</h1>
                        <p className="text-indigo-200 mb-5">Every module explained in plain language — with real-world examples, step-by-step instructions, and tips.</p>
                        <div className="flex flex-wrap gap-3 mb-6">
                            <span className="bg-white/20 text-white text-xs font-bold px-3 py-1.5 rounded-full">📘 {userGuideSections.length} Modules</span>
                            <span className="bg-white/20 text-white text-xs font-bold px-3 py-1.5 rounded-full">💡 Real Examples</span>
                            <span className="bg-white/20 text-white text-xs font-bold px-3 py-1.5 rounded-full">🎯 Step-by-Step</span>
                        </div>
                        <DownloadBtn variant="banner" />
                    </div>

                    {/* Module sections */}
                    {filteredSections.map((section, idx) => {
                        const Icon = section.icon;
                        return (
                            <section key={section.id} id={section.id} data-pdf-section={section.id}
                                className="scroll-mt-6 border border-slate-200 rounded-2xl bg-white shadow-sm overflow-hidden">
                                <div className="flex items-center gap-4 px-8 py-5 bg-slate-50 border-b border-slate-200">
                                    <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-indigo-600 text-white flex-shrink-0">
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Module {String(idx+1).padStart(2,'0')}</span>
                                        <h2 className="text-xl font-black text-slate-900">{section.title}</h2>
                                    </div>
                                </div>
                                <div className="px-8 py-8">{section.content}</div>
                            </section>
                        );
                    })}

                    {/* Footer */}
                    <div className="bg-indigo-900 text-white rounded-2xl p-8 shadow-xl text-center">
                        <h3 className="text-2xl font-black mb-2">Still have questions?</h3>
                        <p className="text-indigo-300 mb-6 max-w-md mx-auto">Check the Knowledge Base or raise a support ticket.</p>
                        <div className="flex flex-col sm:flex-row gap-3 justify-center">
                            <a href="/knowledge-base" className="bg-white text-indigo-900 px-6 py-2.5 rounded-lg font-bold hover:bg-indigo-50 transition-colors shadow-lg">
                                📚 Open Knowledge Base
                            </a>
                            <DownloadBtn variant="ghost" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UserGuidePage;
