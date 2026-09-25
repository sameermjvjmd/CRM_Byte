
import urllib.request
import urllib.parse
import json
import sys
import ssl
import hmac
import base64
import struct
import hashlib
import time

# Configuration
BASE_URL = "http://localhost:5002/api"
ADMIN_EMAIL = "admin@demo.com"
ADMIN_PASSWORD = "Admin@123"
SECRET = "JBSWY3DPEHPK3PXP"

def print_step(step):
    print(f"\n[STEP] {step}")

def print_result(success, message):
    if success:
        print(f"[SUCCESS] {message}")
    else:
        print(f"[FAILURE] {message}")
        sys.exit(1)

def get_totp_token(secret):
    # Standard TOTP implementation
    key = base64.b32decode(secret, casefold=True)
    intervals_no = int(time.time()) // 30
    msg = struct.pack(">Q", intervals_no)
    h = hmac.new(key, msg, hashlib.sha1).digest()
    o = h[19] & 15
    token = (struct.unpack(">I", h[o:o+4])[0] & 0x7fffffff) % 1000000
    return str(token).zfill(6)

def make_request(url, method="GET", data=None, headers=None):
    if headers is None:
        headers = {}
    
    headers['Content-Type'] = 'application/json'
    
    if data:
        data_bytes = json.dumps(data).encode('utf-8')
    else:
        data_bytes = None

    req = urllib.request.Request(url, data=data_bytes, headers=headers, method=method)
    
    try:
        ctx = ssl.create_default_context()
        ctx.check_hostname = False
        ctx.verify_mode = ssl.CERT_NONE
        
        with urllib.request.urlopen(req, context=ctx) as response:
            return response.status, json.load(response)
    except urllib.error.HTTPError as e:
        body = e.read().decode('utf-8')
        try:
            return e.code, json.loads(body)
        except:
            return e.code, body
    except Exception as e:
        print(f"Request failed: {e}")
        return 0, None

def main():
    print("Starting 2FA Verification...")
    
    # 1. Login
    print_step("1. Logging in with Password...")
    login_url = f"{BASE_URL}/auth/login"
    login_data = {
        "email": ADMIN_EMAIL,
        "password": ADMIN_PASSWORD
    }
    
    status, response = make_request(login_url, "POST", login_data)
    
    # We expect 200 OK but with success=False and message="2FA Required" OR success=True but user=null/flag set
    # Let's check the response structure from AuthController
    # Based on AuthController.cs:
    # if (response.Message == "2FA Required") return Ok(response);
    
    print(f"Login Response Status: {status}")
    print(f"Login Response Body: {json.dumps(response, indent=2)}")
    
    # Check for 2FA requirement
    if status == 200:
        if response.get('message') == '2FA Required':
             print_result(True, "Received 2FA Challenge")
             
             # DEBUG: FORCE EXIT TO SEE RESPONSE
             # sys.exit(0)
        elif response.get('success') == False and '2FA' in str(response.get('message')):
             print_result(True, "Received 2FA Challenge (success=false)")
        else:
            # If we got a full token, then 2FA is NOT enabled properly
            if response.get('accessToken') or response.get('token'):
                print_result(False, "Logged in directly! 2FA was expecting to be enabled.")
            else:
                 print_result(False, f"Unexpected response: {response}")
    else:
        print_result(False, f"Login failed: {status}")

    # 2. Generate TOTP
    print_step("2. Generating TOTP Code...")
    code = get_totp_token(SECRET)
    print(f"Generated Code: {code}")

    # 3. Validate 2FA
    print_step("3. Validating 2FA Code...")
    validate_url = f"{BASE_URL}/auth/2fa/validate"
    
    # We need the temp token or session info. 
    # AuthController.cs: LoginResponse might contain it? 
    # Wait, AuthController just returns Ok(response) which is ServiceResponse<LoginResponse>.
    # The AuthService.LoginAsync returns: new ServiceResponse<LoginResponse> { Success = false, Message = "2FA Required", Data = ... }
    # But wait, looking at AuthController.cs:
    # if (!response.Success) { if (response.Message == "2FA Required") return Ok(response); ... }
    # So we get the ServiceResponse object.
    
    # AND 'ValidateTwoFactor' expects 'TwoFactorValidateRequest': { Email, Code, TempToken }
    # Where do we get TempToken?
    # Usually it's passed in the Login response.
    # Let's assume the login response contains it. If not, the current implementation might be flawed.
    # In AuthController step 121: principal = jwtService.ValidateToken(request.TempToken);
    # So we MUST have received a TempToken.
    
    # Check response for data
    data_obj = response.get('data') 
    # Or maybe the response IS the data if flattened?
    # AuthController returns Ok(response).
    
    # Let's look for a token-like field.
    temp_token = response.get('twoFactorToken')
    
    if not temp_token:
        # Maybe it's in a different field?
        print("WARNING: Could not find 'twoFactorToken' in response. Inspecting keys...")
        # For debug purposes, if we fail here, we see the print above.
        print(response.keys())
        
    validate_data = {
        "email": ADMIN_EMAIL,
        "code": code,
        "tempToken": temp_token
    }
    
    status, final_response = make_request(validate_url, "POST", validate_data)
    
    if status == 200 and (final_response.get('accessToken') or final_response.get('token')):
        print_result(True, "2FA Validation Successful! Token received.")
        token = final_response.get('accessToken') or final_response.get('token')
    else:
        print_result(False, f"2FA Validation Failed: {status} - {final_response}")

    # 4. Verify Access
    print_step("4. Verifying Access with Token...")
    audit_url = f"{BASE_URL}/audit-logs?page=1&pageSize=1"
    headers = {"Authorization": f"Bearer {token}"}
    
    status, logs = make_request(audit_url, "GET", headers=headers)
    
    if status == 200:
        print_result(True, "Access Verified. 2FA Flow Complete.")
    else:
        print_result(False, f"Access Failed: {status}")

if __name__ == "__main__":
    main()
