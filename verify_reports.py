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
BASE_URL = "http://localhost:5000/api"
AUTH_URL = "http://localhost:5000/api/auth"
REPORTS_URL = "http://localhost:5000/api/reports"

ADMIN_EMAIL = "admin@demo.com"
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
        sys.exit(1)

def api_request(url, method="GET", data=None, token=None):
    headers = {'Content-Type': 'application/json'}
    if token:
        headers['Authorization'] = f'Bearer {token}'
    
    body = None
    if data:
        body = json.dumps(data).encode('utf-8')

    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    
    try:
        with opener.open(req) as response:
            if response.status == 204:
                return {}
            resp_data = response.read().decode('utf-8')
            return json.loads(resp_data)
    except urllib.error.HTTPError as e:
        error_body = e.read().decode('utf-8')
        print(f"\nHTTP Error {e.code} for {method} {url}:")
        print(f"Response Body: {error_body}")
        raise
    except Exception as e:
        print(f"Error: {e}")
        raise

def login():
    print("[STEP] Logging in...")
    login_data = {
        "email": ADMIN_EMAIL,
        "password": ADMIN_PASSWORD,
        "rememberMe": False
    }
    
    resp = api_request(f"{AUTH_URL}/login", "POST", login_data)
    
    if resp.get('message') == "2FA Required":
        print("[INFO] 2FA Challenge Received.")
        two_factor_token = resp.get('twoFactorToken')
        code = get_totp_token(TWO_FACTOR_SECRET)
        
        validate_data = {
            "email": ADMIN_EMAIL,
            "code": code,
            "tempToken": two_factor_token
        }
        
        resp_2fa = api_request(f"{AUTH_URL}/2fa/validate", "POST", validate_data)
        if resp_2fa.get('success'):
            print_result(True, "Login & 2FA Successful")
            return resp_2fa.get('accessToken')
    elif resp.get('success'):
        print_result(True, "Login Successful (No 2FA)")
        return resp.get('accessToken')
        
    print_result(False, "Login Failed")

def verify_reports(token):
    print("\n[STEP] --- Verifying Custom Reports ---")
    
    # 1. Create Saved Report
    report_name = f"Test Report {int(time.time())}"
    print(f"[STEP] Creating Saved Report: {report_name}")
    
    report_payload = {
        "name": report_name,
        "description": "Automated Test Report",
        "category": "Contacts",
        "reportType": "Table",
        "columns": json.dumps(["FirstName", "LastName", "Email", "Company"]),
        "filters": json.dumps([]),
        "sorting": json.dumps({"field": "LastName", "direction": "asc"}),
        "isPublic": False
    }
    
    created_report = api_request(f"{REPORTS_URL}/saved", "POST", report_payload, token)
    report_id = created_report['id']
    print_result(True, f"Created Report (ID: {report_id})")
    
    # 2. List Saved Reports
    print("[STEP] Listing Saved Reports...")
    reports_list = api_request(f"{REPORTS_URL}/saved", "GET", token=token)
    found = any(r['id'] == report_id for r in reports_list)
    
    if found:
        print_result(True, "Report found in list.")
    else:
        print_result(False, "Report NOT found in list.")
        
    # 3. Run Report
    print("[STEP] Running Report...")
    run_payload = {
        "category": "Contacts",
        "columns": ["FirstName", "LastName", "Email"],
        "filters": [],
        "sorting": {"field": "LastName", "direction": "asc"},
        "page": 1,
        "pageSize": 10
    }
    
    results = api_request(f"{REPORTS_URL}/saved/run", "POST", run_payload, token)
    
    if 'rows' in results and 'totalCount' in results:
        print(f"Report returned {results['totalCount']} rows.")
        print_result(True, "Report executed successfully.")
    else:
        print_result(False, "Report execution failed or returned invalid format.")
        
    # 4. Delete Report
    print("[STEP] Deleting Report...")
    api_request(f"{REPORTS_URL}/saved/{report_id}", "DELETE", token=token)
    
    # Verify Deletion
    reports_list_after = api_request(f"{REPORTS_URL}/saved", "GET", token=token)
    found_after = any(r['id'] == report_id for r in reports_list_after)
    
    if not found_after:
        print_result(True, "Report deleted successfully.")
    else:
        print_result(False, "Report deletion failed.")

if __name__ == "__main__":
    token = login()
    verify_reports(token)
