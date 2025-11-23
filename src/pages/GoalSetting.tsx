import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { workoutTracker, WeeklyGoal } from "@/utils/workoutTracker";
import { Target, Calendar, TrendingUp, ArrowLeft, Plus, Trash2, Edit, Zap, Flame, Clock } from "lucide-react";
import LogoutButton from "@/components/LogoutButton";

// Goal validation schema
const goalSchema = z.object({
  title: z.string().min(3, "Goal title must be at least 3 characters"),
  category: z.string().min(1, "Please select a category"),
  target: z.string().min(1, "Please enter a target"),
  deadline: z.string().min(1, "Please select a deadline"),
  description: z.string().optional(),
});

type GoalFormData = z.infer<typeof goalSchema>;

interface Goal {
  id: string;
  title: string;
  category: string;
  target: string;
  current: number;
  deadline: string;
  description?: string;
  createdAt: string;
  isCompleted: boolean;
}

const GoalSetting = () => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [weeklyGoals, setWeeklyGoals] = useState<WeeklyGoal>(workoutTracker.getUserGoals());
  const [showWeeklyGoals, setShowWeeklyGoals] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch
  } = useForm<GoalFormData>({
    resolver: zodResolver(goalSchema)
  });

  const watchedTarget = watch("target");

  // Load existing goals from localStorage
  useEffect(() => {
    try {
      const storedGoals = localStorage.getItem('goals');
      if (storedGoals) {
        setGoals(JSON.parse(storedGoals));
      }
    } catch (error) {
      console.error('Error loading goals:', error);
    }
  }, []);

  const onSubmit = async (data: GoalFormData) => {
    try {
      const newGoal: Goal = {
        id: Date.now().toString(),
        title: data.title,
        category: data.category,
        target: data.target,
        current: 0,
        deadline: data.deadline,
        description: data.description,
        createdAt: new Date().toISOString(),
        isCompleted: false
      };

      if (editingGoal) {
        // Update existing goal
        const updatedGoals = goals.map(goal => 
          goal.id === editingGoal.id 
            ? { ...newGoal, id: editingGoal.id, current: editingGoal.current }
            : goal
        );
        setGoals(updatedGoals);
        localStorage.setItem('goals', JSON.stringify(updatedGoals));
        toast({
          title: "Goal Updated!",
          description: "Your fitness goal has been updated successfully.",
        });
        setEditingGoal(null);
      } else {
        // Add new goal
        const updatedGoals = [...goals, newGoal];
        setGoals(updatedGoals);
        localStorage.setItem('goals', JSON.stringify(updatedGoals));
        toast({
          title: "Goal Created!",
          description: "Your new fitness goal has been created successfully.",
        });
      }

      reset();
      setIsAddingGoal(false);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save goal. Please try again.",
        variant: "destructive",
      });
    }
  };

  const updateProgress = (goalId: string, newProgress: number) => {
    const updatedGoals = goals.map(goal => {
      if (goal.id === goalId) {
        const updatedGoal = { ...goal, current: Math.max(0, newProgress) };
        if (updatedGoal.current >= parseFloat(goal.target)) {
          updatedGoal.isCompleted = true;
          toast({
            title: "🎉 Goal Achieved!",
            description: `Congratulations! You've achieved your goal: ${goal.title}`,
          });
        }
        return updatedGoal;
      }
      return goal;
    });
    setGoals(updatedGoals);
    localStorage.setItem('goals', JSON.stringify(updatedGoals));
  };

  const deleteGoal = (goalId: string) => {
    const updatedGoals = goals.filter(goal => goal.id !== goalId);
    setGoals(updatedGoals);
    localStorage.setItem('goals', JSON.stringify(updatedGoals));
    toast({
      title: "Goal Deleted",
      description: "The goal has been removed from your list.",
    });
  };

  const editGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setValue("title", goal.title);
    setValue("category", goal.category);
    setValue("target", goal.target);
    setValue("deadline", goal.deadline);
    setValue("description", goal.description || "");
    setIsAddingGoal(true);
  };

  const saveWeeklyGoals = (newGoals: WeeklyGoal) => {
    workoutTracker.saveUserGoals(newGoals);
    setWeeklyGoals(newGoals);
    toast({
      title: "Weekly Goals Updated!",
      description: "Your weekly workout goals have been saved successfully.",
    });
  };

  const getProgressPercentage = (goal: Goal) => {
    const target = parseFloat(goal.target);
    return Math.min((goal.current / target) * 100, 100);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Weight Loss": return "⚖️";
      case "Muscle Gain": return "💪";
      case "Endurance": return "🏃";
      case "Strength": return "🏋️";
      case "Flexibility": return "🧘";
      default: return "🎯";
    }
  };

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
                  <h1 className="text-xl font-bold text-black">Goal Setting</h1>
