import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff, Mail, Lock, ArrowLeft, Zap } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import Spline from '@splinetool/react-spline';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { apiService } = await import('../services/api');
      
      const response = await apiService.signin({
        email,
        password
      });

      if (response.success && response.data) {
        // Use the login function with user data and token
        login(response.data.user, response.data.token);
        
        toast({
          title: "Welcome back!",
          description: "Successfully logged in to your account.",
        });
        navigate('/dashboard');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      
      let errorMessage = "Please check your email and password and try again.";
      
      if (error.status === 0) {
        errorMessage = "Unable to connect to server. Please make sure the backend is running.";
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast({
        title: "Login failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-dark-animated flex items-center justify-center p-4 relative overflow-hidden">
      {/* Spline Animation Background */}
      <div className="absolute inset-0 w-full h-full z-0 pointer-events-none">
        <Spline scene="https://prod.spline.design/o9s28mIWaKA2pQ4n/scene.splinecode" />
      </div>
      <div className="w-full max-w-md relative z-10">
        {/* Back to Home */}
        <div className="mb-8 text-center">
          <Link 
            to="/" 
            className="inline-flex items-center text-dark-medium hover:text-dark-light transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>
        </div>

        {/* Login Card */}
        <Card className="card-dark border-0 glow-dark">
          <CardHeader className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto bg-gradient-dark rounded-full flex items-center justify-center glow-dark">
              <Zap className="w-8 h-8 text-dark-white" />
            </div>
            <div>
              <CardTitle className="text-3xl font-bold text-dark-light">
                Welcome Back
              </CardTitle>
              <CardDescription className="text-dark-medium text-lg mt-2">
                Sign in to continue your fitness journey
              </CardDescription>
            </div>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-dark-light text-base font-medium">
                  Email Address
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-dark-muted" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="pl-10 bg-white border-dark-accent-blue/30 text-gray-800 placeholder:text-gray-500 focus:border-dark-accent-blue focus:ring-dark-accent-blue/20"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-dark-light text-base font-medium">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-dark-muted" />
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                   className="pl-10 bg-white border-dark-accent-blue/30 text-gray-800 placeholder:text-gray-500 focus:border-dark-accent-blue focus:ring-dark-accent-blue/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-dark-muted hover:text-dark-light transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full btn-dark-warm text-lg py-6 glow-dark-warm"
              >
                {isLoading ? 'Signing In...' : 'Sign In'}
              </Button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-dark-medium">
                Don't have an account?{' '}
                <Link 
                  to="/signup" 
                  className="text-dark-light hover:text-dark-accent-blue font-semibold transition-colors"
                >
                  Sign up here
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Features Preview */}
        <div className="mt-8 grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-2 bg-gradient-dark rounded-full flex items-center justify-center glow-dark">
              <Zap className="w-6 h-6 text-dark-white" />
            </div>
            <p className="text-sm text-dark-medium">Smart Tracking</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-2 bg-gradient-dark-cool rounded-full flex items-center justify-center glow-dark-cool">
              <Zap className="w-6 h-6 text-dark-white" />
            </div>
            <p className="text-sm text-dark-medium">AI Insights</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-2 bg-gradient-dark-warm rounded-full flex items-center justify-center glow-dark-warm">
              <Zap className="w-6 h-6 text-dark-white" />
            </div>
            <p className="text-sm text-dark-medium">Progress</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;