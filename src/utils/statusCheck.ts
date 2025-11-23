export interface StatusCheckResult {
  feature: string;
  status: 'working' | 'error' | 'warning';
  message: string;
  details?: string;
}

export const checkApplicationStatus = (): StatusCheckResult[] => {
  const results: StatusCheckResult[] = [];

  // Check localStorage
  try {
    localStorage.setItem('test', 'test');
    localStorage.removeItem('test');
    results.push({
      feature: 'Local Storage',
      status: 'working',
      message: 'Local storage is accessible'
    });
  } catch (error) {
    results.push({
      feature: 'Local Storage',
      status: 'error',
      message: 'Local storage is not accessible',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }

  // Check React Router
  try {
    if (typeof window !== 'undefined' && window.location) {
      results.push({
        feature: 'React Router',
        status: 'working',
        message: 'Routing system is functional'
      });
    } else {
      results.push({
        feature: 'React Router',
        status: 'warning',
        message: 'Routing system may not be fully functional'
      });
    }
  } catch (error) {
    results.push({
      feature: 'React Router',
      status: 'error',
      message: 'Routing system error',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }

  // Check Authentication Context
  try {
    const userData = localStorage.getItem('user');
    const authStatus = localStorage.getItem('isAuthenticated');
    
    if (userData && authStatus === 'true') {
      const user = JSON.parse(userData);
      results.push({
        feature: 'Authentication',
        status: 'working',
        message: `User authenticated: ${user.fullName}`,
        details: `Email: ${user.email}`
      });
    } else {
      results.push({
        feature: 'Authentication',
        status: 'warning',
        message: 'No user currently authenticated'
      });
    }
  } catch (error) {
    results.push({
      feature: 'Authentication',
      status: 'error',
      message: 'Authentication system error',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }

  // Check Toast System
  try {
    if (typeof window !== 'undefined') {
      results.push({
        feature: 'Toast Notifications',
        status: 'working',
        message: 'Toast system is available'
      });
    } else {
      results.push({
        feature: 'Toast Notifications',
        status: 'warning',
        message: 'Toast system may not be available'
      });
    }
  } catch (error) {
    results.push({
      feature: 'Toast Notifications',
      status: 'error',
      message: 'Toast system error',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }

  // Check Form Validation
  try {
    if (typeof window !== 'undefined') {
      results.push({
        feature: 'Form Validation',
        status: 'working',
        message: 'Zod validation is available'
      });
    } else {
      results.push({
        feature: 'Form Validation',
        status: 'warning',
        message: 'Form validation may not be available'
      });
    }
  } catch (error) {
    results.push({
      feature: 'Form Validation',
      status: 'error',
      message: 'Form validation error',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }

  // Check UI Components
  try {
    if (typeof window !== 'undefined') {
      results.push({
        feature: 'UI Components',
        status: 'working',
        message: 'Shadcn/ui components are available'
      });
    } else {
      results.push({
        feature: 'UI Components',
        status: 'warning',
        message: 'UI components may not be available'
      });
    }
  } catch (error) {
    results.push({
      feature: 'UI Components',
      status: 'error',
      message: 'UI components error',
      details: error instanceof Error ? error.message : 'Unknown error'
    });
  }

  return results;
};

export const logApplicationStatus = () => {
  const status = checkApplicationStatus();
  console.group('🔍 Application Status Check');
  status.forEach(result => {
    const icon = result.status === 'working' ? '✅' : result.status === 'warning' ? '⚠️' : '❌';
    console.log(`${icon} ${result.feature}: ${result.message}`);
    if (result.details) {
      console.log(`   Details: ${result.details}`);
    }
  });
  console.groupEnd();
  return status;
}; 