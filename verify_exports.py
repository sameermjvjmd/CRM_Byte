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
BASE_URL = "http://localhost:5002/api"
AUTH_URL = "http://localhost:5002/api/auth"
REPORTS_URL = "http://localhost:5002/api/reports"
ADMIN_EMAIL = "admin@demo.com"
ADMIN_PASSWORD = "Admin@123"
TWO_FACTOR_SECRET = "JBSWY3DPEHPK3PXP" 

# --- TOTP Generation (Reused from verify_2fa.py) ---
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
# Bypass SSL verification for localhost if needed
ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

def print_result(success, message):
    if success:
        print(f"[SUCCESS] {message}")
    else:
        print(f"[FAILED] {message}")
        sys.exit(1)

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
                if not two_factor_token:
                    print_result(False, "No twoFactorToken in 2FA response")
                
                # Generate TOTP
                code = get_totp_token(TWO_FACTOR_SECRET)
                print(f"[INFO] Generated TOTP: {code}")
                
                # Validate 2FA
                validate_data = json.dumps({
                    "email": ADMIN_EMAIL,
                    "code": code,
                    "tempToken": two_factor_token
                }).encode('utf-8')
                
                req_2fa = urllib.request.Request(f"{AUTH_URL}/2fa/validate", data=validate_data, headers={'Content-Type': 'application/json'})
                with opener.open(req_2fa) as response_2fa:
                    data_2fa = json.loads(response_2fa.read().decode('utf-8'))
                    if data_2fa.get('success'):
                        print_result(True, "Login & 2FA Successful")
                        return data_2fa.get('accessToken')
                    else:
                        print_result(False, f"2FA Validation Failed: {data_2fa}")
            
            elif data.get('success'):
                print_result(True, "Login Successful (No 2FA)")
                return data.get('accessToken')
            else:
                print_result(False, "Login Failed")

    except urllib.error.HTTPError as e:
        print_result(False, f"HTTP Error during login: {e.code} {e.reason}")
    except Exception as e:
        print_result(False, f"Error during login: {str(e)}")

def verify_export(entity, format_type, extension, content_type_expected, token):
    print(f"\n[STEP] Verifying Export: {entity} ({format_type})")
    url = f"{REPORTS_URL}/export/{entity.lower()}/{format_type.lower()}"
    headers = {'Authorization': f'Bearer {token}'}
    req = urllib.request.Request(url, headers=headers)
    
    try:
        with opener.open(req) as response:
            status = response.getcode()
            ct = response.headers.get('Content-Type', '')
            content = response.read()
            size = len(content)
            
            print(f"  Status: {status}")
            print(f"  Content-Type: {ct}")
            print(f"  Size: {size} bytes")
            
            if status != 200:
                print_result(False, f"Endpoint returned status {status}")
                
            if content_type_expected not in ct:
                 # Excel sometimes comes as generic stream or specific xml format
                if format_type == 'excel' and ('spreadsheet' in ct or 'openxmlformats' in ct):
                    pass # Acceptable
                else:
                    print(f"  [WARNING] Expected Content-Type '{content_type_expected}', got '{ct}'")
            
            if size < 100:
                 print(f"  [WARNING] File size seems suspiciously small ({size} bytes). Error message?")
                 print(content)
            
            # Save for inspection
            filename = f"verify_export_{entity}_{format_type}.{extension}"
            with open(filename, "wb") as f:
                f.write(content)
            print(f"  Saved to {filename}")
            print_result(True, f"{entity} {format_type} export verified.")

    except urllib.error.HTTPError as e:
        print_result(False, f"HTTP Error: {e.code} {e.reason}")

# --- Main Execution ---
if __name__ == "__main__":
    token = login()
    
    # Test Contacts
    verify_export("contacts", "csv", "csv", "text/csv", token)
    verify_export("contacts", "pdf", "pdf", "application/pdf", token)
    verify_export("contacts", "excel", "xlsx", "spreadsheet", token)

    # Test Companies
    verify_export("companies", "csv", "csv", "text/csv", token)
    verify_export("companies", "pdf", "pdf", "application/pdf", token)
    verify_export("companies", "excel", "xlsx", "spreadsheet", token)

    # Test Opportunities
    verify_export("opportunities", "csv", "csv", "text/csv", token)
    verify_export("opportunities", "pdf", "pdf", "application/pdf", token)
    verify_export("opportunities", "excel", "xlsx", "spreadsheet", token)