<p className="text-sm text-black">Set and track your fitness goals</p>

                </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button
                onClick={() => setIsAddingGoal(true)}
                className="btn-mild text-white hover:shadow-lg glow-mild-warm"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Goal
              </Button>
              <LogoutButton 
                className="border-red-400/30 text-red-600 hover:bg-red-50 hover:border-red-400/50"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Weekly Workout Goals */}
        <Card className="mb-8 card-mild border-0 shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-mild-dark flex items-center">
                <Zap className="w-5 h-5 mr-2" />
                Weekly Workout Goals
              </CardTitle>
              <Button
                variant="outline"
                onClick={() => setShowWeeklyGoals(!showWeeklyGoals)}
                className="bg-white/60 border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                {showWeeklyGoals ? "Hide" : "Edit"} Goals
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {showWeeklyGoals ? (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-mild-dark flex items-center">
                      <Target className="w-4 h-4 mr-2" />
                      Workouts per Week
                    </Label>
                    <Input
                      type="number"
                      min="1"
                      max="7"
                      value={weeklyGoals.workouts}
                      onChange={(e) => setWeeklyGoals(prev => ({ ...prev, workouts: parseInt(e.target.value) || 1 }))}
                      className="bg-white/80 border-gray-300 focus:border-gray-400 focus:ring-gray-400 text-gray-900 !text-gray-900"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-mild-dark flex items-center">
                      <Flame className="w-4 h-4 mr-2" />
                      Calories per Week
                    </Label>
                    <Input
                      type="number"
                      min="100"
                      step="100"
                      value={weeklyGoals.calories}
                      onChange={(e) => setWeeklyGoals(prev => ({ ...prev, calories: parseInt(e.target.value) || 100 }))}
                      className="bg-white/80 border-gray-300 focus:border-gray-400 focus:ring-gray-400 text-gray-900 !text-gray-900"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-mild-dark flex items-center">
                      <Clock className="w-4 h-4 mr-2" />
                      Minutes per Week
                    </Label>
                    <Input
                      type="number"
                      min="30"
                      step="30"
                      value={weeklyGoals.minutes}
                      onChange={(e) => setWeeklyGoals(prev => ({ ...prev, minutes: parseInt(e.target.value) || 30 }))}
                      className="bg-white/80 border-gray-300 focus:border-gray-400 focus:ring-gray-400 text-gray-900 !text-gray-900"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => saveWeeklyGoals(weeklyGoals)}
                    className="btn-mild text-white hover:shadow-lg glow-mild-warm"
                  >
                    Save Weekly Goals
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setWeeklyGoals(workoutTracker.getUserGoals());
                      setShowWeeklyGoals(false);
                    }}
                    className="bg-white/60 border-gray-300 text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 bg-white/60 rounded-lg">
                  <Target className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Workouts</p>
                  <p className="text-2xl font-bold text-gray-800">{weeklyGoals.workouts}/week</p>
                </div>
                <div className="text-center p-4 bg-white/60 rounded-lg">
                  <Flame className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Calories</p>
                  <p className="text-2xl font-bold text-gray-800">{weeklyGoals.calories}/week</p>
                </div>
                <div className="text-center p-4 bg-white/60 rounded-lg">
                  <Clock className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">Minutes</p>
                  <p className="text-2xl font-bold text-gray-800">{weeklyGoals.minutes}/week</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Add/Edit Goal Form */}
        {isAddingGoal && (
          <Card className="mb-8 card-mild border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-mild-dark">
                {editingGoal ? "Edit Goal" : "Add New Goal"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title" className="text-mild-dark">Goal Title</Label>
                    <Input
                      id="title"
                      {...register("title")}
                      placeholder="e.g., Lose 10 pounds"
                      className={`bg-white/80 border-gray-300 focus:border-gray-400 focus:ring-gray-400 text-gray-900 !text-gray-900 placeholder:text-gray-600 ${errors.title ? "border-red-500" : ""}`}
                    />
                    {errors.title && (
                      <p className="text-sm text-red-500">{errors.title.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category" className="text-mild-dark">Category</Label>
                    <Select onValueChange={(value) => setValue("category", value)}>
                      <SelectTrigger className={`bg-white/80 border-gray-300 focus:border-gray-400 focus:ring-gray-400 text-gray-900 ${errors.category ? "border-red-500" : ""}`}>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Weight Loss">⚖️ Weight Loss</SelectItem>
                        <SelectItem value="Muscle Gain">💪 Muscle Gain</SelectItem>
                        <SelectItem value="Endurance">🏃 Endurance</SelectItem>
                        <SelectItem value="Strength">🏋️ Strength</SelectItem>
                        <SelectItem value="Flexibility">🧘 Flexibility</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.category && (
                      <p className="text-sm text-red-500">{errors.category.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="target" className="text-mild-dark">Target</Label>
                    <Input
                      id="target"
                      {...register("target")}
                      placeholder="e.g., 10 pounds, 5 pull-ups"
                      className={`bg-white/80 border-gray-300 focus:border-gray-400 focus:ring-gray-400 text-gray-900 !text-gray-900 placeholder:text-gray-600 ${errors.target ? "border-red-500" : ""}`}
                    />
                    {errors.target && (
                      <p className="text-sm text-red-500">{errors.target.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="deadline" className="text-mild-dark">Deadline</Label>
                    <Input
                      id="deadline"
                      type="date"
                      {...register("deadline")}
                      className={`bg-white/80 border-gray-300 focus:border-gray-400 focus:ring-gray-400 text-gray-900 !text-gray-900 ${errors.deadline ? "border-red-500" : ""}`}
                    />
                    {errors.deadline && (
                      <p className="text-sm text-red-500">{errors.deadline.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className="text-mild-dark">Description (Optional)</Label>
                  <Textarea
                    id="description"
                    {...register("description")}
                    placeholder="Describe your goal in detail..."
                    rows={3}
                    className="bg-white/80 border-gray-300 text-gray-900 placeholder:text-gray-600 focus:border-gray-400 focus:ring-gray-400"
                  />
                </div>

                <div className="flex gap-2">
                  <Button type="submit" className="btn-mild text-white hover:shadow-lg glow-mild-warm">
                    {editingGoal ? "Update Goal" : "Add Goal"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsAddingGoal(false);
                      setEditingGoal(null);
                      reset();
                    }}
                    className="bg-white/90 border-gray-300 text-gray-900 hover:bg-gray-100 font-medium"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Goals List */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-mild-dark">Your Goals</h2>
            <div className="text-sm text-mild-medium">
              {goals.length} goal{goals.length !== 1 ? 's' : ''}
            </div>
          </div>

          {goals.length === 0 ? (
            <Card className="card-mild border-0 shadow-lg">
              <CardContent className="text-center py-12">
                <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-800 mb-2">No goals set yet</h3>
                <p className="text-gray-600 mb-4">Start by setting your first fitness goal to track your progress</p>
                <Button
                  onClick={() => setIsAddingGoal(true)}
                  className="btn-mild text-white hover:shadow-lg glow-mild-warm"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Goal
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {goals.map((goal) => (
                <Card key={goal.id} className="card-mild border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{getCategoryIcon(goal.category)}</span>
                        <CardTitle className="text-gray-800">{goal.title}</CardTitle>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => editGoal(goal)}
                          className="text-gray-700 hover:text-gray-900 hover:bg-gray-200 bg-white/80 !hover:text-gray-900"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteGoal(goal.id)}
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-mild-dark">Target:</span>
                        <span className="font-medium text-mild-dark">{goal.target}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-mild-dark">Current:</span>
                        <span className="font-medium text-mild-dark">{goal.current}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-mild-dark">Deadline:</span>
                        <span className="font-medium text-mild-dark">
                          {new Date(goal.deadline).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-mild-dark">Progress</span>
                        <span className="font-medium text-mild-dark">
                          {getProgressPercentage(goal).toFixed(1)}%
                        </span>
                      </div>
                      <Progress 
                        value={getProgressPercentage(goal)} 
                        className="h-2"
                      />
                    </div>

                    {goal.description && (
                      <p className="text-sm text-mild-dark">{goal.description}</p>
                    )}

                    {!goal.isCompleted && (
                      <div className="space-y-2">
                        <Label className="text-sm text-mild-dark">Update Progress</Label>
                        <div className="flex gap-2">
                          <Input
                            type="number"
                            placeholder="Current value"
                            className="bg-white/80 border-gray-300 text-gray-900 placeholder:text-gray-600"
                            onChange={(e) => {
                              const value = parseFloat(e.target.value) || 0;
                              updateProgress(goal.id, value);
                            }}
                          />
                        </div>
                      </div>
                    )}

                    {goal.isCompleted && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                        <div className="flex items-center gap-2">
                          <span className="text-green-600">🎉</span>
                          <span className="text-green-800 font-medium">Goal Achieved!</span>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default GoalSetting; 