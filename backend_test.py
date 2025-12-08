import requests
import sys
import time
from datetime import datetime

class ExpressAnimateAPITester:
    def __init__(self, base_url="https://animate-express-1.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []
        self.passed_tests = []

    def run_test(self, name, method, endpoint, expected_status, data=None, timeout=30):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=timeout)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=timeout)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                self.passed_tests.append(name)
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {str(response_data)[:200]}...")
                except:
                    print(f"   Response: {response.text[:200]}...")
            else:
                self.failed_tests.append({
                    "test": name,
                    "expected": expected_status,
                    "actual": response.status_code,
                    "response": response.text[:500]
                })
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")

            return success, response.json() if success and response.text else {}

        except Exception as e:
            self.failed_tests.append({
                "test": name,
                "error": str(e)
            })
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test API root endpoint"""
        return self.run_test("API Root", "GET", "", 200)

    def test_generate_video(self):
        """Test video generation endpoint"""
        test_data = {
            "prompt": "A cat playing piano",
            "duration": 4,
            "size": "1280x720",
            "voice": "alloy",
            "model": "sora-2"
        }
        
        success, response = self.run_test(
            "Generate Video",
            "POST",
            "generate",
            200,
            data=test_data
        )
        
        if success and 'id' in response:
            print(f"   Video ID: {response['id']}")
            return response['id']
        return None

    def test_get_videos(self):
        """Test get all videos endpoint"""
        return self.run_test("Get All Videos", "GET", "videos", 200)

    def test_get_video_by_id(self, video_id):
        """Test get specific video by ID"""
        if not video_id:
            print("⚠️  Skipping video by ID test - no video ID available")
            return False
        
        return self.run_test(f"Get Video {video_id}", "GET", f"videos/{video_id}", 200)

    def test_video_status_polling(self, video_id, max_polls=5):
        """Test video status polling"""
        if not video_id:
            print("⚠️  Skipping status polling - no video ID available")
            return False
            
        print(f"\n🔄 Polling video status for {video_id}...")
        
        for i in range(max_polls):
            success, response = self.run_test(
                f"Poll Status {i+1}/{max_polls}",
                "GET",
                f"videos/{video_id}",
                200
            )
            
            if success and 'status' in response:
                status = response['status']
                print(f"   Status: {status}")
                
                if status == 'completed':
                    print("✅ Video generation completed!")
                    return True
                elif status == 'failed':
                    print(f"❌ Video generation failed: {response.get('error_message', 'Unknown error')}")
                    return False
                elif status in ['pending', 'processing']:
                    print(f"   Still {status}, waiting...")
                    time.sleep(10)  # Wait 10 seconds between polls
                else:
                    print(f"   Unknown status: {status}")
            else:
                print("   Failed to get status")
                break
                
        print("⚠️  Polling timeout - video may still be processing")
        return False

def main():
    print("🚀 Starting Express Animate API Tests")
    print("=" * 50)
    
    # Setup
    tester = ExpressAnimateAPITester()
    video_id = None

    # Test API root
    tester.test_root_endpoint()

    # Test video generation
    video_id = tester.test_generate_video()

    # Test get all videos
    tester.test_get_videos()

    # Test get video by ID
    if video_id:
        tester.test_get_video_by_id(video_id)
        
        # Test status polling (limited to avoid long waits)
        tester.test_video_status_polling(video_id, max_polls=3)

    # Print results
    print("\n" + "=" * 50)
    print("📊 TEST RESULTS")
    print("=" * 50)
    print(f"Tests passed: {tester.tests_passed}/{tester.tests_run}")
    
    if tester.passed_tests:
        print(f"\n✅ Passed tests:")
        for test in tester.passed_tests:
            print(f"   - {test}")
    
    if tester.failed_tests:
        print(f"\n❌ Failed tests:")
        for test in tester.failed_tests:
            print(f"   - {test}")
    
    success_rate = (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0
    print(f"\nSuccess Rate: {success_rate:.1f}%")
    
    return 0 if tester.tests_passed == tester.tests_run else 1

if __name__ == "__main__":
    sys.exit(main())