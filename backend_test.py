#!/usr/bin/env python3
"""
Fashion Forge Backend API Test Suite
Tests all backend endpoints comprehensively
"""

import requests
import json
import sys
from datetime import datetime
import uuid

# Configuration
BASE_URL = "https://garment-studio-1.preview.emergentagent.com/api"
HEADERS = {"Content-Type": "application/json"}

# Test data
TEST_USER = {
    "email": "testuser@fashionforge.com",
    "username": "testuser123", 
    "password": "password123",
    "full_name": "Test User",
    "preferred_gender": "male"
}

TEST_DESIGN = {
    "name": "Test Summer Dress",
    "description": "Beautiful summer dress design",
    "clothing_type": "dress",
    "fabric_type": "cotton",
    "colors": {
        "primary_color": "#FF6B6B",
        "secondary_color": "#4ECDC4"
    },
    "measurements": {
        "chest": 90,
        "waist": 75,
        "hips": 95,
        "length": 120
    },
    "is_public": True,
    "price": 75.0
}

TEST_ORDER = {
    "quantity": 2,
    "shipping_address": {
        "street": "123 Fashion Street",
        "city": "Design City",
        "state": "CA",
        "zip_code": "90210",
        "country": "USA"
    }
}

# Global variables for test state
auth_token = None
user_id = None
design_id = None
order_id = None

def print_test_header(test_name):
    print(f"\n{'='*60}")
    print(f"TESTING: {test_name}")
    print(f"{'='*60}")

def print_result(endpoint, method, status_code, success, message=""):
    status = "✅ PASS" if success else "❌ FAIL"
    print(f"{status} {method} {endpoint} - Status: {status_code} - {message}")

def test_user_registration():
    """Test user registration endpoint"""
    print_test_header("USER REGISTRATION")
    
    url = f"{BASE_URL}/auth/register"
    
    try:
        response = requests.post(url, json=TEST_USER, headers=HEADERS)
        
        if response.status_code == 200:
            data = response.json()
            global auth_token, user_id
            auth_token = data.get("access_token")
            user_id = data.get("user", {}).get("id")
            
            print_result("/auth/register", "POST", response.status_code, True, 
                        f"User registered successfully. Token: {auth_token[:20]}...")
            return True
        else:
            print_result("/auth/register", "POST", response.status_code, False, 
                        f"Registration failed: {response.text}")
            return False
            
    except Exception as e:
        print_result("/auth/register", "POST", "ERROR", False, f"Exception: {str(e)}")
        return False

def test_user_login():
    """Test user login endpoint"""
    print_test_header("USER LOGIN")
    
    url = f"{BASE_URL}/auth/login"
    login_data = {
        "email": TEST_USER["email"],
        "password": TEST_USER["password"]
    }
    
    try:
        response = requests.post(url, json=login_data, headers=HEADERS)
        
        if response.status_code == 200:
            data = response.json()
            global auth_token, user_id
            auth_token = data.get("access_token")
            user_id = data.get("user", {}).get("id")
            
            print_result("/auth/login", "POST", response.status_code, True, 
                        f"Login successful. Token: {auth_token[:20]}...")
            return True
        else:
            print_result("/auth/login", "POST", response.status_code, False, 
                        f"Login failed: {response.text}")
            return False
            
    except Exception as e:
        print_result("/auth/login", "POST", "ERROR", False, f"Exception: {str(e)}")
        return False

def test_invalid_login():
    """Test login with invalid credentials"""
    print_test_header("INVALID LOGIN TEST")
    
    url = f"{BASE_URL}/auth/login"
    invalid_login = {
        "email": "invalid@email.com",
        "password": "wrongpassword"
    }
    
    try:
        response = requests.post(url, json=invalid_login, headers=HEADERS)
        
        if response.status_code == 401:
            print_result("/auth/login", "POST", response.status_code, True, 
                        "Invalid credentials correctly rejected")
            return True
        else:
            print_result("/auth/login", "POST", response.status_code, False, 
                        f"Expected 401, got {response.status_code}")
            return False
            
    except Exception as e:
        print_result("/auth/login", "POST", "ERROR", False, f"Exception: {str(e)}")
        return False

