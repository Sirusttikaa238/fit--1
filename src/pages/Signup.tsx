import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff, Mail, Lock, User, ArrowLeft, Zap, Heart } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import Spline from '@splinetool/react-spline';

const Signup = () => {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Frontend validation matching backend requirements
    const trimmedName = name.trim();
    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim();

    // Validate full name
    if (!trimmedName || trimmedName.length < 2 || trimmedName.length > 100) {
      toast({
        title: "Invalid full name",
        description: "Full name must be between 2 and 100 characters.",
        variant: "destructive",
      });
      return;
    }

    if (!/^[a-zA-Z\s]+$/.test(trimmedName)) {
      toast({
        title: "Invalid full name",
        description: "Full name can only contain letters and spaces.",
        variant: "destructive",
      });
      return;
    }

    // Validate username
    if (!trimmedUsername || trimmedUsername.length < 3 || trimmedUsername.length > 30) {
      toast({
        title: "Invalid username",
        description: "Username must be between 3 and 30 characters.",
        variant: "destructive",
      });
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(trimmedUsername)) {
      toast({
        title: "Invalid username",
        description: "Username can only contain letters, numbers, and underscores.",
        variant: "destructive",
      });
      return;
    }

    // Validate email
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      toast({
        title: "Invalid email",
        description: "Please provide a valid email address.",
        variant: "destructive",
      });
      return;
    }

    // Validate password
    if (password.length < 8) {
      toast({
        title: "Password too short",
        description: "Password must be at least 8 characters long.",
        variant: "destructive",
      });
      return;
    }

    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      toast({
        title: "Password requirements not met",
        description: "Password must contain at least one lowercase letter, one uppercase letter, and one number.",
        variant: "destructive",
      });
      return;
    }

    if (password !== confirmPassword) {
      toast({
        title: "Passwords don't match",
        description: "Please make sure your passwords match.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const { apiService } = await import('../services/api');
      
      const response = await apiService.signup({
        username: trimmedUsername,
        email: trimmedEmail,
        password,
        fullName: trimmedName
      });

      if (response.success && response.data) {
        // Use the login function with user data and token
        login(response.data.user, response.data.token);
        
        toast({
          title: "Account created!",
          description: "Welcome to Active Life Start! Let's get you set up.",
        });
        navigate('/onboarding');
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      
      let errorMessage = "Please try again with different credentials.";
      let errorTitle = "Signup failed";
      
      if (error.status === 0) {
        errorMessage = "Unable to connect to server. Please make sure the backend is running.";
        errorTitle = "Connection error";
      } else if (error.errors && error.errors.length > 0) {
        // Display field-specific errors
        const errorMessages = error.errors.map((err: any) => {
          const field = err.field.charAt(0).toUpperCase() + err.field.slice(1);
          return `${field}: ${err.message}`;
        });
        errorMessage = errorMessages.join('\n');
        errorTitle = "Validation failed";
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast({
        title: errorTitle,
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

        {/* Signup Card */}
        <Card className="card-dark border-0 glow-dark">
          <CardHeader className="text-center space-y-4">
            <div className="w-16 h-16 mx-auto bg-gradient-dark-warm rounded-full flex items-center justify-center glow-dark-warm">
              <Heart className="w-8 h-8 text-dark-white" />
            </div>
            <div>
              <CardTitle className="text-3xl font-bold text-dark-light">
                Join Active Life Start
              </CardTitle>
              <CardDescription className="text-dark-medium text-lg mt-2">
                Start your fitness journey today
              </CardDescription>
            </div>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-dark-light text-base font-medium">
                  Full Name
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-dark-muted" />
                 <Input
  id="name"
  type="text"
  placeholder="Full name (letters and spaces only)"
  value={name}
  onChange={(e) => setName(e.target.value)}
  required
  className="pl-10 bg-white border-dark-accent-blue/30 text-gray-800 placeholder:text-gray-500 focus:border-dark-accent-blue focus:ring-dark-accent-blue/20"
/>

                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="username" className="text-dark-light text-base font-medium">
                  Username
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-dark-muted" />
                  <Input
                    id="username"
                    type="text"
                    placeholder="Username (3-30 chars, letters, numbers, _)"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="pl-10 bg-white border-dark-accent-blue/30 text-gray-800 placeholder:text-gray-500 focus:border-dark-accent-blue focus:ring-dark-accent-blue/20"
                  />
                </div>
              </div>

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
                    placeholder="Password (min 8 chars, uppercase, lowercase, number)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={8}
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

              <div className="space-y-2">
                <Label htmlFor="confirmPassword" className="text-dark-light text-base font-medium">
                  Confirm Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-dark-muted" />
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={8}
                    className="pl-10 bg-white border-dark-accent-blue/30 text-gray-800 placeholder:text-gray-500 focus:border-dark-accent-blue focus:ring-dark-accent-blue/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-dark-muted hover:text-dark-light transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full btn-dark-warm text-lg py-6 glow-dark-warm"
              >
                {isLoading ? 'Creating Account...' : 'Create Account'}
              </Button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-dark-medium">
                Already have an account?{' '}
                <Link 
                  to="/login" 
                  className="text-dark-light hover:text-dark-accent-blue font-semibold transition-colors"
                >
                  Sign in here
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
            <p className="text-sm text-dark-medium">Smart Goals</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 mx-auto mb-2 bg-gradient-dark-cool rounded-full flex items-center justify-center glow-dark-cool">
              <Heart className="w-6 h-6 text-dark-white" />
            </div>
            <p className="text-sm text-dark-medium">Health Focus</p>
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

export default Signup;