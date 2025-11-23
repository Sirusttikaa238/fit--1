import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Home, LogIn, UserPlus, BarChart3, LogOut, CheckCircle, Activity } from "lucide-react";
import { checkApplicationStatus } from "@/utils/statusCheck";
import { useState } from "react";

const TestRoutes = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [statusResults, setStatusResults] = useState<any[]>([]);

  const handleLogout = () => {
    logout();
    toast({
      title: "Logged Out Successfully",
      description: "You have been logged out.",
    });
    navigate('/');
  };

  const handleStatusCheck = () => {
    const results = checkApplicationStatus();
    setStatusResults(results);
    toast({
      title: "Status Check Complete",
      description: `Found ${results.filter(r => r.status === 'working').length} working features`,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-glow">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Route Testing Dashboard
          </CardTitle>
          <p className="text-muted-foreground">Test all application routes and functionality</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Authentication Status */}
          <div className="bg-muted p-4 rounded-lg">
            <h3 className="font-semibold mb-2">Authentication Status</h3>
            <div className="flex items-center gap-2">
              {isAuthenticated ? (
                <>
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-green-600">Authenticated</span>
                  <span className="text-muted-foreground">- Welcome, {user?.fullName}!</span>
                </>
              ) : (
                <>
                  <div className="w-4 h-4 rounded-full bg-red-500" />
                  <span className="text-red-600">Not Authenticated</span>
                </>
              )}
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button asChild className="w-full">
              <Link to="/">
                <Home className="w-4 h-4 mr-2" />
                Home Page
              </Link>
            </Button>

            <Button asChild variant="outline" className="w-full">
              <Link to="/login">
                <LogIn className="w-4 h-4 mr-2" />
                Login Page
              </Link>
            </Button>

            <Button asChild variant="outline" className="w-full">
              <Link to="/signup">
                <UserPlus className="w-4 h-4 mr-2" />
                Signup Page
              </Link>
            </Button>

            <Button 
              asChild 
              variant="outline" 
              className="w-full"
              disabled={!isAuthenticated}
            >
              <Link to="/dashboard">
                <BarChart3 className="w-4 h-4 mr-2" />
                Dashboard
              </Link>
            </Button>
          </div>

          {/* Authentication Actions */}
          <div className="border-t pt-4">
            <h3 className="font-semibold mb-3">Authentication Actions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {isAuthenticated ? (
                <Button 
                  variant="destructive" 
                  className="w-full"
                  onClick={handleLogout}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              ) : (
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => navigate('/signup')}
                >
                  <UserPlus className="w-4 h-4 mr-2" />
                  Create Account
                </Button>
              )}
              
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => {
                  toast({
                    title: "Test Toast",
                    description: "This is a test notification to verify toast functionality.",
                  });
                }}
              >
                Test Toast Notification
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full"
                onClick={handleStatusCheck}
              >
                <Activity className="w-4 h-4 mr-2" />
                Run Status Check
              </Button>
            </div>
          </div>

          {/* Route Information */}
          <div className="bg-muted p-4 rounded-lg">
            <h3 className="font-semibold mb-2">Available Routes</h3>
            <div className="space-y-1 text-sm">
              <div><strong>/</strong> - Home/Landing Page</div>
              <div><strong>/login</strong> - Login Page</div>
              <div><strong>/signup</strong> - Registration Page</div>
              <div><strong>/dashboard</strong> - User Dashboard (Protected)</div>
              <div><strong>/test</strong> - This Test Page</div>
            </div>
          </div>

          {/* Current User Info */}
          {isAuthenticated && user && (
            <div className="bg-muted p-4 rounded-lg">
              <h3 className="font-semibold mb-2">Current User Information</h3>
              <div className="space-y-1 text-sm">
                <div><strong>Name:</strong> {user.fullName}</div>
                <div><strong>Email:</strong> {user.email}</div>
                <div><strong>Member Since:</strong> {new Date(user.createdAt).toLocaleDateString()}</div>
                <div><strong>User ID:</strong> {user.id}</div>
              </div>
            </div>
          )}

          {/* Status Check Results */}
          {statusResults.length > 0 && (
            <div className="bg-muted p-4 rounded-lg">
              <h3 className="font-semibold mb-2">Application Status</h3>
              <div className="space-y-2">
                {statusResults.map((result, index) => (
                  <div key={index} className="flex items-center gap-2">
                    {result.status === 'working' ? (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    ) : result.status === 'warning' ? (
                      <div className="w-4 h-4 rounded-full bg-yellow-500" />
                    ) : (
                      <div className="w-4 h-4 rounded-full bg-red-500" />
                    )}
                    <span className="text-sm">
                      <strong>{result.feature}:</strong> {result.message}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default TestRoutes; 