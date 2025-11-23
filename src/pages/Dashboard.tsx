import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Target, 
  TrendingUp, 
  Calendar, 
  Dumbbell, 
  Apple, 
  Heart, 
  Zap, 
  ArrowRight,
  Clock,
  Star,
  Activity,
  Award,
  Users,
  Flame,
  AlertCircle,
  Droplet
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { apiService } from '../services/api';
import { useToast } from '@/hooks/use-toast';
import LogoutButton from '../components/LogoutButton';

// Lightweight BMI Card that reads onboardingData from localStorage
const BmiCard: React.FC = () => {
  const readData = () => {
    try {
      const raw = localStorage.getItem('onboardingData');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const [data, setData] = useState<any>(readData());
  const [heightUnit, setHeightUnit] = useState<'cm' | 'ft_in'>(data?.heightUnit || 'cm');
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lbs'>(data?.weightUnit || 'kg');
  const [heightCm, setHeightCm] = useState<string>(data?.heightCm || '');
  const [heightFeet, setHeightFeet] = useState<string>(data?.heightFeet || '');
  const [heightInches, setHeightInches] = useState<string>(data?.heightInches || '');
  const [weightKg, setWeightKg] = useState<string>(data?.weightKg || '');
  const [weightLbs, setWeightLbs] = useState<string>(data?.weight || '');
  const [bmi, setBmi] = useState<number | null>(data?.bmi ?? null);

  const toCmFromFtIn = (feet: string, inches: string) => {
    const f = parseFloat(feet || '0');
    const i = parseFloat(inches || '0');
    if (isNaN(f) && isNaN(i)) return '';
    return (((f * 12) + i) * 2.54).toFixed(1);
  };

  const toKgFromLbs = (lbsStr: string) => {
    const lbs = parseFloat(lbsStr || '0');
    if (isNaN(lbs)) return '';
    return (lbs * 0.45359237).toFixed(1);
  };

  const calcBmi = (cmStr: string, kgStr: string) => {
    const cm = parseFloat(cmStr);
    const kg = parseFloat(kgStr);
    if (!cm || !kg) return null;
    const m = cm / 100;
    return parseFloat((kg / (m * m)).toFixed(1));
  };

  const bmiCategory = (bmi: number | null) => {
    if (bmi == null) return '';
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Normal';
    if (bmi < 30) return 'Overweight';
    return 'Obese';
  };

  const persist = (next: any) => {
    localStorage.setItem('onboardingData', JSON.stringify(next));
    setData(next);
  };

  // recompute BMI whenever height/weight change
  useEffect(() => {
    const cm = heightUnit === 'cm' ? heightCm : toCmFromFtIn(heightFeet, heightInches) || '';
    const kg = weightUnit === 'kg' ? weightKg : toKgFromLbs(weightLbs) || '';
    const nextBmi = calcBmi(cm, kg);
    setBmi(nextBmi);
  }, [heightUnit, weightUnit, heightCm, heightFeet, heightInches, weightKg, weightLbs]);

  const handleSave = () => {
    const cm = heightUnit === 'cm' ? heightCm : toCmFromFtIn(heightFeet, heightInches) || '';
    const kg = weightUnit === 'kg' ? weightKg : toKgFromLbs(weightLbs) || '';
    const next = {
      ...data,
      heightUnit,
      weightUnit,
      heightCm: cm,
      weightKg: kg,
      heightFeet,
      heightInches,
      weight: weightLbs, // keep legacy
      bmi,
    };
    persist(next);
  };

  return (
    <div className="mb-8">
      <Card className="card-dark border-0 glow-dark-green">
        <CardHeader>
          <CardTitle className="text-white text-2xl flex items-center">
            <Heart className="w-6 h-6 mr-2" />
            BMI
          </CardTitle>
          <CardDescription className="text-gray-300">
            View and update your BMI at any time
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            {/* Height */}
            <div>
              <label className="block text-gray-300 mb-2">Height</label>
              <div className="flex items-center gap-2">
                <select
                  className="bg-gray-800
 border border-dark-accent-blue/20 rounded px-2 py-2 text-white"
                  value={heightUnit}
                  onChange={(e) => setHeightUnit(e.target.value as 'cm' | 'ft_in')}
                >
                  <option value="cm">cm</option>
                  <option value="ft_in">ft + in</option>
                </select>
                {heightUnit === 'cm' ? (
                  <input
                    type="number"
                    className="bg-gray-800
 border border-dark-accent-blue/20 rounded px-3 py-2 text-white w-full"
                    placeholder="Height (cm)"
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                  />
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="number"
                      className="bg-gray-800
 border border-dark-accent-blue/20 rounded px-3 py-2 text-white w-24"
                      placeholder="ft"
                      value={heightFeet}
                      onChange={(e) => setHeightFeet(e.target.value)}
                    />
                    <input
                      type="number"
                      className="bg-gray-800
 border border-dark-accent-blue/20 rounded px-3 py-2 text-white w-24"
                      placeholder="in"
                      value={heightInches}
                      onChange={(e) => setHeightInches(e.target.value)}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Weight */}
            <div>
              <label className="block text-gray-300 mb-2">Weight</label>
              <div className="flex items-center gap-2">
                <select
                  className="bg-gray-800
 border border-dark-accent-blue/20 rounded px-2 py-2 text-white"
                  value={weightUnit}
                  onChange={(e) => setWeightUnit(e.target.value as 'kg' | 'lbs')}
                >
                  <option value="kg">kg</option>
                  <option value="lbs">lbs</option>
                </select>
                {weightUnit === 'kg' ? (
                  <input
                    type="number"
                    className="bg-gray-800
 border border-dark-accent-blue/20 rounded px-3 py-2 text-white w-full"
                    placeholder="Weight (kg)"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                  />
                ) : (
                  <input
                    type="number"
                    className="bg-gray-800
 border border-dark-accent-blue/20 rounded px-3 py-2 text-white w-full"
                    placeholder="Weight (lbs)"
                    value={weightLbs}
                    onChange={(e) => setWeightLbs(e.target.value)}
                  />
                )}
              </div>
            </div>

            {/* BMI */}
            <div>
              <label className="block text-gray-300 mb-2">Your BMI</label>
              <div className="p-4 rounded-lg bg-dark-steel/40 border border-dark-accent-blue/20 text-white">
                {bmi ?? '-'} {bmi != null && (
                  <span className="ml-2 text-sm text-gray-300">({bmiCategory(bmi)})</span>
                )}
              </div>
            </div>
          </div>

          <div className="mt-4">
            <Button onClick={handleSave} className="bg-green-600 hover:bg-green-700">Save BMI</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Water Intake Tracker - persists to localStorage and resets daily
const WaterTracker: React.FC = () => {
  const LOCAL_KEY = 'waterIntake';
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

  type SavedWater = { date: string; count: number; goal: number };

  const readSaved = (): SavedWater => {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      if (!raw) return { date: today, count: 0, goal: 8 };
      const parsed = JSON.parse(raw) as SavedWater;
      if (parsed.date !== today) {
        return { date: today, count: 0, goal: parsed.goal ?? 8 };
      }
      return { date: parsed.date || today, count: parsed.count ?? 0, goal: parsed.goal ?? 8 };
    } catch {
      return { date: today, count: 0, goal: 8 };
    }
  };

  const initial = readSaved();
  const [date, setDate] = useState<string>(initial.date);
  const [count, setCount] = useState<number>(initial.count);
  const [goal, setGoal] = useState<number>(initial.goal);

  const persist = (next: SavedWater) => {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(next));
  };

  // Ensure date rollover if user keeps the tab open across days
  useEffect(() => {
    const interval = setInterval(() => {
      const current = new Date().toISOString().slice(0, 10);
      if (current !== date) {
        setDate(current);
        setCount(0);
        persist({ date: current, count: 0, goal });
      }
    }, 60 * 1000); // check every minute
    return () => clearInterval(interval);
  }, [date, goal]);

  useEffect(() => {
    persist({ date, count, goal });
  }, [date, count, goal]);

  const addGlass = () => setCount((c) => c + 1);
  const removeGlass = () => setCount((c) => Math.max(0, c - 1));
  const resetToday = () => {
    setCount(0);
    setDate(today);
    persist({ date: today, count: 0, goal });
  };

  const safeGoal = Math.max(1, goal || 1);
  const progressPct = Math.min(100, Math.round((count / safeGoal) * 100));

  // Render a simple row of droplet icons up to goal (capped for layout)
  const maxIcons = Math.min(safeGoal, 12);
  const filled = Math.min(count, maxIcons);

  return (
    <div className="mb-8">
      <Card className="card-dark border-0 glow-dark-cool">
        <CardHeader>
          <CardTitle className="text-white text-2xl flex items-center">
            <Droplet className="w-6 h-6 mr-2" />
            Daily Water Intake
          </CardTitle>
          <CardDescription className="text-gray-300">
            Track your glasses of water and hit your daily goal
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            {/* Left: Controls */}
            <div className="flex items-center gap-2 md:col-span-2">
              <Button onClick={removeGlass} variant="outline">- 1</Button>
              <Button onClick={addGlass} className="bg-blue-600 hover:bg-blue-700">+ 1 Glass</Button>
              <Button onClick={resetToday} variant="outline">Reset Today</Button>
              <div className="ml-auto flex items-center gap-2">
                <span className="text-gray-300 text-sm">Goal</span>
                <input
                  type="number"
                  min={1}
                  className="bg-gray-800 border border-dark-accent-blue/20 rounded px-3 py-2 text-white w-20"
                  value={goal}
                  onChange={(e) => setGoal(Math.max(1, parseInt(e.target.value || '1', 10)))}
                />
              </div>
            </div>

            {/* Right: Count */}
            <div className="text-right">
              <div className="text-white text-lg font-semibold">
                {count} / {safeGoal} glasses
              </div>
              <div className="text-gray-400 text-sm">Date: {date}</div>
            </div>
          </div>

          {/* Progress */}
          <div className="mt-4">
            <Progress value={progressPct} className="h-3 bg-gray-800" />
            <div className="flex items-center gap-1 mt-3 flex-wrap">
              {Array.from({ length: maxIcons }).map((_, i) => (
                <Droplet
                  key={i}
                  className={`w-5 h-5 ${i < filled ? 'text-blue-400' : 'text-gray-600'}`}
                />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

interface DashboardData {
  user: any;
  stats: {
    workoutsThisWeek: number;
    currentStreak: number;
    caloriesBurned: number;
    goalProgress: number;
    weeklyGoal: number;
    totalDurationThisWeek: number;
    averageWorkoutDuration: number;
  };
  nutrition: {
    todayCalories: number;
    todayWater: number;
    todayProtein: number;
    calorieTarget: number;
    calorieProgressPercentage: number;
    proteinTarget: number;
    waterTarget: number;
  };
  recentActivities: any[];
  progress: {
    latestEntry: any;
    latestWeight: any;
    mood: string;
    energyLevel: string;
    sleepHours: number;
  };
  reminders: {
    active: any[];
    overdue: any[];
    totalActive: number;
    totalOverdue: number;
  };
  insights: any[];
}

const Dashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load dashboard data
  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const response = await apiService.getDashboardData();
        
        if (response.success) {
          setDashboardData(response.data);
        } else {
          setError(response.message || 'Failed to load dashboard data');
        }
      } catch (error: any) {
        console.error('Dashboard data error:', error);
        setError(error.message || 'Failed to connect to server');
        toast({
          title: "Error Loading Dashboard",
          description: "Unable to load dashboard data. Please try again.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
    
    // Refresh data every 5 minutes
    const interval = setInterval(loadDashboardData, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [toast]);

  const quickActions = [
    { name: 'Log Workout', icon: Dumbbell, link: '/workouts', color: 'dark' },
    { name: 'Set Goals', icon: Target, link: '/goals', color: 'dark-warm' },
    { name: 'Track Progress', icon: TrendingUp, link: '/progress', color: 'dark-cool' },
    { name: 'View Plan', icon: Calendar, link: '/workout-plan', color: 'dark-green' }
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'workout': return Dumbbell;
      case 'meal': return Apple;
      case 'goal': return Target;
      default: return Activity;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'workout': return 'dark';
      case 'meal': return 'dark-warm';
      case 'goal': return 'dark-green';
      default: return 'dark-cool';
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-dark-animated p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-dark-animated p-4 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-white text-xl mb-2">Unable to Load Dashboard</h2>
          <p className="text-gray-300 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()} variant="outline">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  // No data state
  if (!dashboardData) {
    return (
      <div className="min-h-screen bg-gradient-dark-animated p-4 flex items-center justify-center">
        <div className="text-center">
          <p className="text-white text-lg">No dashboard data available</p>
        </div>
      </div>
    );
  }

  const { stats, nutrition, recentActivities, progress, reminders, insights } = dashboardData;

  return (
    <div className="min-h-screen bg-gradient-dark-animated p-4">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold mb-2 text-white">
              Welcome back, {user?.fullName || 'Fitness Enthusiast'}!
            </h1>
            <p className="text-xl text-gray-200">
              Let's crush your fitness goals today
            </p>
          </div>
          <LogoutButton />
        </div>

        {/* BMI Card */}
        <BmiCard />

        {/* Water Intake Tracker */}
        <WaterTracker />

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="card-dark border-0 glow-dark">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm font-medium">Workouts This Week</p>
                  <p className="text-3xl font-bold text-white">{stats.workoutsThisWeek}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-dark rounded-full flex items-center justify-center glow-dark">
                  <Dumbbell className="w-6 h-6 text-dark-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-dark border-0 glow-dark-warm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm font-medium">Current Streak</p>
                  <p className="text-3xl font-bold text-white">{stats.currentStreak} days</p>
                </div>
                <div className="w-12 h-12 bg-gradient-dark-warm rounded-full flex items-center justify-center glow-dark-warm">
                  <Zap className="w-6 h-6 text-dark-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-dark border-0 glow-dark-cool">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm font-medium">Calories Burned</p>
                  <p className="text-3xl font-bold text-white">{stats.caloriesBurned}</p>
                </div>
                <div className="w-12 h-12 bg-gradient-dark-cool rounded-full flex items-center justify-center glow-dark-cool">
                  <Flame className="w-6 h-6 text-dark-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-dark border-0 glow-dark-green">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm font-medium">Goal Progress</p>
                  <p className="text-3xl font-bold text-white">{stats.goalProgress}%</p>
                  <p className="text-xs text-gray-300 mt-1">
                    {stats.workoutsThisWeek}/{stats.weeklyGoal} workouts
                  </p>
                </div>
                <div className="w-12 h-12 bg-gradient-dark-soft rounded-full flex items-center justify-center glow-dark-green">
                  <Target className="w-6 h-6 text-dark-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <Card className="card-dark border-0 glow-dark">
              <CardHeader>
                <CardTitle className="text-white text-2xl flex items-center">
                  <Zap className="w-6 h-6 mr-2" />
                  Quick Actions
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Jump into your fitness routine
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {quickActions.map((action, index) => (
                  <Button
                    key={index}
                    asChild
                    variant="outline"
                    className={`w-full justify-start border-blue-400/30 text-white hover:bg-gray-700/80 hover:border-blue-400/50 transition-all duration-200`}
                  >
                    <Link to={action.link}>
                      <action.icon className="w-5 h-5 mr-3" />
                      {action.name}
                      <ArrowRight className="w-4 h-4 ml-auto" />
                    </Link>
                  </Button>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <div className="lg:col-span-2">
            <Card className="card-dark border-0 glow-dark-cool">
              <CardHeader>
                <CardTitle className="text-white text-2xl flex items-center">
                  <Activity className="w-6 h-6 mr-2" />
                  Recent Activity
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Your latest fitness activities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivities.map((activity) => {
                    const ActivityIcon = getActivityIcon(activity.type);
                    const colorClass = getActivityColor(activity.type);
                    
                    return (
                      <div key={activity.id} className="flex items-center space-x-4 p-4 bg-gray-800
 rounded-lg border border-dark-accent-blue/20">
                        <div className={`w-10 h-10 bg-gradient-${colorClass} rounded-full flex items-center justify-center`}>
                          <ActivityIcon className="w-5 h-5 text-dark-white" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-white">{activity.name}</h4>
                          <p className="text-sm text-gray-300">
                            {activity.duration && `${activity.duration} • `}
                            {activity.calories && `${activity.calories} calories • `}
                            {activity.description && `${activity.description} • `}
                            {activity.time}
                          </p>
                        </div>
                        <Badge className={`bg-gradient-${colorClass} text-dark-white border-0`}>
                          {activity.type}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Goal Progress */}
        <div className="mt-8">
          <Card className="card-dark border-0 glow-dark-warm">
            <CardHeader>
                              <CardTitle className="text-white text-2xl flex items-center">
                  <Target className="w-6 h-6 mr-2" />
                  Weekly Goal Progress
                </CardTitle>
                <CardDescription className="text-gray-300">
                  You're {stats.goalProgress}% of the way to your weekly goal
                </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-white font-medium">Workout Goal: {stats.weeklyGoal} workouts this week</span>
                  <span className="text-gray-300">{stats.workoutsThisWeek}/{stats.weeklyGoal} completed</span>
                </div>
                <Progress value={stats.goalProgress} className="h-3 bg-gray-800
">
                  <div className="h-full bg-gradient-dark-warm rounded-full transition-all duration-300" style={{ width: `${stats.goalProgress}%` }} />
                </Progress>
                <div className="flex items-center justify-between text-sm text-gray-300">
                  <span>
                    {stats.goalProgress >= 100 ? '🎉 Goal achieved!' : 
                     stats.goalProgress >= 80 ? 'Almost there! Keep going!' :
                     stats.goalProgress >= 60 ? 'Great progress! You\'re doing well!' :
                     'Keep going! You\'re doing great!'}
                  </span>
                  <span>{Math.max(0, stats.weeklyGoal - stats.workoutsThisWeek)} more to go</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Insights Section */}
        {insights && insights.length > 0 && (
          <div className="mt-8">
            <Card className="card-dark border-0 glow-dark-soft">
              <CardHeader>
                <CardTitle className="text-white text-2xl flex items-center">
                  <Star className="w-6 h-6 mr-2" />
                  Insights & Tips
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Personalized recommendations based on your activity
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {insights.map((insight, index) => (
                    <div key={index} className="flex items-start space-x-3 p-4 bg-dark-steel/40 rounded-lg border border-dark-accent-blue/20">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        insight.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                        insight.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-green-500/20 text-green-400'
                      }`}>
                        {insight.type === 'streak' ? <Zap className="w-4 h-4" /> :
                         insight.type === 'goal' ? <Target className="w-4 h-4" /> :
                         <Heart className="w-4 h-4" />}
                      </div>
                      <p className="text-gray-200 flex-1">{insight.message}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Reminders Section */}
        {reminders && (reminders.active.length > 0 || reminders.overdue.length > 0) && (
          <div className="mt-8">
            <Card className="card-dark border-0 glow-dark-cool">
              <CardHeader>
                <CardTitle className="text-white text-2xl flex items-center">
                  <Clock className="w-6 h-6 mr-2" />
                  Upcoming Reminders
                  {reminders.overdue.length > 0 && (
                    <Badge className="ml-2 bg-red-500/20 text-red-400 border-red-400/30">
                      {reminders.overdue.length} overdue
                    </Badge>
                  )}
                </CardTitle>
                <CardDescription className="text-gray-300">
                  Stay on track with your fitness goals
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {reminders.overdue.map((reminder) => (
                    <div key={reminder._id} className="flex items-center space-x-3 p-3 bg-red-500/10 rounded-lg border border-red-400/30">
                      <AlertCircle className="w-5 h-5 text-red-400" />
                      <div className="flex-1">
                        <p className="text-white font-medium">{reminder.title}</p>
                        <p className="text-sm text-red-300">Overdue</p>
                      </div>
                      <Badge className="bg-red-500/20 text-red-400 border-red-400/30">
                        {reminder.type}
                      </Badge>
                    </div>
                  ))}
                  {reminders.active.slice(0, 3).map((reminder) => (
                    <div key={reminder._id} className="flex items-center space-x-3 p-3 bg-dark-steel/40 rounded-lg border border-dark-accent-blue/20">
                      <Clock className="w-5 h-5 text-blue-400" />
                      <div className="flex-1">
                        <p className="text-white font-medium">{reminder.title}</p>
                        <p className="text-sm text-gray-300">
                          {new Date(reminder.scheduledTime).toLocaleString()}
                        </p>
                      </div>
                      <Badge className="bg-blue-500/20 text-blue-400 border-blue-400/30">
                        {reminder.type}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Coming Soon Features */}
        <div className="mt-8 grid md:grid-cols-3 gap-6">
          <Card className="card-dark border-0 glow-dark">
            <CardHeader>
                              <CardTitle className="text-white text-xl flex items-center">
                  <Award className="w-5 h-5 mr-2" />
                  Achievements
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-300 mb-4">
                  Unlock badges and rewards as you progress
                </p>
              <Badge className="bg-gradient-dark text-dark-white border-0">
                Coming Soon
              </Badge>
            </CardContent>
          </Card>

          <Card className="card-dark border-0 glow-dark-cool">
            <CardHeader>
                              <CardTitle className="text-white text-xl flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Community
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-300 mb-4">
                  Connect with other fitness enthusiasts
                </p>
              <Badge className="bg-gradient-dark-cool text-dark-white border-0">
                Coming Soon
              </Badge>
            </CardContent>
          </Card>

          <Card className="card-dark border-0 glow-dark-warm">
            <CardHeader>
                              <CardTitle className="text-white text-xl flex items-center">
                  <Star className="w-5 h-5 mr-2" />
                  Challenges
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-300 mb-4">
                  Join fitness challenges and competitions
                </p>
              <Badge className="bg-gradient-dark-warm text-dark-white border-0">
                Coming Soon
              </Badge>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard; 