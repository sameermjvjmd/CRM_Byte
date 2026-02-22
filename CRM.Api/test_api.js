const axios = require('axios');
const http = require('http');

async function testApi() {
  try {
    const loginRes = await axios.post('http://localhost:5200/api/auth/login', {
      email: 'admin@crm.com',
      password: 'Admin@123'
    });
    
    const token = loginRes.data.accessToken;
    console.log('Got token');
    
    const plRes = await axios.get('http://localhost:5200/api/accounting/profit-loss', {
      headers: { Authorization: \Bearer \\ }
    });
    
    console.log('P&L Response:', plRes.status, plRes.data);
  } catch (err) {
    console.error('Error:', err.response ? err.response.data : err.message);
  }
}

testApi();
