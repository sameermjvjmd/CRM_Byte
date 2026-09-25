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
CUSTOM_FIELDS_URL = "http://localhost:5000/api/customfields"
CONTACTS_URL = "http://localhost:5000/api/contacts"
COMPANIES_URL = "http://localhost:5000/api/companies"
OPPORTUNITIES_URL = "http://localhost:5000/api/opportunities"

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

def verify_custom_fields(token):
    # --- CONTACT VERIFICATION ---
    verify_entity(token, "Contact", CONTACTS_URL, {
        "firstName": "Verify",
        "lastName": "User",
        "email": f"verify{int(time.time())}@test.com"
    })

    # --- COMPANY VERIFICATION ---
    verify_entity(token, "Company", COMPANIES_URL, {
        "name": f"Verify Corp {int(time.time())}",
        "industry": "Testing"
    })

    # --- OPPORTUNITY VERIFICATION ---
    verify_entity(token, "Opportunity", OPPORTUNITIES_URL, {
        "name": f"Verify Deal {int(time.time())}",
        "stage": "New",
        "amount": 1000,
        "probability": 10
    })

def verify_entity(token, entity_type, api_url, base_data):
    print(f"\n[STEP] --- Verifying {entity_type} ---")
    
    # 1. Create a Custom Field
    print(f"[STEP] Creating Custom Field for {entity_type}...")
    field_name = f"Verify{entity_type}Field_{int(time.time())}"
    field_data = {
        "entityType": entity_type,
        "fieldName": field_name,
        "displayName": f"Verification {entity_type} Field",
        "fieldType": 0, # Text
        "isActive": True,
        "displayOrder": 1,
        "sectionName": "General"
    }
    
    created_field = api_request(CUSTOM_FIELDS_URL, "POST", field_data, token)
    field_id = created_field['id']
    print_result(True, f"Created Custom Field '{field_name}' (ID: {field_id})")

    try:
        # 2. Create Entity with value for this field
        print(f"[STEP] Creating {entity_type} with Custom Value...")
        custom_value = f"Test Value {entity_type} 123"
        
        entity_data = base_data.copy()
        entity_data["customValues"] = [
            {
                "customFieldId": field_id,
                "value": custom_value
            }
        ]
        
        print(f"Payload: {json.dumps(entity_data, indent=2)}")
        
        created_entity = api_request(api_url, "POST", entity_data, token)
        entity_id = created_entity['id']
        print_result(True, f"Created {entity_type} (ID: {entity_id})")

        # 3. Verify value in Get
        print(f"[STEP] Verifying Custom Value retrieval...")
        fetched_entity = api_request(f"{api_url}/{entity_id}", "GET", token=token)
        
        found = False
        if 'customValues' in fetched_entity:
            for cv in fetched_entity['customValues']:
                if cv['customFieldId'] == field_id and cv['value'] == custom_value:
                    found = True
                    break
        
        if found:
            print_result(True, f"Custom Value '{custom_value}' verified in {entity_type} details.")
        else:
            print(f"Fetched Data: {json.dumps(fetched_entity.get('customValues', []), indent=2)}")
            print_result(False, f"Custom Value NOT found in {entity_type} details.")

        # 4. Update Custom Value
        print(f"[STEP] Updating Custom Value...")
        updated_value = f"Updated Value {entity_type} 456"
        
        # update_data = fetched_entity
        # To avoid issues with read-only fields or complex graph updates that PUT might reject if not handled perfectly,
        # we generally should construct a clean update payload. 
        # But for now let's reuse fetched entity as controllers often handle it.
        # Ensure we don't send back things that break PUT (like related entities if they cause issues)
        # Assuming simple PUT works as per my observation of Controllers.
        
        update_data = fetched_entity
        update_data['customValues'] = [
            {
                "customFieldId": field_id,
                "value": updated_value
            }
        ]
        
        # Clean up payload for PUT (remove navigation properties and read-only lists)
        keys_to_remove = ['stageHistory', 'contact', 'company', 'products', 'customField', 'values', 'createdBy', 'lastModifiedBy']
        for key in keys_to_remove:
            if key in update_data:
                del update_data[key]
                
        # Also inside customValues, remove 'customField' navigation if present
        if 'customValues' in update_data:
            for cv in update_data['customValues']:
                if 'customField' in cv:
                    del cv['customField']
        
        api_request(f"{api_url}/{entity_id}", "PUT", update_data, token)
        print_result(True, f"{entity_type} Updated.")

        # 5. Verify Updated Value
        print(f"[STEP] Verifying Updated Custom Value...")
        fetched_entity = api_request(f"{api_url}/{entity_id}", "GET", token=token)
        
        found = False
        if 'customValues' in fetched_entity:
            for cv in fetched_entity['customValues']:
                if cv['customFieldId'] == field_id and cv['value'] == updated_value:
                    found = True
                    break
        
        if found:
            print_result(True, f"Updated Custom Value '{updated_value}' verified.")
        else:
            print(f"Fetched Data: {json.dumps(fetched_entity.get('customValues', []), indent=2)}")
            print_result(False, "Updated Custom Value NOT found.")

        # Cleanup Entity
        print(f"[STEP] Cleaning up {entity_type}...")
        api_request(f"{api_url}/{entity_id}", "DELETE", token=token)
        print_result(True, f"{entity_type} Deleted.")

    finally:
        # Cleanup Field
        print(f"[STEP] Cleaning up Custom Field...")
        api_request(f"{CUSTOM_FIELDS_URL}/{field_id}", "DELETE", token=token)
        print_result(True, "Custom Field Deleted.")

if __name__ == "__main__":
    token = login()
    verify_custom_fields(token)
