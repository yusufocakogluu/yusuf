#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for Turkish News Platform "Değişim"
Tests all backend endpoints including authentication, CRUD operations, and data integrity.
"""

import requests
import json
import sys
from datetime import datetime, timedelta
import os

# Get base URL from environment - using production URL to test user-reported issues
BASE_URL = "https://haber-platform.preview.emergentagent.com/api"

class NewsAPITester:
    def __init__(self):
        self.base_url = BASE_URL
        self.auth_token = None
        self.test_results = {
            "passed": 0,
            "failed": 0,
            "errors": []
        }
        
    def log_result(self, test_name, success, message=""):
        """Log test results"""
        if success:
            self.test_results["passed"] += 1
            print(f"✅ {test_name}: PASSED {message}")
        else:
            self.test_results["failed"] += 1
            self.test_results["errors"].append(f"{test_name}: {message}")
            print(f"❌ {test_name}: FAILED {message}")
    
    def make_request(self, method, endpoint, data=None, headers=None):
        """Make HTTP request with error handling"""
        url = f"{self.base_url}/{endpoint}"
        default_headers = {"Content-Type": "application/json"}
        
        if headers:
            default_headers.update(headers)
            
        if self.auth_token:
            default_headers["Authorization"] = f"Bearer {self.auth_token}"
        
        try:
            if method == "GET":
                response = requests.get(url, headers=default_headers, timeout=10)
            elif method == "POST":
                response = requests.post(url, json=data, headers=default_headers, timeout=10)
            elif method == "PUT":
                response = requests.put(url, json=data, headers=default_headers, timeout=10)
            elif method == "DELETE":
                response = requests.delete(url, headers=default_headers, timeout=10)
            else:
                raise ValueError(f"Unsupported method: {method}")
                
            return response
        except requests.exceptions.Timeout:
            print(f"Timeout error for {method} {url}")
            return None
        except requests.exceptions.ConnectionError:
            print(f"Connection error for {method} {url}")
            return None
        except requests.exceptions.RequestException as e:
            print(f"Request error for {method} {url}: {e}")
            return None
    
    def test_authentication(self):
        """Test authentication endpoints"""
        print("\n🔐 Testing Authentication API...")
        
        # Test login with correct credentials
        login_data = {
            "username": "admin",
            "password": "admin123"
        }
        
        response = self.make_request("POST", "auth/login", login_data)
        if response and response.status_code == 200:
            data = response.json()
            if "token" in data and "user" in data:
                self.auth_token = data["token"]
                self.log_result("Authentication Login", True, f"Token received, user: {data['user']['username']}")
            else:
                self.log_result("Authentication Login", False, "Missing token or user in response")
        else:
            self.log_result("Authentication Login", False, f"Status: {response.status_code if response else 'No response'}")
        
        # Test login with wrong credentials
        wrong_login_data = {
            "username": "admin",
            "password": "wrongpassword"
        }
        
        response = self.make_request("POST", "auth/login", wrong_login_data)
        if response and response.status_code == 401:
            self.log_result("Authentication Invalid Credentials", True, "Correctly rejected invalid credentials")
        else:
            self.log_result("Authentication Invalid Credentials", False, f"Expected 401, got {response.status_code if response else 'No response'}")
        
        # Test auth/me endpoint
        if self.auth_token:
            response = self.make_request("GET", "auth/me")
            if response and response.status_code == 200:
                data = response.json()
                if "username" in data:
                    self.log_result("Authentication Me Endpoint", True, f"User data retrieved: {data['username']}")
                else:
                    self.log_result("Authentication Me Endpoint", False, "Missing user data in response")
            else:
                self.log_result("Authentication Me Endpoint", False, f"Status: {response.status_code if response else 'No response'}")
    
    def test_categories_api(self):
        """Test categories CRUD operations"""
        print("\n📂 Testing Categories API...")
        
        # Test GET categories
        response = self.make_request("GET", "categories")
        if response and response.status_code == 200:
            categories = response.json()
            if isinstance(categories, list):
                self.log_result("Categories GET", True, f"Retrieved {len(categories)} categories")
                self.sample_category_id = categories[0]["id"] if categories else None
            else:
                self.log_result("Categories GET", False, "Response is not a list")
        else:
            self.log_result("Categories GET", False, f"Status: {response.status_code if response else 'No response'}")
        
        # Test POST category (requires auth)
        if self.auth_token:
            new_category = {
                "name": "Test Kategori",
                "description": "Test kategorisi açıklaması",
                "color": "#FF5733"
            }
            
            response = self.make_request("POST", "categories", new_category)
            if response and response.status_code == 201:
                data = response.json()
                if "id" in data and data["name"] == new_category["name"]:
                    self.test_category_id = data["id"]
                    self.log_result("Categories POST", True, f"Category created with ID: {data['id']}")
                else:
                    self.log_result("Categories POST", False, "Missing ID or incorrect data in response")
            else:
                self.log_result("Categories POST", False, f"Status: {response.status_code if response else 'No response'}")
        
        # Test GET single category
        if hasattr(self, 'sample_category_id') and self.sample_category_id:
            response = self.make_request("GET", f"categories/{self.sample_category_id}")
            if response and response.status_code == 200:
                data = response.json()
                if "id" in data and data["id"] == self.sample_category_id:
                    self.log_result("Categories GET Single", True, f"Retrieved category: {data['name']}")
                else:
                    self.log_result("Categories GET Single", False, "Incorrect category data")
            else:
                self.log_result("Categories GET Single", False, f"Status: {response.status_code if response else 'No response'}")
    
    def test_authors_api(self):
        """Test authors CRUD operations"""
        print("\n👤 Testing Authors API...")
        
        # Test GET authors
        response = self.make_request("GET", "authors")
        if response and response.status_code == 200:
            authors = response.json()
            if isinstance(authors, list):
                self.log_result("Authors GET", True, f"Retrieved {len(authors)} authors")
                self.sample_author_id = authors[0]["id"] if authors else None
            else:
                self.log_result("Authors GET", False, "Response is not a list")
        else:
            self.log_result("Authors GET", False, f"Status: {response.status_code if response else 'No response'}")
        
        # Test POST author (requires auth)
        if self.auth_token:
            new_author = {
                "name": "Ahmet Yılmaz",
                "bio": "Deneyimli gazeteci ve yazar",
                "email": "ahmet.yilmaz@degisim.com",
                "socialLinks": {
                    "twitter": "@ahmetyilmaz",
                    "linkedin": "ahmet-yilmaz"
                }
            }
            
            response = self.make_request("POST", "authors", new_author)
            if response and response.status_code == 201:
                data = response.json()
                if "id" in data and data["name"] == new_author["name"]:
                    self.test_author_id = data["id"]
                    self.log_result("Authors POST", True, f"Author created with ID: {data['id']}")
                else:
                    self.log_result("Authors POST", False, "Missing ID or incorrect data in response")
            else:
                self.log_result("Authors POST", False, f"Status: {response.status_code if response else 'No response'}")
        
        # Test GET single author
        if hasattr(self, 'sample_author_id') and self.sample_author_id:
            response = self.make_request("GET", f"authors/{self.sample_author_id}")
            if response and response.status_code == 200:
                data = response.json()
                if "id" in data and data["id"] == self.sample_author_id:
                    self.log_result("Authors GET Single", True, f"Retrieved author: {data['name']}")
                else:
                    self.log_result("Authors GET Single", False, "Incorrect author data")
            else:
                self.log_result("Authors GET Single", False, f"Status: {response.status_code if response else 'No response'}")
    
    def test_news_api(self):
        """Test news CRUD operations and filtering"""
        print("\n📰 Testing News API...")
        
        # Test GET news with pagination
        response = self.make_request("GET", "news?page=1&limit=5")
        if response and response.status_code == 200:
            data = response.json()
            if "news" in data and "pagination" in data:
                news_list = data["news"]
                pagination = data["pagination"]
                self.log_result("News GET with Pagination", True, f"Retrieved {len(news_list)} news items, total: {pagination.get('total', 0)}")
                self.sample_news_id = news_list[0]["id"] if news_list else None
            else:
                self.log_result("News GET with Pagination", False, "Missing news or pagination in response")
        else:
            self.log_result("News GET with Pagination", False, f"Status: {response.status_code if response else 'No response'}")
        
        # Test GET news with category filter
        if hasattr(self, 'sample_category_id') and self.sample_category_id:
            response = self.make_request("GET", f"news?category={self.sample_category_id}")
            if response and response.status_code == 200:
                data = response.json()
                if "news" in data:
                    self.log_result("News GET with Category Filter", True, f"Retrieved {len(data['news'])} news items for category")
                else:
                    self.log_result("News GET with Category Filter", False, "Missing news in response")
            else:
                self.log_result("News GET with Category Filter", False, f"Status: {response.status_code if response else 'No response'}")
        
        # Test GET breaking news
        response = self.make_request("GET", "news?breaking=true")
        if response and response.status_code == 200:
            data = response.json()
            if "news" in data:
                self.log_result("News GET Breaking", True, f"Retrieved {len(data['news'])} breaking news items")
            else:
                self.log_result("News GET Breaking", False, "Missing news in response")
        else:
            self.log_result("News GET Breaking", False, f"Status: {response.status_code if response else 'No response'}")
        
        # Test GET featured news
        response = self.make_request("GET", "news?featured=true")
        if response and response.status_code == 200:
            data = response.json()
            if "news" in data:
                self.log_result("News GET Featured", True, f"Retrieved {len(data['news'])} featured news items")
            else:
                self.log_result("News GET Featured", False, "Missing news in response")
        else:
            self.log_result("News GET Featured", False, f"Status: {response.status_code if response else 'No response'}")
        
        # Test POST news (requires auth)
        if self.auth_token and hasattr(self, 'sample_category_id') and hasattr(self, 'sample_author_id'):
            new_news = {
                "title": "Test Haber Başlığı",
                "content": "Bu bir test haberidir. İçerik detayları burada yer almaktadır.",
                "summary": "Test haberi özeti",
                "categoryId": self.sample_category_id,
                "authorId": self.sample_author_id,
                "tags": ["test", "haber"],
                "isBreaking": False,
                "isFeatured": True
            }
            
            response = self.make_request("POST", "news", new_news)
            if response and response.status_code == 201:
                data = response.json()
                if "id" in data and data["title"] == new_news["title"]:
                    self.test_news_id = data["id"]
                    self.log_result("News POST", True, f"News created with ID: {data['id']}")
                else:
                    self.log_result("News POST", False, "Missing ID or incorrect data in response")
            else:
                self.log_result("News POST", False, f"Status: {response.status_code if response else 'No response'}")
        
        # Test GET single news
        if hasattr(self, 'sample_news_id') and self.sample_news_id:
            response = self.make_request("GET", f"news/{self.sample_news_id}")
            if response and response.status_code == 200:
                data = response.json()
                if "id" in data and data["id"] == self.sample_news_id:
                    self.log_result("News GET Single", True, f"Retrieved news: {data['title']}")
                else:
                    self.log_result("News GET Single", False, "Incorrect news data")
            else:
                self.log_result("News GET Single", False, f"Status: {response.status_code if response else 'No response'}")
    
    def test_comments_api(self):
        """Test comments CRUD operations"""
        print("\n💬 Testing Comments API...")
        
        # Test GET comments
        response = self.make_request("GET", "comments")
        if response and response.status_code == 200:
            comments = response.json()
            if isinstance(comments, list):
                self.log_result("Comments GET", True, f"Retrieved {len(comments)} comments")
            else:
                self.log_result("Comments GET", False, "Response is not a list")
        else:
            self.log_result("Comments GET", False, f"Status: {response.status_code if response else 'No response'}")
        
        # Test POST comment (public endpoint)
        if hasattr(self, 'sample_news_id') and self.sample_news_id:
            new_comment = {
                "newsId": self.sample_news_id,
                "name": "Mehmet Özkan",
                "email": "mehmet@example.com",
                "content": "Bu habere çok güzel bir yorum."
            }
            
            response = self.make_request("POST", "comments", new_comment)
            if response and response.status_code == 201:
                data = response.json()
                if "id" in data and data["content"] == new_comment["content"]:
                    self.test_comment_id = data["id"]
                    self.log_result("Comments POST", True, f"Comment created with ID: {data['id']}")
                else:
                    self.log_result("Comments POST", False, "Missing ID or incorrect data in response")
            else:
                self.log_result("Comments POST", False, f"Status: {response.status_code if response else 'No response'}")
        
        # Test GET comments for specific news
        if hasattr(self, 'sample_news_id') and self.sample_news_id:
            response = self.make_request("GET", f"comments?newsId={self.sample_news_id}")
            if response and response.status_code == 200:
                comments = response.json()
                if isinstance(comments, list):
                    self.log_result("Comments GET by News", True, f"Retrieved {len(comments)} comments for news")
                else:
                    self.log_result("Comments GET by News", False, "Response is not a list")
            else:
                self.log_result("Comments GET by News", False, f"Status: {response.status_code if response else 'No response'}")
    
    def test_stats_api(self):
        """Test stats API (requires authentication)"""
        print("\n📊 Testing Stats API...")
        
        if not self.auth_token:
            self.log_result("Stats API", False, "No auth token available")
            return
        
        response = self.make_request("GET", "stats")
        if response and response.status_code == 200:
            data = response.json()
            required_fields = ["newsCount", "categoryCount", "authorCount", "commentCount"]
            if all(field in data for field in required_fields):
                self.log_result("Stats API", True, f"Stats retrieved: {data['newsCount']} news, {data['categoryCount']} categories")
            else:
                self.log_result("Stats API", False, f"Missing required fields. Got: {list(data.keys())}")
        else:
            self.log_result("Stats API", False, f"Status: {response.status_code if response else 'No response'}")
    
    def test_livestreams_api(self):
        """Test live streams CRUD operations"""
        print("\n📺 Testing Live Streams API...")
        
        # Test GET livestreams
        response = self.make_request("GET", "livestreams")
        if response and response.status_code == 200:
            streams = response.json()
            if isinstance(streams, list):
                self.log_result("LiveStreams GET", True, f"Retrieved {len(streams)} live streams")
            else:
                self.log_result("LiveStreams GET", False, "Response is not a list")
        else:
            self.log_result("LiveStreams GET", False, f"Status: {response.status_code if response else 'No response'}")
        
        # Test POST livestream (requires auth)
        if self.auth_token:
            new_stream = {
                "title": "Canlı Yayın Test",
                "description": "Test canlı yayını açıklaması",
                "youtubeUrl": "https://youtube.com/watch?v=test123",
                "isActive": True,
                "scheduledAt": (datetime.now() + timedelta(hours=1)).isoformat()
            }
            
            response = self.make_request("POST", "livestreams", new_stream)
            if response and response.status_code == 201:
                data = response.json()
                if "id" in data and data["title"] == new_stream["title"]:
                    self.test_stream_id = data["id"]
                    self.log_result("LiveStreams POST", True, f"Stream created with ID: {data['id']}")
                else:
                    self.log_result("LiveStreams POST", False, "Missing ID or incorrect data in response")
            else:
                self.log_result("LiveStreams POST", False, f"Status: {response.status_code if response else 'No response'}")
    
    def test_horoscopes_api(self):
        """Test horoscopes CRUD operations"""
        print("\n🔮 Testing Horoscopes API...")
        
        # Test GET horoscopes for today
        response = self.make_request("GET", "horoscopes")
        if response and response.status_code == 200:
            horoscopes = response.json()
            if isinstance(horoscopes, list):
                self.log_result("Horoscopes GET", True, f"Retrieved {len(horoscopes)} horoscopes")
            else:
                self.log_result("Horoscopes GET", False, "Response is not a list")
        else:
            self.log_result("Horoscopes GET", False, f"Status: {response.status_code if response else 'No response'}")
        
        # Test GET horoscope for specific sign
        response = self.make_request("GET", "horoscopes/koc")
        if response and response.status_code == 200:
            horoscope = response.json()
            if "zodiacSign" in horoscope and horoscope["zodiacSign"] == "koc":
                self.log_result("Horoscopes GET Single", True, f"Retrieved horoscope for {horoscope['zodiacSign']}")
            else:
                self.log_result("Horoscopes GET Single", False, "Incorrect horoscope data")
        else:
            self.log_result("Horoscopes GET Single", False, f"Status: {response.status_code if response else 'No response'}")
        
        # Test POST horoscope (requires auth)
        if self.auth_token:
            new_horoscope = {
                "zodiacSign": "aslan",
                "date": datetime.now().isoformat(),
                "content": {
                    "general": "Bugün sizin için güzel bir gün olacak.",
                    "love": "Aşk hayatınızda olumlu gelişmeler var.",
                    "career": "İş hayatında başarılı olacaksınız.",
                    "health": "Sağlığınıza dikkat edin.",
                    "finance": "Mali durumunuz iyi.",
                    "luckyNumbers": [7, 14, 21],
                    "luckyColors": ["kırmızı", "altın"]
                }
            }
            
            response = self.make_request("POST", "horoscopes", new_horoscope)
            if response and response.status_code == 201:
                data = response.json()
                if "id" in data and data["zodiacSign"] == new_horoscope["zodiacSign"]:
                    self.test_horoscope_id = data["id"]
                    self.log_result("Horoscopes POST", True, f"Horoscope created with ID: {data['id']}")
                else:
                    self.log_result("Horoscopes POST", False, "Missing ID or incorrect data in response")
            else:
                self.log_result("Horoscopes POST", False, f"Status: {response.status_code if response else 'No response'}")
    
    def test_error_handling(self):
        """Test error handling for various scenarios"""
        print("\n⚠️ Testing Error Handling...")
        
        # Test 404 for non-existent endpoints
        response = self.make_request("GET", "nonexistent")
        if response and response.status_code == 404:
            self.log_result("Error Handling 404", True, "Correctly returned 404 for non-existent endpoint")
        else:
            self.log_result("Error Handling 404", False, f"Expected 404, got {response.status_code if response else 'No response'}")
        
        # Test unauthorized access to protected endpoints
        old_token = self.auth_token
        self.auth_token = None
        
        response = self.make_request("GET", "stats")
        if response and response.status_code == 401:
            self.log_result("Error Handling Unauthorized", True, "Correctly returned 401 for unauthorized access")
        else:
            self.log_result("Error Handling Unauthorized", False, f"Expected 401, got {response.status_code if response else 'No response'}")
        
        self.auth_token = old_token
        
        # Test invalid data for POST requests
        if self.auth_token:
            invalid_category = {"name": ""}  # Empty name should fail
            response = self.make_request("POST", "categories", invalid_category)
            if response and response.status_code >= 400:
                self.log_result("Error Handling Invalid Data", True, f"Correctly rejected invalid data with status {response.status_code}")
            else:
                self.log_result("Error Handling Invalid Data", False, f"Expected error status, got {response.status_code if response else 'No response'}")
    
    def run_all_tests(self):
        """Run all backend API tests"""
        print("🚀 Starting Comprehensive Backend API Testing for Turkish News Platform 'Değişim'")
        print(f"Base URL: {self.base_url}")
        print("=" * 80)
        
        # Run tests in priority order
        self.test_authentication()
        self.test_categories_api()
        self.test_authors_api()
        self.test_news_api()
        self.test_comments_api()
        self.test_stats_api()
        self.test_livestreams_api()
        self.test_horoscopes_api()
        self.test_error_handling()
        
        # Print summary
        print("\n" + "=" * 80)
        print("📋 TEST SUMMARY")
        print("=" * 80)
        print(f"✅ Passed: {self.test_results['passed']}")
        print(f"❌ Failed: {self.test_results['failed']}")
        print(f"📊 Total: {self.test_results['passed'] + self.test_results['failed']}")
        
        if self.test_results['errors']:
            print("\n🔍 FAILED TESTS:")
            for error in self.test_results['errors']:
                print(f"   • {error}")
        
        success_rate = (self.test_results['passed'] / (self.test_results['passed'] + self.test_results['failed'])) * 100
        print(f"\n🎯 Success Rate: {success_rate:.1f}%")
        
        if success_rate >= 90:
            print("🎉 Excellent! Backend APIs are working very well.")
        elif success_rate >= 75:
            print("👍 Good! Most backend APIs are working correctly.")
        elif success_rate >= 50:
            print("⚠️ Warning! Several backend APIs have issues.")
        else:
            print("🚨 Critical! Many backend APIs are failing.")
        
        return self.test_results

if __name__ == "__main__":
    tester = NewsAPITester()
    results = tester.run_all_tests()
    
    # Exit with appropriate code
    if results['failed'] == 0:
        sys.exit(0)
    else:
        sys.exit(1)