def test_get_current_user():
    """Test protected route to get current user"""
    print_test_header("GET CURRENT USER")
    
    if not auth_token:
        print_result("/auth/me", "GET", "ERROR", False, "No auth token available")
        return False
    
    url = f"{BASE_URL}/auth/me"
    auth_headers = {**HEADERS, "Authorization": f"Bearer {auth_token}"}
    
    try:
        response = requests.get(url, headers=auth_headers)
        
        if response.status_code == 200:
            data = response.json()
            print_result("/auth/me", "GET", response.status_code, True, 
                        f"User profile retrieved: {data.get('username')}")
            return True
        else:
            print_result("/auth/me", "GET", response.status_code, False, 
                        f"Failed to get user profile: {response.text}")
            return False
            
    except Exception as e:
        print_result("/auth/me", "GET", "ERROR", False, f"Exception: {str(e)}")
        return False

def test_unauthorized_access():
    """Test accessing protected route without token"""
    print_test_header("UNAUTHORIZED ACCESS TEST")
    
    url = f"{BASE_URL}/auth/me"
    
    try:
        response = requests.get(url, headers=HEADERS)
        
        if response.status_code == 403:
            print_result("/auth/me", "GET", response.status_code, True, 
                        "Unauthorized access correctly blocked")
            return True
        else:
            print_result("/auth/me", "GET", response.status_code, False, 
                        f"Expected 403, got {response.status_code}")
            return False
            
    except Exception as e:
        print_result("/auth/me", "GET", "ERROR", False, f"Exception: {str(e)}")
        return False

def test_create_design():
    """Test design creation"""
    print_test_header("CREATE DESIGN")
    
    if not auth_token:
        print_result("/designs", "POST", "ERROR", False, "No auth token available")
        return False
    
    url = f"{BASE_URL}/designs"
    auth_headers = {**HEADERS, "Authorization": f"Bearer {auth_token}"}
    
    try:
        response = requests.post(url, json=TEST_DESIGN, headers=auth_headers)
        
        if response.status_code == 200:
            data = response.json()
            global design_id
            design_id = data.get("id")
            
            print_result("/designs", "POST", response.status_code, True, 
                        f"Design created successfully. ID: {design_id}")
            return True
        else:
            print_result("/designs", "POST", response.status_code, False, 
                        f"Design creation failed: {response.text}")
            return False
            
    except Exception as e:
        print_result("/designs", "POST", "ERROR", False, f"Exception: {str(e)}")
        return False

def test_get_user_designs():
    """Test fetching user's designs"""
    print_test_header("GET USER DESIGNS")
    
    if not auth_token:
        print_result("/designs", "GET", "ERROR", False, "No auth token available")
        return False
    
    url = f"{BASE_URL}/designs"
    auth_headers = {**HEADERS, "Authorization": f"Bearer {auth_token}"}
    
    try:
        response = requests.get(url, headers=auth_headers)
        
        if response.status_code == 200:
            data = response.json()
            print_result("/designs", "GET", response.status_code, True, 
                        f"Retrieved {len(data)} designs")
            return True
        else:
            print_result("/designs", "GET", response.status_code, False, 
                        f"Failed to get designs: {response.text}")
            return False
            
    except Exception as e:
        print_result("/designs", "GET", "ERROR", False, f"Exception: {str(e)}")
        return False

def test_update_design():
    """Test design update"""
    print_test_header("UPDATE DESIGN")
    
    if not auth_token or not design_id:
        print_result(f"/designs/{design_id}", "PUT", "ERROR", False, 
                    "No auth token or design ID available")
        return False
    
    url = f"{BASE_URL}/designs/{design_id}"
    auth_headers = {**HEADERS, "Authorization": f"Bearer {auth_token}"}
    
    updated_design = TEST_DESIGN.copy()
    updated_design["name"] = "Updated Summer Dress"
    updated_design["description"] = "Updated beautiful summer dress design"
    
    try:
        response = requests.put(url, json=updated_design, headers=auth_headers)
        
        if response.status_code == 200:
            data = response.json()
            print_result(f"/designs/{design_id}", "PUT", response.status_code, True, 
                        f"Design updated successfully: {data.get('name')}")
            return True
        else:
            print_result(f"/designs/{design_id}", "PUT", response.status_code, False, 
                        f"Design update failed: {response.text}")
            return False
            
    except Exception as e:
        print_result(f"/designs/{design_id}", "PUT", "ERROR", False, f"Exception: {str(e)}")
        return False

