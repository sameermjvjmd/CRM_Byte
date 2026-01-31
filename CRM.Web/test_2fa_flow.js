import axios from 'axios';
import * as OTPAuth from 'otpauth';

const BASE_URL = 'http://localhost:5000/api';
const RANDOM_ID = Math.floor(Math.random() * 10000);
const EMAIL = `test_2fa_${RANDOM_ID}@test.com`;
const PASSWORD = 'Test@123456';
const FULL_NAME = `Test User ${RANDOM_ID}`;

async function runTest() {
    try {
        console.log(`0. Registering new user: ${EMAIL}...`);
        try {
            await axios.post(`${BASE_URL}/auth/register`, {
                email: EMAIL,
                password: PASSWORD,
                fullName: FULL_NAME,
                firstName: 'Test',
                lastName: 'User',
                jobTitle: 'Tester',
                phone: '1234567890'
            });
            console.log('   Registration successful.');
        } catch (e) {
            console.log('   Registration failed (maybe exists?):', e.response?.data?.message || e.message);
            // Proceed anyway, maybe we can login
        }

        console.log('1. Logging in...');
        const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
            email: EMAIL,
            password: PASSWORD
        });

        let token;
        if (loginRes.data.success && loginRes.data.accessToken) {
            token = loginRes.data.accessToken;
            console.log('   Login successful. Token:', token.substring(0, 10) + '...');
        } else if (loginRes.data.message === "2FA Required") {
            console.error('   Aborting: User already has 2FA enabled, cannot verify Setup flow setup with this user.');
            return;
        } else {
            console.error('   Login failed:', loginRes.data);
            return;
        }

        console.log('2. Setting up 2FA...');
        const setupRes = await axios.post(`${BASE_URL}/auth/2fa/setup`, {}, {
            headers: { Authorization: `Bearer ${token}` }
        });
        const secret = setupRes.data.secret;
        console.log('   Setup initiated. Secret:', secret);

        console.log('3. Generating TOTP code...');
        const totp = new OTPAuth.TOTP({
            issuer: 'Nexus CRM',
            label: 'User',
            algorithm: 'SHA1',
            digits: 6,
            period: 30,
            secret: OTPAuth.Secret.fromBase32(secret)
        });
        const code = totp.generate();
        console.log('   Code generated:', code);

        console.log('4. Enabling 2FA...');
        const enableRes = await axios.post(`${BASE_URL}/auth/2fa/enable`, {
            secret: secret,
            code: code
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('   2FA Enabled:', enableRes.data.success);
        console.log('   Recovery Codes:', enableRes.data.recoveryCodes ? enableRes.data.recoveryCodes.length : 0);

        console.log('5. logging out (simulated)...');

        console.log('6. Logging in again (expecting 2FA challenge)...');

        // We expect "2FA Required" now
        const login2Res = await axios.post(`${BASE_URL}/auth/login`, {
            email: EMAIL,
            password: PASSWORD
        });

        // Check for 2FA Required message explicitly
        // If the controller returns 200 OK with "message": "2FA Required", we handle it here.
        if (login2Res.data.message === '2FA Required') { // success might be false or true depending on API design, usually success=false for 2FA challenge?
            // Actually checking AuthService: success=false
            console.log('   Success: Received 2FA Challenge (Response: 200 OK, Message: 2FA Required).');
            const tempToken = login2Res.data.twoFactorToken;
            console.log('   Temp Token:', tempToken);

            console.log('7. Validating 2FA...');
            const code2 = totp.generate();
            const validateRes = await axios.post(`${BASE_URL}/auth/2fa/validate`, {
                email: EMAIL,
                code: code2,
                tempToken: tempToken
            });

            if (validateRes.data.success) {
                console.log('   FINAL SUCCESS: 2FA Login Verified!');
                console.log('   New Context Token:', validateRes.data.accessToken.substring(0, 10));
            } else {
                console.error('   FAILED: Validation failed.', validateRes.data);
            }

        } else if (login2Res.data.success) {
            console.error('   FAILED: Login succeeded without 2FA challenge?');
            console.log('   Response:', login2Res.data);
        } else {
            // Maybe 401 Unauthorized?
            console.error('   FAILED: Unexpected login response.', login2Res.data);
        }

    } catch (error) {
        console.error('TEST FAILED:', error.message);
        if (error.response) console.error('Response:', error.response.data);
    }
}

runTest();
