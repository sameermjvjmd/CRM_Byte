import urllib.request
import urllib.parse
import json
import http.cookiejar
import ssl
import sys
import os
import time
import base64
import hmac
import struct
import hashlib

# --- Configuration ---
BASE_URL = "http://localhost:5200/api"
AUTH_URL = "http://localhost:5200/api/auth"
REPORTS_URL = "http://localhost:5200/api/reports"
ADMIN_EMAIL = "admin@crm.com" # Updated to crm.com from previous conversations
ADMIN_PASSWORD = "Admin@123"
TWO_FACTOR_SECRET = "JBSWY3DPEHPK3PXP" 

# --- TOTP Generation ---
def get_totp_token(secret, interval=30):
    if len(secret) % 8 != 0:
        secret += '=' * (8 - len(secret) % 8)
    key = base64.b32decode(secret, True)
    msg = struct.pack(">Q", int(time.time()) // interval)
    h = hmac.new(key, msg, hashlib.sha1).digest()
    o = h[19] & 15
    h = (struct.unpack(">I", h[o:o+4])[0] & 0x7fffffff) % 1000000
    return f"{h:06d}"

# --- Setup ---
cj = http.cookiejar.CookieJar()
opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

def print_result(success, message):
    if success:
        print(f"[SUCCESS] {message}")
    else:
        print(f"[FAILED] {message}")

def login():
    print("[STEP] Logging in...")
    login_data = json.dumps({
        "email": ADMIN_EMAIL,
        "password": ADMIN_PASSWORD,
        "rememberMe": False
    }).encode('utf-8')

    req = urllib.request.Request(f"{AUTH_URL}/login", data=login_data, headers={'Content-Type': 'application/json'})
    
    try:
        with opener.open(req) as response:
            data = json.loads(response.read().decode('utf-8'))
            
            if data.get('message') == "2FA Required":
                print("[INFO] 2FA Challenge Received. Generating Token...")
                two_factor_token = data.get('twoFactorToken')
                code = get_totp_token(TWO_FACTOR_SECRET)
                
                validate_data = json.dumps({
                    "email": ADMIN_EMAIL,
                    "code": code,
                    "tempToken": two_factor_token
                }).encode('utf-8')
                
                req_2fa = urllib.request.Request(f"{AUTH_URL}/2fa/validate", data=validate_data, headers={'Content-Type': 'application/json'})
                with opener.open(req_2fa) as response_2fa:
                    data_2fa = json.loads(response_2fa.read().decode('utf-8'))
                    if data_2fa.get('success'):
                        print("[SUCCESS] Login & 2FA Successful")
                        return data_2fa.get('accessToken')
            
            elif data.get('accessToken'):
                print("[SUCCESS] Login Successful")
                return data.get('accessToken')
    except Exception as e:
        print(f"[ERROR] Login failed: {e}")
    return None

def verify_export(url_path, label, extension, token):
    print(f"\n[STEP] Verifying: {label}")
    url = f"{REPORTS_URL}{url_path}"
    headers = {'Authorization': f'Bearer {token}'}
    req = urllib.request.Request(url, headers=headers)
    
    try:
        with opener.open(req) as response:
            status = response.getcode()
            content = response.read()
            size = len(content)
            
            print(f"  Status: {status}")
            print(f"  Size: {size} bytes")
            
            if status == 200 and size > 500:
                print(f"  [SUCCESS] {label} verified.")
            else:
                print(f"  [FAILED] {label} check failed (Status {status}, Size {size})")

    except Exception as e:
        print(f"  [ERROR] {label} failed: {e}")

if __name__ == "__main__":
    token = login()
    if not token:
        print("Could not obtain token. Ensure backend is running and credentials are correct.")
        sys.exit(1)
    
    # Core Entity List Exports
    entities = ["contacts", "companies", "opportunities", "groups"]
    formats = ["csv", "pdf", "excel"]
    
    for entity in entities:
        for fmt in formats:
            verify_export(f"/export/{entity}/{fmt}", f"List Export: {entity} ({fmt})", fmt, token)
            
    # Audit Logs
    verify_export("/export/audit-logs/csv", "Audit Logs Export (CSV)", "csv", token)
    
    print("\n[FINISH] Automated Export Verification Complete.")
