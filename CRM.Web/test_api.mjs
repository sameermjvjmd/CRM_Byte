import axios from 'axios';

async function testApi() {
    try {
        console.log('Logging in...');
        const loginRes = await axios.post('http://localhost:5200/api/auth/login', {
            email: 'admin@crm.com',
            password: 'Admin@123'
        });

        const token = loginRes.data.accessToken;
        console.log('Got token:', !!token);
        console.log('User Roles:', loginRes.data.user.roles);

        console.log('Testing Email...');
        const plRes = await axios.post('http://localhost:5200/api/EmailSettings/test', {
            smtpHost: "smtp.example.com",
            smtpPort: 587,
            smtpUsername: "test@example.com",
            smtpPassword: "password123",
            enableSsl: true,
            fromEmail: "test@example.com",
            fromName: "Test",
            providerType: "Custom"
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log('Email Status:', plRes.status);
        console.log('Email Data:', JSON.stringify(plRes.data, null, 2));
    } catch (err) {
        if (err.response) {
            console.error('Error Status:', err.response.status);
            console.error('Error Data:', err.response.data);
        } else {
            console.error('Error:', err.message);
        }
    }
}

testApi();
