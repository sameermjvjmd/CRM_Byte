# 🔍 DIAGNOSING 500 ERROR

Good news: The API is reachable! But it's crashing with a 500 error.

## ✅ Step 1: Deploy Updated web.config with Error Details

1. **Copy the updated `web.config`:**
   ```
   Source: d:\Project(s)\CRM_ACT\Publish\Api\web.config
   Destination: [Your IIS API Folder]\web.config
   ```

2. **Restart IIS:**
   ```powershell
   iisreset
   ```

3. **Visit the API again:**
   - Go to: `https://api.relavocrm.com`
   - You should now see a **detailed error page** instead of generic 500

## 📋 Step 2: Check Stdout Logs

The logs are now enabled. On your production server, check:

**Location:** `[Your IIS API Folder]\logs\stdout_*.log`

The latest log file will show exactly what's crashing.

## 🔍 Step 3: Common Causes of 500 Error

### Most Likely: Database Connection
The app can't connect to `CRM\SQL2025`. Check:
1. SQL Server service is running
2. SQL Server is accepting remote connections
3. User `sa` has the correct password
4. Firewall isn't blocking SQL port

### Test SQL Connection on Server:
```powershell
sqlcmd -S CRM\SQL2025 -U sa -P sa@123 -Q "SELECT @@VERSION"
```

If this fails, the database connection is the problem.

## 🚨 Quick Fix: Temporary Simple appsettings.json

If you need to get the API running FAST, create this minimal config:

**On production server, edit:** `[IIS API Folder]\appsettings.json`

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=CRM\\SQL2025;Database=CRM_ACT_DB;User Id=sa;Password=sa@123;TrustServerCertificate=True;MultipleActiveResultSets=true",
    "MasterConnection": "Server=CRM\\SQL2025;Database=NexusCRM_Master;User Id=sa;Password=sa@123;TrustServerCertificate=True;MultipleActiveResultSets=true"
  },
  "JwtSettings": {
    "SecretKey": "YourSuperSecretKeyThatIsAtLeast32CharactersLong!@#$",
    "Issuer": "NexusCRM",
    "Audience": "NexusCRM-Users",
    "AccessTokenExpirationMinutes": 60,
    "RefreshTokenExpirationDays": 7
  },
  "Logging": {
    "LogLevel": {
      "Default": "Information"
    }
  }
}
```

---

## 📞 What to Share for Help:

After deploying the updated `web.config`:

1. **Screenshot of the detailed error page** (visit https://api.relavocrm.com)
2. **Contents of the latest stdout log** (from `logs\stdout_*.log`)
3. **Result of SQL connection test** (the sqlcmd command above)

With this information, I can pinpoint the exact issue!
