# 🚨 URGENT FIX - CORS Issue Resolution

## What Changed:
I've added CORS headers **directly at the IIS level** in `web.config`. This bypasses the application entirely and ensures CORS headers are sent no matter what.

## ✅ Deploy This IMMEDIATELY:

### 1. Stop IIS Application Pool
```powershell
Stop-WebAppPool -Name "YourAppPoolName"
```

### 2. Copy Files to Production
**Source:** `d:\Project(s)\CRM_ACT\Publish\Api\*`
**Destination:** Your IIS API folder (e.g., `C:\inetpub\wwwroot\api.relavocrm.com`)

**IMPORTANT:** Make sure `web.config` is copied!

### 3. Verify web.config
Open the `web.config` in your IIS API folder and verify it contains:
```xml
<httpProtocol>
  <customHeaders>
    <add name="Access-Control-Allow-Origin" value="*" />
    <add name="Access-Control-Allow-Methods" value="GET, POST, PUT, DELETE, OPTIONS" />
    ...
  </customHeaders>
</httpProtocol>
```

### 4. Start IIS Application Pool
```powershell
Start-WebAppPool -Name "YourAppPoolName"
```

### 5. Test IMMEDIATELY
**Before testing login**, test the CORS preflight:

Open browser console and run:
```javascript
fetch('https://api.relavocrm.com/api/diagnostics/check', {
  method: 'OPTIONS',
  headers: {
    'Origin': 'https://crm.relavocrm.com'
  }
}).then(r => console.log('CORS OK:', r.status))
```

**Expected:** Status 200

### 6. Then Test Login
- Visit: `https://crm.relavocrm.com`
- Login: `admin@crm.com` / `Admin@123`

---

## If This STILL Doesn't Work:

### Check IIS Error Logs:
1. Open IIS Manager
2. Select your API site
3. Double-click "Logging"
4. Check the log file path
5. Look for errors in the latest log file

### Enable Failed Request Tracing:
1. IIS Manager → Your Site → Failed Request Tracing
2. Add rule for status code 500, 401, 403
3. Reproduce the error
4. Check `C:\inetpub\logs\FailedReqLogFiles`

---

## Why This Should Work:

1. **IIS handles OPTIONS** - The rewrite rule catches OPTIONS requests and returns 200 immediately
2. **IIS adds CORS headers** - Headers are added to ALL responses, including OPTIONS
3. **No app code needed** - This works even if the .NET app crashes

---

**This is the nuclear option. If this doesn't work, there's something fundamentally wrong with the IIS configuration or the API isn't running at all.**