def test_marketplace_designs():
    """Test fetching marketplace designs"""
    print_test_header("MARKETPLACE DESIGNS")
    
    url = f"{BASE_URL}/marketplace"
    
    try:
        response = requests.get(url, headers=HEADERS)
        
        if response.status_code == 200:
            data = response.json()
            print_result("/marketplace", "GET", response.status_code, True, 
                        f"Retrieved {len(data)} marketplace designs")
            return True
        else:
            print_result("/marketplace", "GET", response.status_code, False, 
                        f"Failed to get marketplace designs: {response.text}")
            return False
            
    except Exception as e:
        print_result("/marketplace", "GET", "ERROR", False, f"Exception: {str(e)}")
        return False

def test_like_design():
    """Test liking a design"""
    print_test_header("LIKE DESIGN")
    
    if not auth_token or not design_id:
        print_result(f"/designs/{design_id}/like", "POST", "ERROR", False, 
                    "No auth token or design ID available")
        return False
    
    url = f"{BASE_URL}/designs/{design_id}/like"
    auth_headers = {**HEADERS, "Authorization": f"Bearer {auth_token}"}
    
    try:
        response = requests.post(url, headers=auth_headers)
        
        if response.status_code == 200:
            print_result(f"/designs/{design_id}/like", "POST", response.status_code, True, 
                        "Design liked successfully")
            return True
        else:
            print_result(f"/designs/{design_id}/like", "POST", response.status_code, False, 
                        f"Failed to like design: {response.text}")
            return False
            
    except Exception as e:
        print_result(f"/designs/{design_id}/like", "POST", "ERROR", False, f"Exception: {str(e)}")
        return False

def test_view_design():
    """Test recording design view"""
    print_test_header("VIEW DESIGN")
    
    if not design_id:
        print_result(f"/designs/{design_id}/view", "POST", "ERROR", False, 
                    "No design ID available")
        return False
    
    url = f"{BASE_URL}/designs/{design_id}/view"
    
    try:
        response = requests.post(url, headers=HEADERS)
        
        if response.status_code == 200:
            print_result(f"/designs/{design_id}/view", "POST", response.status_code, True, 
                        "Design view recorded successfully")
            return True
        else:
            print_result(f"/designs/{design_id}/view", "POST", response.status_code, False, 
                        f"Failed to record view: {response.text}")
            return False
            
    except Exception as e:
        print_result(f"/designs/{design_id}/view", "POST", "ERROR", False, f"Exception: {str(e)}")
        return False

def test_create_order():
    """Test order creation"""
    print_test_header("CREATE ORDER")
    
    if not auth_token or not design_id:
        print_result("/orders", "POST", "ERROR", False, 
                    "No auth token or design ID available")
        return False
    
    url = f"{BASE_URL}/orders"
    auth_headers = {**HEADERS, "Authorization": f"Bearer {auth_token}"}
    
    order_data = TEST_ORDER.copy()
    order_data["design_id"] = design_id
    
    try:
        response = requests.post(url, json=order_data, headers=auth_headers)
        
        if response.status_code == 200:
            data = response.json()
            global order_id
            order_id = data.get("id")
            
            print_result("/orders", "POST", response.status_code, True, 
                        f"Order created successfully. ID: {order_id}, Total: ${data.get('total_price')}")
            return True
        else:
            print_result("/orders", "POST", response.status_code, False, 
                        f"Order creation failed: {response.text}")
            return False
            
    except Exception as e:
        print_result("/orders", "POST", "ERROR", False, f"Exception: {str(e)}")
        return False

def test_get_user_orders():
    """Test fetching user's orders"""
    print_test_header("GET USER ORDERS")
    
    if not auth_token:
        print_result("/orders", "GET", "ERROR", False, "No auth token available")
        return False
    
    url = f"{BASE_URL}/orders"
    auth_headers = {**HEADERS, "Authorization": f"Bearer {auth_token}"}
    
    try:
        response = requests.get(url, headers=auth_headers)
        
        if response.status_code == 200:
            data = response.json()
            print_result("/orders", "GET", response.status_code, True, 
                        f"Retrieved {len(data)} orders")
            return True
        else:
            print_result("/orders", "GET", response.status_code, False, 
                        f"Failed to get orders: {response.text}")
            return False
            
    except Exception as e:
        print_result("/orders", "GET", "ERROR", False, f"Exception: {str(e)}")
        return False

