import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { ArrowLeft, TrendingUp, Calendar, Target, Activity, BarChart3, LineChart, PieChart, Award, Flame, Clock, Dumbbell } from "lucide-react";
import { Label } from "@/components/ui/label";

interface Workout {
  id: string;
  name: string;
  type: string;
  duration: string;
  caloriesBurned: number;
  exercises: any[];
  date: string;
  createdAt: string;
}

interface Goal {
  id: string;
  title: string;
  description: string;
  targetValue: number;
  currentValue: number;
  unit: string;
  deadline: string;
  isCompleted: boolean;
  createdAt: string;
}

const Progress = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [timeRange, setTimeRange] = useState("30"); // days
  const [selectedMetric, setSelectedMetric] = useState("workouts");

  // Load data from localStorage
  useEffect(() => {
    try {
      const storedWorkouts = localStorage.getItem('workout_sessions');
      const storedGoals = localStorage.getItem('goals');
      
      if (storedWorkouts) {
        setWorkouts(JSON.parse(storedWorkouts));
      }
      
      if (storedGoals) {
        setGoals(JSON.parse(storedGoals));
      }
    } catch (error) {
      console.error('Error loading progress data:', error);
    }
  }, []);

  // Calculate filtered data based on time range
  const getFilteredData = () => {
    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - parseInt(timeRange));
    
    const filteredWorkouts = workouts.filter(workout => 
      new Date(workout.date) >= daysAgo
    );
    
    const filteredGoals = goals.filter(goal => 
      new Date(goal.createdAt) >= daysAgo
    );
    
    return { filteredWorkouts, filteredGoals };
  };

  const { filteredWorkouts, filteredGoals } = getFilteredData();

  // Calculate statistics
  const calculateStats = () => {
    const totalWorkouts = filteredWorkouts.length;
    const totalGoals = filteredGoals.length;
    const completedGoals = filteredGoals.filter(goal => goal.isCompleted).length;
    const totalExercises = filteredWorkouts.reduce((sum, workout) => sum + workout.exercises.length, 0);
    const totalDuration = filteredWorkouts.reduce((sum, workout) => sum + workout.duration, 0);
    
    // Calculate workout frequency
    const workoutFrequency = totalWorkouts / (parseInt(timeRange) / 7); // workouts per week
    
    // Calculate goal completion rate
    const goalCompletionRate = totalGoals > 0 ? (completedGoals / totalGoals) * 100 : 0;
    
    // Calculate average workout duration
    const avgWorkoutDuration = totalWorkouts > 0 ? totalDuration / totalWorkouts : 0;
    
    return {
      totalWorkouts,
      totalGoals,
      completedGoals,
      totalExercises,
      totalDuration,
      workoutFrequency,
      goalCompletionRate,
      avgWorkoutDuration
    };
  };

  const stats = calculateStats();

  // Get workout type distribution
  const getWorkoutTypeDistribution = () => {
    const distribution: { [key: string]: number } = {};
    filteredWorkouts.forEach(workout => {
      distribution[workout.type] = (distribution[workout.type] || 0) + 1;
    });
    return distribution;
  };

  // Get weekly workout trend
  const getWeeklyTrend = () => {
    const weeks: { [key: string]: number } = {};
    const now = new Date();
    
    for (let i = 0; i < parseInt(timeRange); i += 7) {
      const weekStart = new Date(now);
      weekStart.setDate(weekStart.getDate() - i);
      const weekKey = weekStart.toISOString().split('T')[0].substring(0, 7); // YYYY-MM
      weeks[weekKey] = 0;
    }
    
    filteredWorkouts.forEach(workout => {
      const workoutDate = new Date(workout.date);
      const weekKey = workoutDate.toISOString().split('T')[0].substring(0, 7);
      if (weeks[weekKey] !== undefined) {
        weeks[weekKey]++;
      }
    });
    
    return weeks;
  };

  const workoutTypeDistribution = getWorkoutTypeDistribution();
  const weeklyTrend = getWeeklyTrend();

  // Get recent achievements
  const getRecentAchievements = () => {
    const achievements = [];
    
    if (stats.totalWorkouts >= 5) {
      achievements.push({
        title: "Workout Warrior",
        description: "Completed 5+ workouts",
        icon: "🏋️",
        achieved: true
      });
    }
    
    if (stats.workoutFrequency >= 3) {
      achievements.push({
        title: "Consistency King",
        description: "3+ workouts per week",
        icon: "🔥",
        achieved: true
      });
    }
    
    if (stats.goalCompletionRate >= 80) {
      achievements.push({
        title: "Goal Crusher",
        description: "80%+ goal completion rate",
        icon: "🎯",
        achieved: true
      });
    }
    
    if (stats.totalExercises >= 20) {
      achievements.push({
        title: "Exercise Explorer",
        description: "Tried 20+ different exercises",
        icon: "💪",
        achieved: true
      });
    }
    
    return achievements;
  };

  const achievements = getRecentAchievements();

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-mild-soft">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={() => navigate('/dashboard')}
                className="text-gray-700 hover:bg-gray-100"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
                              <div>
                  <h1 className="text-xl font-bold text-black">Progress Tracking</h1>
                  <p className="text-mild-medium text-black text-sm">Monitor your fitness journey</p>
                </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <div className="mb-8">
          <Card className="card-mild border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-mild-dark ">Time Range</Label>
                  <Select value={timeRange} onValueChange={setTimeRange}>
                    <SelectTrigger className="bg-white/80 border-gray-300 text-black focus:border-gray-400 focus:ring-gray-400">

                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7">Last 7 days</SelectItem>
                      <SelectItem value="30">Last 30 days</SelectItem>
                      <SelectItem value="90">Last 3 months</SelectItem>
                      <SelectItem value="365">Last year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-mild-dark">Focus Area</Label>
                  <Select value={selectedMetric} onValueChange={setSelectedMetric}>
                    <SelectTrigger className="bg-white/80 border-gray-300 text-black focus:border-gray-400 focus:ring-gray-400">

                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="workouts">Workouts</SelectItem>
                      <SelectItem value="goals">Goals</SelectItem>
                      <SelectItem value="overview">Overview</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="card-mild border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-mild-medium">Total Workouts</p>
                  <p className="text-2xl font-bold text-mild-dark">{stats.totalWorkouts}</p>
                </div>
                <div className="p-3 bg-gradient-mild-warm rounded-full">
                  <Dumbbell className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-mild border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-mild-medium">Workout Frequency</p>
                  <p className="text-2xl font-bold text-mild-dark">{stats.workoutFrequency.toFixed(1)}/week</p>
                </div>
                <div className="p-3 bg-gradient-mild-cool rounded-full">
                  <Activity className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-mild border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-mild-medium">Avg Duration</p>
                  <p className="text-2xl font-bold text-mild-dark">{stats.avgWorkoutDuration.toFixed(0)}min</p>
                </div>
                <div className="p-3 bg-gradient-mild-soft rounded-full">
                  <Clock className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-mild border-0 shadow-lg hover:shadow-xl transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-mild-medium">Goal Completion</p>
                  <p className="text-2xl font-bold text-mild-dark">{stats.goalCompletionRate.toFixed(0)}%</p>
                </div>
                <div className="p-3 bg-gradient-mild-warm rounded-full">
                  <Target className="w-6 h-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts and Data */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Workout Type Distribution */}
          <Card className="card-mild border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-mild-dark">Workout Type Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              {Object.keys(workoutTypeDistribution).length === 0 ? (
                <div className="text-center py-8">
                  <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-mild-medium">No workout data available</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {Object.entries(workoutTypeDistribution).map(([type, count]) => (
                    <div key={type} className="flex items-center justify-between">
                      <span className="text-mild-dark">{type}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-gradient-mild-warm h-2 rounded-full" 
                            style={{ width: `${(count / stats.totalWorkouts) * 100}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-mild-medium w-8 text-right">{count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Weekly Trend */}
          <Card className="card-mild border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-mild-dark">Weekly Workout Trend</CardTitle>
            </CardHeader>
            <CardContent>
              {Object.keys(weeklyTrend).length === 0 ? (
                <div className="text-center py-8">
                  <LineChart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-mild-medium">No trend data available</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {Object.entries(weeklyTrend).map(([week, count]) => (
                    <div key={week} className="flex items-center justify-between">
                      <span className="text-mild-dark">{week}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-gradient-mild-cool h-2 rounded-full" 
                            style={{ width: `${Math.min((count / Math.max(...Object.values(weeklyTrend))) * 100, 100)}%` }}
                          ></div>
                        </div>
                        <span className="text-sm text-mild-medium w-8 text-right">{count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Achievements */}
        <Card className="card-mild border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-mild-dark">Recent Achievements</CardTitle>
          </CardHeader>
          <CardContent>
            {achievements.length === 0 ? (
              <div className="text-center py-8">
                <Award className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-mild-medium">Keep working out to earn achievements!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {achievements.map((achievement, index) => (
                  <div key={index} className="text-center p-4 bg-gradient-mild-soft rounded-lg">
                    <div className="text-3xl mb-2">{achievement.icon}</div>
                    <h3 className="font-semibold text-mild-dark mb-1">{achievement.title}</h3>
                    <p className="text-sm text-mild-medium">{achievement.description}</p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Debug Output - only visible in development */}
        <div className="mt-12 p-4 bg-yellow-50 border border-yellow-300 rounded-lg text-xs text-yellow-900">
          <strong>Debug Info:</strong>
          <div><b>Raw Workouts:</b> <pre>{JSON.stringify(workouts, null, 2)}</pre></div>
          <div><b>Raw Goals:</b> <pre>{JSON.stringify(goals, null, 2)}</pre></div>
        </div>
      </main>
    </div>
  );
};

export default Progress; 