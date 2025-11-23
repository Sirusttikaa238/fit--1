import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { apiService } from '@/services/api';
import WorkoutForm from '@/components/WorkoutForm';
import { 
  Dumbbell, 
  Calendar, 
  Clock, 
  Flame, 
  TrendingUp,
  AlertCircle,
  Plus,
  Filter
} from 'lucide-react';

interface Workout {
  _id: string;
  name: string;
  type: string;
  duration: number;
  caloriesBurned: number;
  intensity?: string;
  date: string;
  notes?: string;
  rating?: number;
}

const Workouts = () => {
  const { toast } = useToast();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [stats, setStats] = useState({
    totalWorkouts: 0,
    totalDuration: 0,
    totalCalories: 0,
    averageDuration: 0
  });

  const loadWorkouts = async () => {
    try {
      setLoading(true);
      setError(null);

      const [workoutsResponse, statsResponse] = await Promise.all([
        apiService.getWorkouts({ limit: 20 }),
        apiService.getWorkoutStats('month')
      ]);

      if (workoutsResponse.success) {
        setWorkouts(workoutsResponse.data.workouts);
      } else {
        throw new Error(workoutsResponse.message || 'Failed to load workouts');
      }

      if (statsResponse.success) {
        setStats(statsResponse.data.stats);
      }
    } catch (error: any) {
      console.error('Load workouts error:', error);
      setError(error.message || 'Failed to load workouts');
      toast({
        title: "Error Loading Workouts",
        description: "Unable to load your workouts. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkouts();
  }, []);

  const handleWorkoutCreated = () => {
    setShowForm(false);
    loadWorkouts(); // Refresh the list
  };

  const getWorkoutTypeColor = (type: string) => {
    const colors: { [key: string]: string } = {
      'strength-training': 'bg-red-500/20 text-red-400 border-red-400/30',
      'cardio': 'bg-blue-500/20 text-blue-400 border-blue-400/30',
      'hiit': 'bg-orange-500/20 text-orange-400 border-orange-400/30',
      'yoga': 'bg-green-500/20 text-green-400 border-green-400/30',
      'pilates': 'bg-purple-500/20 text-purple-400 border-purple-400/30',
      'running': 'bg-cyan-500/20 text-cyan-400 border-cyan-400/30',
      'cycling': 'bg-yellow-500/20 text-yellow-400 border-yellow-400/30',
      'swimming': 'bg-teal-500/20 text-teal-400 border-teal-400/30',
    };
    return colors[type] || 'bg-gray-500/20 text-gray-400 border-gray-400/30';
  };

  const getIntensityColor = (intensity?: string) => {
    const colors: { [key: string]: string } = {
      'low': 'bg-green-500/20 text-green-400',
      'moderate': 'bg-yellow-500/20 text-yellow-400',
      'high': 'bg-orange-500/20 text-orange-400',
      'very-high': 'bg-red-500/20 text-red-400',
    };
    return colors[intensity || ''] || 'bg-gray-500/20 text-gray-400';
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatType = (type: string) => {
    return type.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-dark-animated p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white text-lg">Loading your workouts...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-dark-animated p-4 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-white text-xl mb-2">Unable to Load Workouts</h2>
          <p className="text-gray-300 mb-4">{error}</p>
          <Button onClick={loadWorkouts} variant="outline">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-dark-animated p-4">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 flex justify-between items-start">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold mb-2 text-white">
              My Workouts
            </h1>
            <p className="text-xl text-gray-200">
              Track and manage your fitness sessions
            </p>
          </div>
          <Button
            onClick={() => setShowForm(!showForm)}
            className="bg-gradient-dark-warm text-dark-white border-0 hover:bg-gradient-dark-warm/80"
          >
            <Plus className="w-4 h-4 mr-2" />
            {showForm ? 'Cancel' : 'Log Workout'}
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="card-dark border-0 glow-dark">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm font-medium">Total Workouts</p>
                  <p className="text-3xl font-bold text-white">{stats.totalWorkouts}</p>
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
                  <p className="text-gray-300 text-sm font-medium">Total Duration</p>
                  <p className="text-3xl font-bold text-white">{Math.round(stats.totalDuration / 60)}h</p>
                </div>
                <div className="w-12 h-12 bg-gradient-dark-warm rounded-full flex items-center justify-center glow-dark-warm">
                  <Clock className="w-6 h-6 text-dark-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="card-dark border-0 glow-dark-cool">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm font-medium">Calories Burned</p>
                  <p className="text-3xl font-bold text-white">{stats.totalCalories}</p>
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
                  <p className="text-gray-300 text-sm font-medium">Avg Duration</p>
                  <p className="text-3xl font-bold text-white">{stats.averageDuration}min</p>
                </div>
                <div className="w-12 h-12 bg-gradient-dark-soft rounded-full flex items-center justify-center glow-dark-green">
                  <TrendingUp className="w-6 h-6 text-dark-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Workout Form */}
        {showForm && (
          <div className="mb-8">
            <WorkoutForm onWorkoutCreated={handleWorkoutCreated} />
          </div>
        )}

        {/* Workouts List */}
        <Card className="card-dark border-0 glow-dark">
          <CardHeader>
            <CardTitle className="text-white text-2xl flex items-center">
              <Dumbbell className="w-6 h-6 mr-2" />
              Recent Workouts
            </CardTitle>
            <CardDescription className="text-gray-300">
              Your workout history
            </CardDescription>
          </CardHeader>
          <CardContent>
            {workouts.length === 0 ? (
              <div className="text-center py-12">
                <Dumbbell className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">No workouts yet</h3>
                <p className="text-gray-300 mb-4">Start logging your workouts to see them here</p>
                <Button
                  onClick={() => setShowForm(true)}
                  className="bg-gradient-dark-warm text-dark-white border-0 hover:bg-gradient-dark-warm/80"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Log Your First Workout
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {workouts.map((workout) => (
                  <div
                    key={workout._id}
                    className="flex items-center justify-between p-4 bg-dark-steel/60 rounded-lg border border-dark-accent-blue/20 hover:border-dark-accent-blue/40 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-dark rounded-full flex items-center justify-center">
                        <Dumbbell className="w-6 h-6 text-dark-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-white text-lg">{workout.name}</h4>
                        <div className="flex items-center space-x-4 text-sm text-gray-300">
                          <span className="flex items-center">
                            <Calendar className="w-4 h-4 mr-1" />
                            {formatDate(workout.date)}
                          </span>
                          <span className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {workout.duration} min
                          </span>
                          <span className="flex items-center">
                            <Flame className="w-4 h-4 mr-1" />
                            {workout.caloriesBurned} cal
                          </span>
                        </div>
                        {workout.notes && (
                          <p className="text-sm text-gray-400 mt-1">{workout.notes}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {workout.intensity && (
                        <Badge className={getIntensityColor(workout.intensity)}>
                          {workout.intensity.charAt(0).toUpperCase() + workout.intensity.slice(1)}
                        </Badge>
                      )}
                      <Badge className={getWorkoutTypeColor(workout.type)}>
                        {formatType(workout.type)}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Workouts;