def test_delete_design():
    """Test design deletion"""
    print_test_header("DELETE DESIGN")
    
    if not auth_token or not design_id:
        print_result(f"/designs/{design_id}", "DELETE", "ERROR", False, 
                    "No auth token or design ID available")
        return False
    
    url = f"{BASE_URL}/designs/{design_id}"
    auth_headers = {**HEADERS, "Authorization": f"Bearer {auth_token}"}
    
    try:
        response = requests.delete(url, headers=auth_headers)
        
        if response.status_code == 200:
            print_result(f"/designs/{design_id}", "DELETE", response.status_code, True, 
                        "Design deleted successfully")
            return True
        else:
            print_result(f"/designs/{design_id}", "DELETE", response.status_code, False, 
                        f"Design deletion failed: {response.text}")
            return False
            
    except Exception as e:
        print_result(f"/designs/{design_id}", "DELETE", "ERROR", False, f"Exception: {str(e)}")
        return False

def test_nonexistent_resource():
    """Test accessing non-existent resources"""
    print_test_header("NON-EXISTENT RESOURCE TEST")
    
    if not auth_token:
        print_result("/designs/nonexistent", "GET", "ERROR", False, "No auth token available")
        return False
    
    url = f"{BASE_URL}/designs/nonexistent-id"
    auth_headers = {**HEADERS, "Authorization": f"Bearer {auth_token}"}
    
    try:
        response = requests.get(url, headers=auth_headers)
        
        if response.status_code == 404:
            print_result("/designs/nonexistent", "GET", response.status_code, True, 
                        "Non-existent resource correctly returns 404")
            return True
        else:
            print_result("/designs/nonexistent", "GET", response.status_code, False, 
                        f"Expected 404, got {response.status_code}")
            return False
            
    except Exception as e:
        print_result("/designs/nonexistent", "GET", "ERROR", False, f"Exception: {str(e)}")
        return False

def run_all_tests():
    """Run all backend tests"""
    print(f"\n{'='*80}")
    print("FASHION FORGE BACKEND API TEST SUITE")
    print(f"Testing against: {BASE_URL}")
    print(f"{'='*80}")
    
    test_results = []
    
    # Authentication Tests
    test_results.append(("User Registration", test_user_registration()))
    test_results.append(("User Login", test_user_login()))
    test_results.append(("Invalid Login", test_invalid_login()))
    test_results.append(("Get Current User", test_get_current_user()))
    test_results.append(("Unauthorized Access", test_unauthorized_access()))
    
    # Design Management Tests
    test_results.append(("Create Design", test_create_design()))
    test_results.append(("Get User Designs", test_get_user_designs()))
    test_results.append(("Update Design", test_update_design()))
    
    # Marketplace Tests
    test_results.append(("Marketplace Designs", test_marketplace_designs()))
    test_results.append(("Like Design", test_like_design()))
    test_results.append(("View Design", test_view_design()))
    
    # Order Tests
    test_results.append(("Create Order", test_create_order()))
    test_results.append(("Get User Orders", test_get_user_orders()))
    
    # Error Handling Tests
    test_results.append(("Non-existent Resource", test_nonexistent_resource()))
    
    # Clean up - Delete design last
    test_results.append(("Delete Design", test_delete_design()))
    
    # Print summary
    print(f"\n{'='*80}")
    print("TEST SUMMARY")
    print(f"{'='*80}")
    
    passed = 0
    failed = 0
    
    for test_name, result in test_results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} {test_name}")
        if result:
            passed += 1
        else:
            failed += 1
    
    print(f"\nTotal Tests: {len(test_results)}")
    print(f"Passed: {passed}")
    print(f"Failed: {failed}")
    print(f"Success Rate: {(passed/len(test_results)*100):.1f}%")
    
    if failed > 0:
        print(f"\n❌ {failed} tests failed. Check the detailed output above.")
        return False
    else:
        print(f"\n✅ All tests passed successfully!")
        return True

if __name__ == "__main__":
    success = run_all_tests()
    sys.exit(0 if success else 1)