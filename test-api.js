// Simple API test script
// Run with: node test-api.js

const API_BASE = 'http://localhost:5000';

async function testAPI() {
  console.log('🧪 Testing Fitness Tracker API...\n');

  try {
    // Test 1: Health Check
    console.log('1. Testing health endpoint...');
    const healthResponse = await fetch(`${API_BASE}/health`);
    const healthData = await healthResponse.json();
    console.log('✅ Health check:', healthData.message);
    console.log('   Environment:', healthData.environment);
    console.log('   Timestamp:', healthData.timestamp);
    console.log('');

    // Test 2: User Registration
    console.log('2. Testing user registration...');
    const testUser = {
      username: `testuser_${Date.now()}`,
      email: `test_${Date.now()}@example.com`,
      password: 'TestPass123',
      fullName: 'Test User'
    };

    const signupResponse = await fetch(`${API_BASE}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testUser)
    });

    if (signupResponse.ok) {
      const signupData = await signupResponse.json();
      console.log('✅ User registration successful');
      console.log('   User ID:', signupData.data.user.id);
      console.log('   Username:', signupData.data.user.username);
      console.log('   Email:', signupData.data.user.email);
      console.log('   Token received:', signupData.data.token ? 'Yes' : 'No');
      console.log('');

      // Test 3: Get User Data (Protected Route)
      console.log('3. Testing protected route...');
      const meResponse = await fetch(`${API_BASE}/api/auth/me`, {
        headers: { 
          'Authorization': `Bearer ${signupData.data.token}`,
          'Content-Type': 'application/json'
        }
      });

      if (meResponse.ok) {
        const meData = await meResponse.json();
        console.log('✅ Protected route access successful');
        console.log('   Retrieved user:', meData.data.user.fullName);
        console.log('');
      } else {
        const error = await meResponse.json();
        console.log('❌ Protected route failed:', error.message);
      }

      // Test 4: User Login
      console.log('4. Testing user login...');
      const loginResponse = await fetch(`${API_BASE}/api/auth/signin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: testUser.email,
          password: testUser.password
        })
      });

      if (loginResponse.ok) {
        const loginData = await loginResponse.json();
        console.log('✅ User login successful');
        console.log('   Welcome back:', loginData.data.user.fullName);
        console.log('   New token received:', loginData.data.token ? 'Yes' : 'No');
        console.log('');
      } else {
        const error = await loginResponse.json();
        console.log('❌ Login failed:', error.message);
      }

    } else {
      const error = await signupResponse.json();
      console.log('❌ User registration failed:', error.message);
      if (error.errors) {
        error.errors.forEach(err => {
          console.log(`   ${err.field}: ${err.message}`);
        });
      }
    }

    console.log('🎉 API testing completed!');

  } catch (error) {
    console.error('❌ API test failed:', error.message);
    console.log('\n💡 Make sure the backend server is running:');
    console.log('   cd server && npm run dev');
  }
}

// Run the test
testAPI();