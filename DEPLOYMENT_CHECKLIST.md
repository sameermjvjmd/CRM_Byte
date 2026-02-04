# 🚀 CRM Deployment Checklist - External Access Fix

## ✅ Pre-Deployment (On Production Server)

### 1. Run SQL Script to Create Admin User
**Location:** `d:\Project(s)\CRM_ACT\setup_admin_simple.sql`

**Steps:**
1. Open SQL Server Management Studio (SSMS)
2. Connect to: `CRM\SQL2025`
3. Open the script file: `setup_admin_simple.sql`
4. Execute the script (F5)
5. Verify output shows: "Admin user created successfully!"

**Created User:**
- Email: `admin@crm.com`
- Password: `Admin@123`
- No 2FA required

---

### 2. Verify IIS Prerequisites
- ✅ .NET 10 Hosting Bundle installed
- ✅ URL Rewrite Module installed (https://www.iis.net/downloads/microsoft/url-rewrite)
- ✅ Application Pool set to "No Managed Code"

---

## 📦 Deployment Steps

### 3. Deploy API
**Source:** `d:\Project(s)\CRM_ACT\Publish\Api\`
**Destination:** Your IIS API physical path (e.g., `C:\inetpub\wwwroot\api.relavocrm.com`)

**Files to copy:**
- All files from `Publish\Api\*`
- **Important:** Ensure `web.config` is included (contains header forwarding rules)

**Verify `appsettings.json` on production:**
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=CRM\\SQL2025;Database=CRM_ACT_DB;User Id=sa;Password=sa@123;TrustServerCertificate=True;MultipleActiveResultSets=true",
    "MasterConnection": "Server=CRM\\SQL2025;Database=NexusCRM_Master;User Id=sa;Password=sa@123;TrustServerCertificate=True;MultipleActiveResultSets=true"
  }
}
```

---

### 4. Deploy Web
**Source:** `d:\Project(s)\CRM_ACT\Publish\Web\`
**Destination:** Your IIS Web physical path (e.g., `C:\inetpub\wwwroot\crm.relavocrm.com`)

**Files to copy:**
- All files from `Publish\Web\*`

---

### 5. Restart IIS
```powershell
# Restart Application Pool
Restart-WebAppPool -Name "YourAppPoolName"

# Or restart IIS entirely
iisreset
```

---

## 🧪 Testing & Verification

### 6. Test Database Connectivity (FIRST!)
**URL:** `https://api.relavocrm.com/api/diagnostics/check`

**Expected Response:**
```json
{
  "status": "SUCCESS",
  "host": "api.relavocrm.com",
  "database": "CRM_ACT_DB",
  "canConnect": true,
  "userCount": 1,
  "message": "Diagnostics successful - Database is accessible"
}
```

**If you see an error:**
- Check the `error` field for details
- Verify SQL Server is running
- Verify connection string in `appsettings.json`
- Check IIS Application Pool identity has SQL permissions

---

### 7. Test Login from Outside
**URL:** `https://crm.relavocrm.com`

**Credentials:**
- Email: `admin@crm.com`
- Password: `Admin@123`

**Expected:** Successful login and redirect to dashboard

---

## 🔧 Troubleshooting

### If login still fails with 401:

1. **Check stdout logs:**
   - Location: `[IIS API Path]\logs\stdout_*.log`
   - Look for: `"Using default database for reserved/empty subdomain: 'api'"`
   - Look for: `"[AUTH] User 'admin@crm.com' not found in database: CRM_ACT_DB"`

2. **Verify URL Rewrite Module:**
   - Open IIS Manager
   - Select your API site
   - Look for "URL Rewrite" icon
   - If missing, install from: https://www.iis.net/downloads/microsoft/url-rewrite

3. **Check web.config:**
   - Verify `<rewrite>` section exists
   - Verify `ASPNETCORE_FORWARDEDHEADERS_ENABLED` is set to `true`

4. **Test from server locally:**
   - If it works locally but not externally, it's a header forwarding issue
   - Double-check `web.config` is deployed correctly

---

## 📝 Key Changes Made

### Backend (API):
1. ✅ Added `UseForwardedHeaders()` middleware in `Program.cs`
2. ✅ Updated `web.config` with header forwarding rules
3. ✅ Added enhanced logging to `TenantMiddleware` and `AuthService`
4. ✅ Created `/api/diagnostics/check` endpoint for connectivity testing
5. ✅ Enabled stdout logging for debugging

### Frontend (Web):
1. ✅ Confirmed `crm` is in reserved subdomains list (won't send X-Tenant header)

### Database:
1. ✅ SQL script to create admin user in `CRM_ACT_DB`

---

## 🎯 Expected Behavior

### Subdomain Routing:
- `api.relavocrm.com` → Uses `CRM_ACT_DB` (default database)
- `crm.relavocrm.com` → Uses `CRM_ACT_DB` (default database)
- `demo.relavocrm.com` → Uses `NexusCRM_Demo` (tenant database)
- `[any-other].relavocrm.com` → Looks up tenant in `NexusCRM_Master`

### Authentication Flow:
1. User accesses `https://crm.relavocrm.com`
2. Frontend sends login request to `https://api.relavocrm.com/api/auth/login`
3. Middleware sees `api` subdomain → uses default database
4. AuthService queries `CRM_ACT_DB` for user
5. Returns JWT token on success

---

## 📞 Support

If issues persist after following all steps:
1. Share the output from `/api/diagnostics/check`
2. Share relevant lines from stdout logs
3. Confirm URL Rewrite Module is installed
4. Verify SQL script was executed successfully

---

**Deployment Date:** 2026-02-04
**Version:** Latest with external access fixes
