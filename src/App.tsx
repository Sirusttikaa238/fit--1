import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import ErrorBoundary from "./components/ErrorBoundary";
import ProtectedRoute from "./components/ProtectedRoute";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import TestRoutes from "./pages/TestRoutes";
import SimpleTest from "./pages/SimpleTest";
import GoalSetting from "./pages/GoalSetting";
import WorkoutLog from "./pages/WorkoutLog";
import Workouts from "./pages/Workouts";
import Progress from "./pages/Progress";
import NotFound from "./pages/NotFound";
import Onboarding from "./pages/Onboarding";
import Recommendations from "./pages/Recommendations";
import WorkoutPlan from "./pages/WorkoutPlan";

const queryClient = new QueryClient();



const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Index />} />
    <Route 
      path="/login" 
      element={
        <ProtectedRoute requireAuth={false}>
          <Login />
        </ProtectedRoute>
      } 
    />
    <Route 
      path="/signup" 
      element={
        <ProtectedRoute requireAuth={false}>
          <Signup />
        </ProtectedRoute>
      } 
    />
    <Route 
      path="/dashboard" 
      element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      } 
    />
    <Route path="/test" element={<TestRoutes />} />
    <Route path="/simple" element={<SimpleTest />} />
    <Route 
      path="/goals" 
      element={
        <ProtectedRoute>
          <GoalSetting />
        </ProtectedRoute>
      } 
    />
    <Route 
      path="/workouts" 
      element={
        <ProtectedRoute>
          <Workouts />
        </ProtectedRoute>
      } 
    />
    <Route 
      path="/progress" 
      element={
        <ProtectedRoute>
          <Progress />
        </ProtectedRoute>
      } 
    />
    <Route 
      path="/onboarding" 
      element={
        <ProtectedRoute>
          <Onboarding />
        </ProtectedRoute>
      } 
    />
    <Route 
      path="/recommendations" 
      element={
        <ProtectedRoute>
          <Recommendations />
        </ProtectedRoute>
      } 
    />
    <Route 
      path="/workout-plan" 
      element={
        <ProtectedRoute>
          <WorkoutPlan />
        </ProtectedRoute>
      } 
    />
    {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
    <Route path="*" element={<NotFound />} />
  </Routes>
);

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
