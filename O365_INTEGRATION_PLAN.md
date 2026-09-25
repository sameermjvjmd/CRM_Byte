# Office 365 Integration Plan

## 1. Objective
Integrate CRM with Microsoft Office 365 to enable:
- **Authentication**: Sign in with Microsoft.
- **Email Sync**: 
    - Send emails from CRM using O365 (via Graph API, which effectively acts as a superior SMTP).
    - **Sent Items**: Emails sent from CRM MUST appear in Outlook's Sent Items folder.
    - **Templates**: Support sending emails using CRM Email Templates and Word Doc Templates (Mail Merge).
- **Contacts Sync**: 
    - 2-Way Sync: CRM <-> Office 365.
    - Creating a contact in CRM pushes it to Outlook/O365.
- **Calendar Sync**: Sync meetings and events (Future Phase).

## 2. Technical Approach: Microsoft Graph API
We will use **Microsoft Graph API v5** instead of legacy SMTP/IMAP.
- **Why?** 
    - SMTP sending does not always guarantee the email appears in "Sent Items" across all devices. Graph API `user/{id}/sendMail` does.
    - SMTP cannot sync Contacts. Graph API can.
    - OAuth2 Security (No storing passwords).

## 3. Database Schema
We need two levels of configuration: **Tenant Level** (Admin Config) and **User Level** (User Tokens & Preferences).

### 3.1. Tenant Configuration (Admin Settings)
Allows the Admin to define their own Azure AD App credentials.
```csharp
public class TenantIntegrationSettings
{
    public int Id { get; set; }
    public string Service { get; set; } = "Office365"; 
    public string ClientId { get; set; } // Admin enters this
    public string ClientSecret { get; set; } // Admin enters this (Encrypted)
    public string TenantId { get; set; } // "common" or specific GUID
    public bool EnableContactSync { get; set; } = true;
    public bool EnableEmailSync { get; set; } = true;
    public bool EnableCalendarSync { get; set; } = true;
}
```

### 3.2. User Integration (Per-User Tokens)
Stores the OAuth tokens for each individual user.
```csharp
public class UserIntegration
{
    public int Id { get; set; }
    public int UserId { get; set; } 
    public string Provider { get; set; } = "Office365";
    public string ExternalUserId { get; set; } 
    public string Email { get; set; } 
    public string AccessToken { get; set; } 
    public string RefreshToken { get; set; } 
    public DateTime TokenExpiresAt { get; set; }
    
    // User Configurable Preferences
    public bool SyncContacts { get; set; } = true;
    public bool SyncCalendar { get; set; } = true;
    public bool SyncEmails { get; set; } = true;
    public string? ContactFolderId { get; set; } // Specific folder to sync?
}
```

## 4. Implementation Steps

### Phase 1: Configuration UI (The "Everything Configurable" Part)
1.  **Admin > Integrations Page**:
    - Fields: *Client ID*, *Client Secret*, *Redirect URI (ReadOnly)*.
    - Toggles: *Allow Contact Sync*, *Allow Email Sync*.
    - Button: "Save Settings".
2.  **User > Profile > Connected Apps**:
    - "Connect to Office 365" button (uses Admin's ClientID).
    - Toggles: *Sync My Contacts*, *Sync My Calendar*.

### Phase 2: Infrastructure (Backend)
1.  Create `TenantIntegrationSettings` and `UserIntegrations` tables.
2.  Update Auth Controller to read ClientID from DB instead of `appsettings.json`.

### Phase 2: Email Sending (The "SMTP" Requirement)
1.  Create `IO365Service`.
2.  Implement `SendEmailAsync(userId, to, subject, body, attachments)`.
    - This will use the user's stored Access Token.
    - If token expired, use Refresh Token to get a new one.
    - Call Graph API `me/sendMail`.
3.  Update `EmailService` to check: `if (userHasO365) UseGraph() else UseSmtp()`.

### Phase 3: Contact & Calendar Sync
1.  **Contact Sync (Bi-Directional)**
    - **Import**: Pull contacts from O365 -> CRM on initial connect.
    - **Push**: When a Contact is created/updated in CRM, push changes to O365 immediately via Graph API.
    - **Poll**: Periodic job (every 15m) to check O365 for updates to sync back to CRM.
2.  **Calendar Sync**:
    - Sync CRM "Activities" (Meetings) to Outlook Calendar.

### Phase 4: Document & Template Integration
1.  **Email Templates**: 
    - Enable selecting CRM HTML templates when composing O365 emails.
2.  **Word Document Templates (Mail Merge)**:
    - **Feature**: "Generate & Send" button on Contact/Deal.
    - **Process**:
        1. Select a Word Template (e.g., "NDA.docx" or "Proposal.docx").
        2. CRM fills placeholders ({{ContactName}}, {{Amount}}) using Syncfusion DocIO.
        3. Generated file is saved to CRM Documents.
        4. Compose Email pop-up opens with the document automatically attached.
        5. User clicks "Send" -> Sent via Office 365 Graph API.
    - **Result**: Email appears in Outlook Sent Items with the attachment.

## 5. Configuration (Azure AD)
User/Admin needs to register an App in Azure Portal:
- **Redirect URI**: `https://api.relavocrm.com/api/auth/o365/callback`
- **Supported Account Types**: "Accounts in any organizational directory (Any Azure AD directory - Multitenant)"
- **Scopes**: 
    - `User.Read`
    - `Mail.Send`, `Mail.ReadWrite`
    - `Contacts.ReadWrite`
    - `Calendars.ReadWrite`
    - `offline_access`

## 6. Immediate Next Steps
1.  Install Packages.
2.  Create DB Table.
3.  Setup Auth Controller.
