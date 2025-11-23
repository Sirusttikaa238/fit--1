// Test script to verify backend functionality
import fetch from 'node-fetch';

const API_BASE_URL = 'http://localhost:5000';

async function testBackend() {
  try {
    console.log('🔍 Testing backend connectivity...');
    
    // Test 1: Health check
    console.log('\n1. Testing health endpoint...');
    const healthResponse = await fetch(`${API_BASE_URL}/health`);
    const healthData = await healthResponse.json();
    console.log('✅ Health check:', healthData.message);
    
    // Test 2: Test signup
    console.log('\n2. Testing user signup...');
    const signupData = {
      username: 'testuser' + Date.now(),
      email: `test${Date.now()}@example.com`,
      password: 'TestPassword123',
      fullName: 'Test User'
    };
    
    const signupResponse = await fetch(`${API_BASE_URL}/api/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(signupData)
    });
    
    const signupResult = await signupResponse.json();
    
    if (signupResult.success) {
      console.log('✅ User signup successful');
      const token = signupResult.data.token;
      const userId = signupResult.data.user.id;
      
      // Test 3: Test workout creation
      console.log('\n3. Testing workout creation...');
      const workoutData = {
        name: 'Test Workout',
        type: 'strength-training',
        duration: 45,
        caloriesBurned: 300,
        intensity: 'moderate',
        date: new Date().toISOString(),
        notes: 'Test workout from backend test'
      };
      
      const workoutResponse = await fetch(`${API_BASE_URL}/api/workouts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(workoutData)
      });
      
      const workoutResult = await workoutResponse.json();
      
      if (workoutResult.success) {
        console.log('✅ Workout creation successful');
        console.log('   Workout ID:', workoutResult.data.workout._id);
        
        // Test 4: Test workout retrieval
        console.log('\n4. Testing workout retrieval...');
        const getWorkoutsResponse = await fetch(`${API_BASE_URL}/api/workouts`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        const getWorkoutsResult = await getWorkoutsResponse.json();
        
        if (getWorkoutsResult.success && getWorkoutsResult.data.workouts.length > 0) {
          console.log('✅ Workout retrieval successful');
          console.log('   Found', getWorkoutsResult.data.workouts.length, 'workout(s)');
          console.log('   First workout:', getWorkoutsResult.data.workouts[0].name);
        } else {
          console.log('❌ Workout retrieval failed');
        }
      } else {
        console.log('❌ Workout creation failed:', workoutResult.message);
      }
    } else {
      console.log('❌ User signup failed:', signupResult.message);
    }
    
    console.log('\n🎉 Backend test completed!');
    
  } catch (error) {
    console.error('❌ Backend test failed:', error.message);
    console.log('\n💡 Make sure the backend server is running on port 5000');
    console.log('   Run: cd server && npm run dev');
  }
}

// Only run if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  testBackend();
}

export default testBackend;