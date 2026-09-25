import * as OTPAuth from 'otpauth';

const secret = process.argv[2];

if (!secret) {
    console.error('Usage: node verify_2fa.js <secret>');
    process.exit(1);
}

const totp = new OTPAuth.TOTP({
    issuer: 'Nexus CRM',
    label: 'User',
    algorithm: 'SHA1',
    digits: 6,
    period: 30,
    secret: OTPAuth.Secret.fromBase32(secret)
});

const token = totp.generate();
console.log(token);
