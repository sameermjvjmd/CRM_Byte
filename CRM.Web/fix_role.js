const sql = require('mssql/msnodesqlv8');
const config = {
    server: 'localhost',
    database: 'NexusCRM',
    options: {
        trustedConnection: true
    }
};

async function assignRole() {
    try {
        let pool = await sql.connect(config);
        
        // Disable 2FA
        await pool.request().query("UPDATE [dbo].[TenantUsers] SET TwoFactorEnabled = 0 WHERE Email = 'admin@crm.com'");
        console.log('2FA Disabled for admin@crm.com');

        // Assign Admin Role
        const userRes = await pool.request().query("SELECT Id FROM [dbo].[TenantUsers] WHERE Email = 'admin@crm.com'");
        if (userRes.recordset.length > 0) {
            const userId = userRes.recordset[0].Id;
            const roleRes = await pool.request().query("SELECT Id FROM [dbo].[Roles] WHERE Name = 'Admin'");
            if (roleRes.recordset.length > 0) {
                const roleId = roleRes.recordset[0].Id;
                
                const existingRes = await pool.request().query(SELECT * FROM [dbo].[UserRoles] WHERE UserId =  AND RoleId = );
                if (existingRes.recordset.length === 0) {
                    await pool.request().query(INSERT INTO [dbo].[UserRoles] (UserId, RoleId, AssignedAt) VALUES (, , GETUTCDATE()));
                    console.log('Assigned Admin role to admin@crm.com');
                } else {
                    console.log('Admin role already assigned');
                }
            }
        }
    } catch (err) {
        console.error('Error:', err);
    }
}

assignRole();
