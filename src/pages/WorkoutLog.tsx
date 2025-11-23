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
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { workoutTracker, WorkoutSession } from "@/utils/workoutTracker";
import { Activity, ArrowLeft, Plus, Trash2, Edit, Clock, Calendar, Target, Search, Filter, Dumbbell, Heart, Zap, Users } from "lucide-react";
import LogoutButton from "@/components/LogoutButton";

// Workout templates with suggested exercises based on type and duration
const workoutTemplates = {
  "Strength Training": {
    "Upper Body Power": {
      duration: 45,
      exercises: [
        { name: "Bench Press", sets: 4, reps: 8, weight: 60, restTime: 90 },
        { name: "Overhead Press", sets: 3, reps: 8, weight: 40, restTime: 90 },
        { name: "Pull-ups", sets: 3, reps: 8, weight: 0, restTime: 90 },
        { name: "Bicep Curls", sets: 3, reps: 12, weight: 15, restTime: 60 },
        { name: "Tricep Dips", sets: 3, reps: 12, weight: 0, restTime: 60 }
      ]
    },
    "Lower Body Strength": {
      duration: 50,
      exercises: [
        { name: "Squats", sets: 4, reps: 10, weight: 40, restTime: 120 },
        { name: "Deadlifts", sets: 3, reps: 8, weight: 80, restTime: 120 },
        { name: "Lunges", sets: 3, reps: 12, weight: 20, restTime: 90 },
        { name: "Leg Press", sets: 3, reps: 10, weight: 100, restTime: 90 },
        { name: "Calf Raises", sets: 3, reps: 15, weight: 30, restTime: 60 }
      ]
    },
    "Full Body Workout": {
      duration: 60,
      exercises: [
        { name: "Squats", sets: 3, reps: 12, weight: 40, restTime: 90 },
        { name: "Push-ups", sets: 3, reps: 15, weight: 0, restTime: 60 },
        { name: "Dumbbell Rows", sets: 3, reps: 10, weight: 20, restTime: 90 },
        { name: "Overhead Press", sets: 3, reps: 8, weight: 40, restTime: 90 },
        { name: "Plank", sets: 3, reps: 1, weight: 0, restTime: 60 },
        { name: "Bicep Curls", sets: 2, reps: 12, weight: 15, restTime: 60 }
      ]
    },
    "Push Day": {
      duration: 45,
      exercises: [
        { name: "Bench Press", sets: 4, reps: 8, weight: 60, restTime: 90 },
        { name: "Incline Bench Press", sets: 3, reps: 8, weight: 50, restTime: 90 },
        { name: "Overhead Press", sets: 3, reps: 8, weight: 40, restTime: 90 },
        { name: "Lateral Raises", sets: 3, reps: 12, weight: 8, restTime: 60 },
        { name: "Tricep Dips", sets: 3, reps: 12, weight: 0, restTime: 60 }
      ]
    },
    "Pull Day": {
      duration: 45,
      exercises: [
        { name: "Pull-ups", sets: 4, reps: 8, weight: 0, restTime: 90 },
        { name: "Lat Pulldowns", sets: 3, reps: 10, weight: 50, restTime: 90 },
        { name: "Dumbbell Rows", sets: 3, reps: 10, weight: 20, restTime: 90 },
        { name: "Bicep Curls", sets: 3, reps: 12, weight: 15, restTime: 60 },
        { name: "Hammer Curls", sets: 3, reps: 12, weight: 12, restTime: 60 }
      ]
    },
    "Leg Day": {
      duration: 50,
      exercises: [
        { name: "Squats", sets: 4, reps: 10, weight: 40, restTime: 120 },
        { name: "Romanian Deadlifts", sets: 3, reps: 10, weight: 60, restTime: 120 },
        { name: "Leg Press", sets: 3, reps: 12, weight: 100, restTime: 90 },
        { name: "Leg Extensions", sets: 3, reps: 12, weight: 30, restTime: 60 },
        { name: "Leg Curls", sets: 3, reps: 12, weight: 25, restTime: 60 },
        { name: "Calf Raises", sets: 3, reps: 15, weight: 30, restTime: 60 }
      ]
    }
  },
  "Cardio": {
    "Morning Run": {
      duration: 30,
      exercises: [
        { name: "Outdoor Running", sets: 1, reps: 1, weight: 0, restTime: 0 }
      ]
    },
    "Evening Cardio": {
      duration: 45,
      exercises: [
        { name: "Treadmill Running", sets: 1, reps: 1, weight: 0, restTime: 0 }
      ]
    },
    "HIIT Cardio": {
      duration: 25,
      exercises: [
        { name: "Sprint Intervals", sets: 8, reps: 30, weight: 0, restTime: 60 },
        { name: "High Knees", sets: 4, reps: 30, weight: 0, restTime: 30 },
        { name: "Mountain Climbers", sets: 4, reps: 30, weight: 0, restTime: 30 }
      ]
    },
    "Steady State Cardio": {
      duration: 40,
      exercises: [
        { name: "Elliptical", sets: 1, reps: 1, weight: 0, restTime: 0 }
      ]
    },
    "Interval Training": {
      duration: 35,
      exercises: [
        { name: "Rowing Machine", sets: 1, reps: 1, weight: 0, restTime: 0 }
      ]
    },
    "Cycling Session": {
      duration: 45,
      exercises: [
        { name: "Stationary Bike", sets: 1, reps: 1, weight: 0, restTime: 0 }
      ]
    }
  },
  "Yoga": {
    "Morning Flow": {
      duration: 30,
      exercises: [
        { name: "Sun Salutation", sets: 3, reps: 1, weight: 0, restTime: 0 },
        { name: "Vinyasa Flow", sets: 1, reps: 1, weight: 0, restTime: 0 }
      ]
    },
    "Power Yoga": {
      duration: 60,
      exercises: [
        { name: "Power Yoga", sets: 1, reps: 1, weight: 0, restTime: 0 }
      ]
    },
    "Restorative Session": {
      duration: 45,
      exercises: [
        { name: "Restorative Yoga", sets: 1, reps: 1, weight: 0, restTime: 0 }
      ]
    }
  },
  "HIIT": {
    "High Intensity Blast": {
      duration: 20,
      exercises: [
        { name: "Burpees", sets: 5, reps: 10, weight: 0, restTime: 30 },
        { name: "Jump Squats", sets: 4, reps: 15, weight: 0, restTime: 30 },
        { name: "Mountain Climbers", sets: 4, reps: 30, weight: 0, restTime: 30 },
        { name: "High Knees", sets: 4, reps: 30, weight: 0, restTime: 30 },
        { name: "Plank Jacks", sets: 4, reps: 20, weight: 0, restTime: 30 }
      ]
    },
    "Tabata Training": {
      duration: 16,
      exercises: [
        { name: "Burpees", sets: 8, reps: 20, weight: 0, restTime: 10 },
        { name: "Jump Squats", sets: 8, reps: 20, weight: 0, restTime: 10 },
        { name: "Mountain Climbers", sets: 8, reps: 20, weight: 0, restTime: 10 },
        { name: "High Knees", sets: 8, reps: 20, weight: 0, restTime: 10 }
      ]
    },
    "Circuit Training": {
      duration: 30,
      exercises: [
        { name: "Push-up Burpees", sets: 4, reps: 8, weight: 0, restTime: 60 },
        { name: "Jump Squats", sets: 4, reps: 15, weight: 0, restTime: 60 },
        { name: "Mountain Climbers", sets: 4, reps: 30, weight: 0, restTime: 60 },
        { name: "Tuck Jumps", sets: 4, reps: 12, weight: 0, restTime: 60 },
        { name: "Spider Climbers", sets: 4, reps: 15, weight: 0, restTime: 60 }
      ]
    }
  },
  "Flexibility": {
    "Mobility Work": {
      duration: 20,
      exercises: [
        { name: "Dynamic Stretching", sets: 1, reps: 1, weight: 0, restTime: 0 },
        { name: "Mobility Work", sets: 1, reps: 1, weight: 0, restTime: 0 }
      ]
    },
    "Recovery Stretch": {
      duration: 30,
      exercises: [
        { name: "Static Stretching", sets: 1, reps: 1, weight: 0, restTime: 0 },
        { name: "Foam Rolling", sets: 1, reps: 1, weight: 0, restTime: 0 }
      ]
    }
  }
};

// Workout name suggestions by type
const workoutNameSuggestions = {
  "Strength Training": [
    "Upper Body Power",
    "Lower Body Strength",
    "Full Body Workout",
    "Push Day",
    "Pull Day",
    "Leg Day",
    "Chest and Triceps",
    "Back and Biceps",
    "Shoulder Focus",
    "Core Strength",
    "Compound Movements",
    "Isolation Workout",
    "Strength Building",
    "Muscle Building",
    "Power Training"
  ],
  "Cardio": [
    "Morning Run",
    "Evening Cardio",
    "HIIT Cardio",
    "Steady State Cardio",
    "Interval Training",
    "Endurance Run",
    "Cycling Session",
    "Rowing Workout",
    "Elliptical Training",
    "Jump Rope Session",
    "Stair Climbing",
    "Cardio Blast",
    "Fat Burning Cardio",
    "Aerobic Training"
  ],
  "Yoga": [
    "Morning Flow",
    "Evening Relaxation",
    "Power Yoga",
    "Vinyasa Flow",
    "Hatha Practice",
    "Yin Yoga",
    "Restorative Session",
    "Sun Salutation",
    "Balance and Flexibility",
    "Mindful Movement",
    "Stress Relief",
    "Meditation Flow"
  ],
  "HIIT": [
    "High Intensity Blast",
    "Tabata Training",
    "Circuit Training",
    "Metabolic Conditioning",
    "Explosive Power",
    "Quick Burn",
    "Intensity Builder",
    "Fat Torching",
    "Cardio Strength",
    "Power Intervals"
  ],
  "Flexibility": [
    "Mobility Work",
    "Stretching Session",
    "Recovery Stretch",
    "Flexibility Training",
    "Range of Motion",
    "Joint Mobility",
    "Recovery Day",
    "Active Stretching",
    "Static Stretching",
    "Dynamic Mobility"
  ]
};

// Exercise database with categorized exercises
const exerciseDatabase = {
  "Strength Training": {
    "Upper Body": [
      { name: "Bench Press", defaultSets: 3, defaultReps: 8, defaultWeight: 60, category: "Chest" },
      { name: "Push-ups", defaultSets: 3, defaultReps: 15, defaultWeight: 0, category: "Chest" },
      { name: "Pull-ups", defaultSets: 3, defaultReps: 8, defaultWeight: 0, category: "Back" },
      { name: "Overhead Press", defaultSets: 3, defaultReps: 8, defaultWeight: 40, category: "Shoulders" },
      { name: "Bicep Curls", defaultSets: 3, defaultReps: 12, defaultWeight: 15, category: "Arms" },
      { name: "Tricep Dips", defaultSets: 3, defaultReps: 12, defaultWeight: 0, category: "Arms" },
      { name: "Lat Pulldowns", defaultSets: 3, defaultReps: 10, defaultWeight: 50, category: "Back" },
      { name: "Dumbbell Rows", defaultSets: 3, defaultReps: 10, defaultWeight: 20, category: "Back" },
      { name: "Lateral Raises", defaultSets: 3, defaultReps: 12, defaultWeight: 8, category: "Shoulders" },
      { name: "Incline Bench Press", defaultSets: 3, defaultReps: 8, defaultWeight: 50, category: "Chest" },
    ],
    "Lower Body": [
      { name: "Squats", defaultSets: 3, defaultReps: 12, defaultWeight: 40, category: "Legs" },
      { name: "Deadlifts", defaultSets: 3, defaultReps: 8, defaultWeight: 80, category: "Legs" },
      { name: "Lunges", defaultSets: 3, defaultReps: 12, defaultWeight: 20, category: "Legs" },
      { name: "Leg Press", defaultSets: 3, defaultReps: 10, defaultWeight: 100, category: "Legs" },
      { name: "Romanian Deadlifts", defaultSets: 3, defaultReps: 10, defaultWeight: 60, category: "Legs" },
      { name: "Leg Extensions", defaultSets: 3, defaultReps: 12, defaultWeight: 30, category: "Legs" },
      { name: "Leg Curls", defaultSets: 3, defaultReps: 12, defaultWeight: 25, category: "Legs" },
      { name: "Calf Raises", defaultSets: 3, defaultReps: 15, defaultWeight: 30, category: "Legs" },
      { name: "Bulgarian Split Squats", defaultSets: 3, defaultReps: 10, defaultWeight: 15, category: "Legs" },
      { name: "Hip Thrusts", defaultSets: 3, defaultReps: 12, defaultWeight: 40, category: "Legs" },
    ],
    "Core": [
      { name: "Plank", defaultSets: 3, defaultReps: 1, defaultWeight: 0, category: "Core" },
      { name: "Crunches", defaultSets: 3, defaultReps: 20, defaultWeight: 0, category: "Core" },
      { name: "Russian Twists", defaultSets: 3, defaultReps: 20, defaultWeight: 5, category: "Core" },
      { name: "Mountain Climbers", defaultSets: 3, defaultReps: 30, defaultWeight: 0, category: "Core" },
      { name: "Leg Raises", defaultSets: 3, defaultReps: 15, defaultWeight: 0, category: "Core" },
      { name: "Bicycle Crunches", defaultSets: 3, defaultReps: 20, defaultWeight: 0, category: "Core" },
      { name: "Side Plank", defaultSets: 3, defaultReps: 1, defaultWeight: 0, category: "Core" },
      { name: "Dead Bug", defaultSets: 3, defaultReps: 12, defaultWeight: 0, category: "Core" },
    ]
  },
  "Cardio": {
    "Running": [
      { name: "Treadmill Running", defaultSets: 1, defaultReps: 1, defaultWeight: 0, category: "Cardio" },
      { name: "Outdoor Running", defaultSets: 1, defaultReps: 1, defaultWeight: 0, category: "Cardio" },
      { name: "Sprint Intervals", defaultSets: 8, defaultReps: 30, defaultWeight: 0, category: "Cardio" },
      { name: "Jogging", defaultSets: 1, defaultReps: 1, defaultWeight: 0, category: "Cardio" },
    ],
    "Cycling": [
      { name: "Stationary Bike", defaultSets: 1, defaultReps: 1, defaultWeight: 0, category: "Cardio" },
      { name: "Outdoor Cycling", defaultSets: 1, defaultReps: 1, defaultWeight: 0, category: "Cardio" },
      { name: "Spin Class", defaultSets: 1, defaultReps: 1, defaultWeight: 0, category: "Cardio" },
    ],
    "Other": [
      { name: "Elliptical", defaultSets: 1, defaultReps: 1, defaultWeight: 0, category: "Cardio" },
      { name: "Rowing Machine", defaultSets: 1, defaultReps: 1, defaultWeight: 0, category: "Cardio" },
      { name: "Jump Rope", defaultSets: 5, defaultReps: 60, defaultWeight: 0, category: "Cardio" },
      { name: "Stair Climber", defaultSets: 1, defaultReps: 1, defaultWeight: 0, category: "Cardio" },
    ]
  },
  "Yoga": {
    "Flow": [
      { name: "Sun Salutation", defaultSets: 3, defaultReps: 1, defaultWeight: 0, category: "Yoga" },
      { name: "Vinyasa Flow", defaultSets: 1, defaultReps: 1, defaultWeight: 0, category: "Yoga" },
      { name: "Power Yoga", defaultSets: 1, defaultReps: 1, defaultWeight: 0, category: "Yoga" },
    ],
    "Static": [
      { name: "Hatha Yoga", defaultSets: 1, defaultReps: 1, defaultWeight: 0, category: "Yoga" },
      { name: "Yin Yoga", defaultSets: 1, defaultReps: 1, defaultWeight: 0, category: "Yoga" },
      { name: "Restorative Yoga", defaultSets: 1, defaultReps: 1, defaultWeight: 0, category: "Yoga" },
    ]
  },
  "HIIT": {
    "High Intensity": [
      { name: "Burpees", defaultSets: 5, defaultReps: 10, defaultWeight: 0, category: "HIIT" },
      { name: "Mountain Climbers", defaultSets: 4, defaultReps: 30, defaultWeight: 0, category: "HIIT" },
      { name: "Jump Squats", defaultSets: 4, defaultReps: 15, defaultWeight: 0, category: "HIIT" },
      { name: "High Knees", defaultSets: 4, defaultReps: 30, defaultWeight: 0, category: "HIIT" },
      { name: "Push-up Burpees", defaultSets: 4, defaultReps: 8, defaultWeight: 0, category: "HIIT" },
      { name: "Plank Jacks", defaultSets: 4, defaultReps: 20, defaultWeight: 0, category: "HIIT" },
      { name: "Tuck Jumps", defaultSets: 4, defaultReps: 12, defaultWeight: 0, category: "HIIT" },
      { name: "Spider Climbers", defaultSets: 4, defaultReps: 15, defaultWeight: 0, category: "HIIT" },
    ]
  },
  "Flexibility": {
    "Stretching": [
      { name: "Static Stretching", defaultSets: 1, defaultReps: 1, defaultWeight: 0, category: "Flexibility" },
      { name: "Dynamic Stretching", defaultSets: 1, defaultReps: 1, defaultWeight: 0, category: "Flexibility" },
      { name: "Foam Rolling", defaultSets: 1, defaultReps: 1, defaultWeight: 0, category: "Flexibility" },
      { name: "Mobility Work", defaultSets: 1, defaultReps: 1, defaultWeight: 0, category: "Flexibility" },
    ]
  }
};

// Workout validation schema
const workoutSchema = z.object({
  name: z.string().min(3, "Workout name must be at least 3 characters"),
  type: z.string().min(1, "Please select a workout type"),
  duration: z.string().min(1, "Please enter duration"),
  notes: z.string().optional(),
});

type WorkoutFormData = z.infer<typeof workoutSchema>;

interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  weight?: number;
  restTime: number;
}

interface Workout {
  id: string;
  name: string;
  type: string;
  duration: string;
  notes?: string;
  exercises: Exercise[];
  date: string;
  createdAt: string;
}

const WorkoutLog = () => {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [isAddingWorkout, setIsAddingWorkout] = useState(false);
  const [editingWorkout, setEditingWorkout] = useState<Workout | null>(null);
  const [currentExercises, setCurrentExercises] = useState<Exercise[]>([]);
  const [showExerciseSuggestions, setShowExerciseSuggestions] = useState(false);
  const [selectedWorkoutType, setSelectedWorkoutType] = useState<string>("");
  const [exerciseSearchTerm, setExerciseSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [showWorkoutNameSuggestions, setShowWorkoutNameSuggestions] = useState(false);
  const [workoutNameSearchTerm, setWorkoutNameSearchTerm] = useState("");
  const [useCustomWorkoutName, setUseCustomWorkoutName] = useState(false);
  const [showWorkoutSuggestion, setShowWorkoutSuggestion] = useState(false);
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
  } = useForm<WorkoutFormData>({
    resolver: zodResolver(workoutSchema)
  });

  // Load existing workouts from workout tracker
  useEffect(() => {
    const loadWorkouts = () => {
      const sessions = workoutTracker.getWorkoutSessions();
      setWorkouts(sessions);
    };
    
    loadWorkouts();
    
    // Update workouts every 30 seconds
    const interval = setInterval(loadWorkouts, 30000);
    return () => clearInterval(interval);
  }, []);

  const addExercise = () => {
    const newExercise: Exercise = {
      id: Date.now().toString(),
      name: "",
      sets: 3,
      reps: 10,
      weight: 0,
      restTime: 60
    };
    setCurrentExercises(prev => [...prev, newExercise]);
  };

  const addExerciseFromSuggestion = (exerciseData: any) => {
    const newExercise: Exercise = {
      id: Date.now().toString(),
      name: exerciseData.name,
      sets: exerciseData.defaultSets,
      reps: exerciseData.defaultReps,
      weight: exerciseData.defaultWeight,
      restTime: 60
    };
    setCurrentExercises(prev => [...prev, newExercise]);
    setShowExerciseSuggestions(false);
    toast({
      title: "Exercise Added!",
      description: `${exerciseData.name} has been added to your workout.`,
    });
  };

  const updateExercise = (id: string, field: keyof Exercise, value: any) => {
    setCurrentExercises(prev => prev.map(exercise => 
      exercise.id === id ? { ...exercise, [field]: value } : exercise
    ));
  };

  const removeExercise = (id: string) => {
    setCurrentExercises(prev => prev.filter(exercise => exercise.id !== id));
  };

  const getFilteredExercises = () => {
    if (!selectedWorkoutType || !exerciseDatabase[selectedWorkoutType as keyof typeof exerciseDatabase]) {
      return [];
    }

    let exercises: any[] = [];
    const workoutTypeData = exerciseDatabase[selectedWorkoutType as keyof typeof exerciseDatabase];
    
    Object.values(workoutTypeData).forEach(category => {
      exercises = exercises.concat(category);
    });

    // Filter by search term
    if (exerciseSearchTerm) {
      exercises = exercises.filter(exercise => 
        exercise.name.toLowerCase().includes(exerciseSearchTerm.toLowerCase())
      );
    }

         // Filter by category
     if (selectedCategory && selectedCategory !== "all") {
       exercises = exercises.filter(exercise => exercise.category === selectedCategory);
     }

    return exercises;
  };

  const getCategoriesForWorkoutType = (workoutType: string) => {
    if (!workoutType || !exerciseDatabase[workoutType as keyof typeof exerciseDatabase]) {
      return [];
    }
    
    const workoutTypeData = exerciseDatabase[workoutType as keyof typeof exerciseDatabase];
    const categories = new Set<string>();
    
    Object.values(workoutTypeData).forEach(category => {
      category.forEach((exercise: any) => {
        categories.add(exercise.category);
      });
    });
    
    return Array.from(categories);
  };

  const getWorkoutNameSuggestions = () => {
    if (!selectedWorkoutType || !workoutNameSuggestions[selectedWorkoutType as keyof typeof workoutNameSuggestions]) {
      return [];
    }
    
    let suggestions = workoutNameSuggestions[selectedWorkoutType as keyof typeof workoutNameSuggestions];
    
    // Filter by search term
    if (workoutNameSearchTerm) {
      suggestions = suggestions.filter(name => 
        name.toLowerCase().includes(workoutNameSearchTerm.toLowerCase())
      );
    }
    
    return suggestions;
  };

  // When no workout type is selected, show a combined unique list of all workout names
  const getAllWorkoutNameOptions = () => {
    const all: string[] = [];
    Object.values(workoutNameSuggestions).forEach(list => {
      all.push(...list);
    });
    // Deduplicate while preserving order
    return Array.from(new Set(all));
  };

  const selectWorkoutName = (name: string) => {
    setValue("name", name);
    setShowWorkoutNameSuggestions(false);
    setWorkoutNameSearchTerm("");
    toast({
      title: "Workout Name Selected!",
      description: `"${name}" has been set as your workout name.`,
    });
  };

  const generateWorkoutSuggestion = () => {
    const workoutName = watch("name");
    const workoutType = watch("type");
    const duration = watch("duration");

    if (!workoutName || !workoutType || !duration) {
      toast({
        title: "Missing Information",
        description: "Please fill in workout name, type, and duration first.",
        variant: "destructive",
      });
      return;
    }

    // Check if we have a template for this exact workout name
    if (workoutTemplates[workoutType as keyof typeof workoutTemplates] && 
        workoutTemplates[workoutType as keyof typeof workoutTemplates][workoutName as any]) {
      const template = workoutTemplates[workoutType as keyof typeof workoutTemplates][workoutName as any];
      
      // Update duration if it's significantly different
      if (Math.abs(parseInt(duration) - template.duration) > 10) {
        setValue("duration", template.duration.toString());
      }
      
      // Convert template exercises to the format we need
      const exercises = template.exercises.map((exercise: any, index: number) => ({
        id: Date.now().toString() + index,
        name: exercise.name,
        sets: exercise.sets,
        reps: exercise.reps,
        weight: exercise.weight,
        restTime: exercise.restTime
      }));
      
      setCurrentExercises(exercises);
      setShowWorkoutSuggestion(false);
      
      toast({
        title: "Workout Generated!",
        description: `Complete ${workoutName} workout with ${exercises.length} exercises has been created.`,
      });
    } else {
      // Generate a custom workout based on type and duration
      generateCustomWorkout(workoutType, parseInt(duration));
    }
  };

  const generateCustomWorkout = (workoutType: string, duration: number) => {
    let exercises: any[] = [];
    
    switch (workoutType) {
      case "Strength Training":
        exercises = [
          { name: "Squats", sets: 3, reps: 12, weight: 40, restTime: 90 },
          { name: "Push-ups", sets: 3, reps: 15, weight: 0, restTime: 60 },
          { name: "Dumbbell Rows", sets: 3, reps: 10, weight: 20, restTime: 90 },
          { name: "Plank", sets: 3, reps: 1, weight: 0, restTime: 60 }
        ];
        break;
      case "Cardio":
        if (duration <= 20) {
          exercises = [
            { name: "Sprint Intervals", sets: 6, reps: 30, weight: 0, restTime: 60 },
            { name: "High Knees", sets: 3, reps: 30, weight: 0, restTime: 30 }
          ];
        } else {
          exercises = [
            { name: "Treadmill Running", sets: 1, reps: 1, weight: 0, restTime: 0 }
          ];
        }
        break;
      case "Yoga":
        exercises = [
          { name: "Vinyasa Flow", sets: 1, reps: 1, weight: 0, restTime: 0 }
        ];
        break;
      case "HIIT":
        exercises = [
          { name: "Burpees", sets: 4, reps: 10, weight: 0, restTime: 30 },
          { name: "Jump Squats", sets: 4, reps: 15, weight: 0, restTime: 30 },
          { name: "Mountain Climbers", sets: 4, reps: 30, weight: 0, restTime: 30 },
          { name: "High Knees", sets: 4, reps: 30, weight: 0, restTime: 30 }
        ];
        break;
      case "Flexibility":
        exercises = [
          { name: "Dynamic Stretching", sets: 1, reps: 1, weight: 0, restTime: 0 },
          { name: "Static Stretching", sets: 1, reps: 1, weight: 0, restTime: 0 }
        ];
        break;
      default:
        exercises = [
          { name: "General Exercise", sets: 3, reps: 10, weight: 0, restTime: 60 }
        ];
    }

    const formattedExercises = exercises.map((exercise: any, index: number) => ({
      id: Date.now().toString() + index,
      name: exercise.name,
      sets: exercise.sets,
      reps: exercise.reps,
      weight: exercise.weight,
      restTime: exercise.restTime
    }));

    setCurrentExercises(formattedExercises);
    setShowWorkoutSuggestion(false);
    
    toast({
      title: "Custom Workout Generated!",
      description: `A ${workoutType} workout with ${formattedExercises.length} exercises has been created for ${duration} minutes.`,
    });
  };

  const onSubmit = async (data: WorkoutFormData) => {
    try {
      if (currentExercises.length === 0) {
        toast({
          title: "No Exercises",
          description: "Please add at least one exercise to your workout.",
          variant: "destructive",
        });
        return;
      }

      // Calculate calories burned
      const caloriesBurned = workoutTracker.calculateCaloriesBurned(
        data.type, 
        parseInt(data.duration), 
        currentExercises
      );

      const newWorkout: WorkoutSession = {
        id: editingWorkout?.id || Date.now().toString(),
        name: data.name,
        type: data.type,
        duration: parseInt(data.duration),
        caloriesBurned,
        exercises: currentExercises,
        date: data.date || new Date().toISOString(),
        notes: data.notes
      };

      if (editingWorkout) {
        // Update existing workout
        workoutTracker.deleteWorkoutSession(editingWorkout.id);
        workoutTracker.saveWorkoutSession(newWorkout);
        setEditingWorkout(null);
        toast({
          title: "Workout Updated!",
          description: "Your workout has been updated successfully.",
        });
      } else {
        // Add new workout
        workoutTracker.saveWorkoutSession(newWorkout);
        toast({
          title: "Workout Logged!",
          description: `Your workout has been logged successfully. You burned ${caloriesBurned} calories!`,
        });
      }

      // Reload workouts
      setWorkouts(workoutTracker.getWorkoutSessions());
      reset();
      setCurrentExercises([]);
      setIsAddingWorkout(false);
      setSelectedWorkoutType("");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save workout. Please try again.",
        variant: "destructive",
      });
    }
  };

  const deleteWorkout = (workoutId: string) => {
    workoutTracker.deleteWorkoutSession(workoutId);
    setWorkouts(workoutTracker.getWorkoutSessions());
    toast({
      title: "Workout Deleted",
      description: "The workout has been removed from your log.",
    });
  };

  const editWorkout = (workout: WorkoutSession) => {
    setEditingWorkout(workout);
    setValue("name", workout.name);
    setValue("type", workout.type);
    setValue("duration", workout.duration.toString());
    setValue("notes", workout.notes || "");
    setValue("date", workout.date);
    setCurrentExercises(workout.exercises);
    setSelectedWorkoutType(workout.type);
    setIsAddingWorkout(true);
  };

  const getWorkoutTypeIcon = (type: string) => {
    switch (type) {
      case "Strength Training": return "🏋️";
      case "Cardio": return "🏃";
      case "Yoga": return "🧘";
      case "HIIT": return "⚡";
      case "Flexibility": return "🤸";
      default: return "💪";
    }
  };

  const getTotalExercises = (workout: WorkoutSession) => {
    return workout.exercises.length;
  };

  const getTotalSets = (workout: WorkoutSession) => {
    return workout.exercises.reduce((total, exercise) => total + exercise.sets, 0);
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
                  <h1 className="text-xl font-bold text-gray-800">Workout Log</h1>
                  <p className="text-gray-600 text-sm">Log and track your workouts</p>
                  <h1 className="text-xl font-bold text-black">Workout Log</h1>
                  <p className="text-sm text-black">Log and track your workouts</p>
                </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button
                onClick={() => setIsAddingWorkout(true)}
                className="btn-mild text-white hover:shadow-lg glow-mild-warm"
              >
                <Plus className="w-4 h-4 mr-2" />
                Log Workout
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
        {/* Add/Edit Workout Form */}
        {isAddingWorkout && (
          <Card className="mb-8 card-mild border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-white">
              <CardTitle className="text-mild-dark">
                {editingWorkout ? "Edit Workout" : "Log New Workout"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Workout Details */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-white font-semibold">Workout Name</Label>
                    <Label htmlFor="name" className="text-mild-dark font-semibold">Workout Name</Label>
                    {useCustomWorkoutName ? (
                      <div className="relative">
                        <Input
                          id="name"
                          {...register("name")}
                          placeholder="e.g., Morning Run"
                          className={`bg-white/80 border-gray-300 focus:border-gray-400 focus:ring-gray-400 text-black ${errors.name ? "border-red-500" : ""}`}
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setUseCustomWorkoutName(false)}
                          className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-600 hover:bg-gray-100"
                        >
                          Use suggestions
                        </Button>
                      </div>
                    ) : (
                      <Select
                        value={watch("name") || ""}
                        onValueChange={(value) => {
                          if (value === "__custom__") {
                            setUseCustomWorkoutName(true);
                            setValue("name", "");
                            return;
                          }
                          setValue("name", value);
                        }}
                      >
                        <SelectTrigger className={`bg-white/80 border-gray-300 focus:border-gray-400 focus:ring-gray-400 text-gray-900 ${errors.name ? "border-red-500" : ""}`}>
                          <SelectValue placeholder={selectedWorkoutType ? "Select a workout name" : "Select a workout name"} />
                        </SelectTrigger>
                        <SelectContent>
                          {(selectedWorkoutType ? getWorkoutNameSuggestions() : getAllWorkoutNameOptions()).map((name) => (
                            <SelectItem key={name} value={name}>{name}</SelectItem>
                          ))}
                          <SelectItem value="__custom__">Custom name…</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                    {errors.name && (
                      <p className="text-sm text-red-500">{errors.name.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="type" className="text-white font-semibold">Workout Type</Label>
                    <Label htmlFor="type" className="text-mild-dark font-semibold">Workout Type</Label>
                    <Select onValueChange={(value) => {
                      setValue("type", value);
                      setSelectedWorkoutType(value);
                    }}>
                    }} value={watch("type")}>
                      <SelectTrigger className={`bg-white/80 border-gray-300 focus:border-gray-400 focus:ring-gray-400 text-gray-900 ${errors.type ? "border-red-500" : ""}`}>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Strength Training">🏋️ Strength Training</SelectItem>
                        <SelectItem value="Cardio">🏃 Cardio</SelectItem>
                        <SelectItem value="Yoga">🧘 Yoga</SelectItem>
                        <SelectItem value="HIIT">⚡ HIIT</SelectItem>
                        <SelectItem value="Flexibility">🤸 Flexibility</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.type && (
                      <p className="text-sm text-red-500">{errors.type.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="duration" className="text-white font-semibold">Duration (minutes)</Label>
                    <Label htmlFor="duration" className="text-mild-dark font-semibold">Duration (minutes)</Label>
                    <Input
                      id="duration"
                      type="number"
                      {...register("duration")}
                      placeholder="e.g., 45"
                                              className={`bg-white/80 border-gray-300 focus:border-gray-400 focus:ring-gray-400 text-gray-900 ${errors.duration ? "border-red-500" : ""}`}
                                              className={`bg-white/80 border-gray-300 focus:border-gray-400 focus:ring-gray-400 text-black ${errors.duration ? "border-red-500" : ""}`}
                    />
                    {errors.duration && (
                      <p className="text-sm text-red-500">{errors.duration.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes" className="text-white font-semibold">Notes (Optional)</Label>
                  <Label htmlFor="notes" className="text-mild-dark font-semibold">Notes (Optional)</Label>
                  <Textarea
                    id="notes"
                    {...register("notes")}
                    placeholder="How did you feel? Any notes about the workout..."
                    rows={3}
                    className="bg-white/80 border-gray-300 text-gray-900 placeholder:text-gray-500 focus:border-gray-400 focus:ring-gray-400"
                  />
                </div>

                {/* Auto-Generate Workout Button */}
                <div className="flex justify-center">
                  <Button
                    type="button"
                    onClick={generateWorkoutSuggestion}
                    className="btn-mild text-white hover:shadow-lg glow-mild-warm"
                    disabled={!watch("name") || !watch("type") || !watch("duration")}
                  >
                    <Zap className="w-4 h-4 mr-2" />
                    Auto-Generate Workout
                  </Button>
                </div>

                {/* Exercises Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-white">Exercises</h3>
                    <h3 className="text-lg font-semibold text-mild-dark">Exercises</h3>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        onClick={() => setShowExerciseSuggestions(true)}
                        variant="outline"
                        className="bg-white/90 border-gray-300 text-gray-900 hover:bg-gray-100 font-medium"
                        disabled={!selectedWorkoutType}
                      >
                        <Search className="w-4 h-4 mr-2" />
                        Browse Exercises
                      </Button>
                      <Button
                        type="button"
                        onClick={addExercise}
                        variant="outline"
                        className="bg-white/90 border-gray-300 text-gray-900 hover:bg-gray-100 font-medium"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Custom Exercise
                      </Button>
                    </div>
                  </div>

                  {currentExercises.length === 0 ? (
                    <div className="text-center py-8 bg-white/5 rounded-lg">
                      <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-700 font-medium">No exercises added yet</p>
                      <p className="text-gray-600 text-sm">
                      <p className="text-mild-dark font-medium">No exercises added yet</p>
                      <p className="text-mild-medium text-sm">
                        {selectedWorkoutType 
                          ? "Click 'Browse Exercises' to see suggestions or 'Add Custom Exercise' to create your own"
                          : "Select a workout type first to see exercise suggestions"
                        }
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {currentExercises.map((exercise, index) => (
                        <Card key={exercise.id} className="bg-white/5 border-white/10">
                        <Card key={exercise.id} className="bg-white/60 border-gray-200">
                          <CardContent className="p-4">
                            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
                              <div>
                                <Label className="text-gray-800 text-sm font-semibold">Exercise</Label>
                                <Label className="text-mild-dark text-sm font-semibold">Exercise</Label>
                                <Input
                                  value={exercise.name}
                                  onChange={(e) => updateExercise(exercise.id, "name", e.target.value)}
                                  placeholder="e.g., Bench Press"
                                  className="bg-white/10 border-white/20 text-gray-900"
                                  className="bg-white/80 border-gray-300 text-black"
                                />
                              </div>
                              <div>
                                <Label className="text-gray-800 text-sm font-semibold">Sets</Label>
                                <Label className="text-mild-dark text-sm font-semibold">Sets</Label>
                                <Input
                                  type="number"
                                  value={exercise.sets}
                                  onChange={(e) => updateExercise(exercise.id, "sets", parseInt(e.target.value) || 0)}
                                  min="1"
                                  className="bg-white/10 border-white/20 text-gray-900"
                                  className="bg-white/80 border-gray-300 text-black"
                                />
                              </div>
                              <div>
                                <Label className="text-gray-800 text-sm font-semibold">Reps</Label>
                                <Label className="text-mild-dark text-sm font-semibold">Reps</Label>
                                <Input
                                  type="number"
                                  value={exercise.reps}
                                  onChange={(e) => updateExercise(exercise.id, "reps", parseInt(e.target.value) || 0)}
                                  min="1"
                                  className="bg-white/10 border-white/20 text-gray-900"
                                  className="bg-white/80 border-gray-300 text-black"
                                />
                              </div>
                              <div>
                                <Label className="text-gray-800 text-sm font-semibold">Weight (kg)</Label>
                                <Label className="text-mild-dark text-sm font-semibold">Weight (kg)</Label>
                                <Input
                                  type="number"
                                  value={exercise.weight || 0}
                                  onChange={(e) => updateExercise(exercise.id, "weight", parseFloat(e.target.value) || 0)}
                                  min="0"
                                  className="bg-white/10 border-white/20 text-gray-900"
                                  className="bg-white/80 border-gray-300 text-black"
                                />
                              </div>
                              <div className="flex items-end gap-2">
                                <div className="flex-1">
                                  <Label className="text-gray-800 text-sm font-semibold">Rest (sec)</Label>
                                  <Label className="text-mild-dark text-sm font-semibold">Rest (sec)</Label>
                                  <Input
                                    type="number"
                                    value={exercise.restTime}
                                    onChange={(e) => updateExercise(exercise.id, "restTime", parseInt(e.target.value) || 0)}
                                    min="0"
                                    className="bg-white/10 border-white/20 text-gray-900"
                                    className="bg-white/80 border-gray-300 text-black"
                                  />
                                </div>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => removeExercise(exercise.id)}
                                  className="text-red-400 hover:bg-red-400/10"
                                  className="text-red-500 hover:bg-red-100"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button type="submit" className="btn-mild text-white hover:shadow-lg glow-mild-warm">
                    {editingWorkout ? "Update Workout" : "Log Workout"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsAddingWorkout(false);
                      setEditingWorkout(null);
                      setCurrentExercises([]);
                      setSelectedWorkoutType("");
                      setSelectedCategory("all");
                      setShowExerciseSuggestions(false);
                      setShowWorkoutNameSuggestions(false);
                      setWorkoutNameSearchTerm("");
                      setShowWorkoutSuggestion(false);
                      reset();
                    }}
                    className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                    className="bg-white/90 border-gray-300 text-gray-900 hover:bg-gray-100 font-medium"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Exercise Suggestions Modal */}
        {showExerciseSuggestions && (
          <Card className="mb-8 bg-white/10 backdrop-blur-md border-white/20">
          <Card className="mb-8 card-mild border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
              <CardTitle className="text-mild-dark flex items-center gap-2">
                <Dumbbell className="w-5 h-5" />
                Exercise Suggestions for {selectedWorkoutType}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Search and Filter */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-white text-sm">Search Exercises</Label>
                  <Label className="text-mild-dark text-sm">Search Exercises</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/60" />
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      value={exerciseSearchTerm}
                      onChange={(e) => setExerciseSearchTerm(e.target.value)}
                      placeholder="Search exercises..."
                      className="pl-10 bg-white/10 border-white/20 text-white"
                      className="pl-10 bg-white/80 border-gray-300 text-black"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-white text-sm">Filter by Category</Label>
                  <Label className="text-mild-dark text-sm">Filter by Category</Label>
                                     <Select onValueChange={setSelectedCategory} value={selectedCategory}>
                     <SelectTrigger className="bg-white/10 border-white/20 text-white">
                     <SelectTrigger className="bg-white/80 border-gray-300 text-black">
                       <SelectValue placeholder="All categories" />
                     </SelectTrigger>
                     <SelectContent>
                       <SelectItem value="all">All categories</SelectItem>
                       {getCategoriesForWorkoutType(selectedWorkoutType).map(category => (
                         <SelectItem key={category} value={category}>{category}</SelectItem>
                       ))}
                     </SelectContent>
                   </Select>
                </div>
              </div>

              {/* Exercise List */}
              <div className="max-h-96 overflow-y-auto space-y-2">
                {getFilteredExercises().length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-white/60">No exercises found matching your criteria</p>
                    <p className="text-mild-medium">No exercises found matching your criteria</p>
                  </div>
                ) : (
                  getFilteredExercises().map((exercise, index) => (
                    <Card key={index} className="bg-white/5 border-white/10 hover:bg-white/10 transition-colors">
                    <Card key={index} className="bg-white/60 border-gray-200 hover:bg-white/80 transition-colors">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h4 className="text-white font-semibold">{exercise.name}</h4>
                            <div className="flex items-center gap-4 text-sm text-white/70 mt-1">
                            <h4 className="text-mild-dark font-semibold">{exercise.name}</h4>
                            <div className="flex items-center gap-4 text-sm text-mild-medium mt-1">
                              <span>Category: {exercise.category}</span>
                              <span>Default: {exercise.defaultSets} sets × {exercise.defaultReps} reps</span>
                              {exercise.defaultWeight > 0 && (
                                <span>Weight: {exercise.defaultWeight}kg</span>
                              )}
                            </div>
                          </div>
                          <Button
                            onClick={() => addExerciseFromSuggestion(exercise)}
                            size="sm"
                            className="bg-gradient-primary text-white hover:shadow-glow"
                            className="btn-mild text-white hover:shadow-lg glow-mild-warm"
                          >
                            <Plus className="w-4 h-4 mr-1" />
                            Add
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>

              <div className="flex justify-end">
                <Button
                  onClick={() => setShowExerciseSuggestions(false)}
                  variant="outline"
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                  className="bg-white/90 border-gray-300 text-gray-900 hover:bg-gray-100 font-medium"
                >
                  Close
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Workouts List */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white">Your Workouts</h2>
            <div className="text-white/80">
            <h2 className="text-2xl font-bold text-mild-dark">Your Workouts</h2>
            <div className="text-mild-medium">
              {workouts.length} workout{workouts.length !== 1 ? 's' : ''}
            </div>
          </div>

          {workouts.length === 0 ? (
            <Card className="bg-white/10 backdrop-blur-md border-white/20">
            <Card className="card-mild border-0 shadow-lg">
              <CardContent className="text-center py-12">
                <Activity className="w-16 h-16 text-white/40 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white mb-2">No Workouts Yet</h3>
                <p className="text-white/60 mb-4">
                <Activity className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-mild-dark mb-2">No Workouts Yet</h3>
                <p className="text-mild-medium mb-4">
                  Start by logging your first workout to track your fitness journey.
                </p>
                <Button
                  onClick={() => setIsAddingWorkout(true)}
                  className="bg-gradient-primary text-white hover:shadow-glow"
                  className="btn-mild text-white hover:shadow-lg glow-mild-warm"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Log Your First Workout
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {workouts.map((workout) => (
                <Card key={workout.id} className="bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/20 transition-all duration-300">
                <Card key={workout.id} className="card-mild border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{getWorkoutTypeIcon(workout.type)}</span>
                        <div>
                          <CardTitle className="text-white text-lg">{workout.name}</CardTitle>
                          <p className="text-white/60 text-sm">{workout.type}</p>
                          <CardTitle className="text-mild-dark text-lg">{workout.name}</CardTitle>
                          <p className="text-mild-medium text-sm">{workout.type}</p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => editWorkout(workout)}
                          className="text-white hover:bg-white/10"
                          className="text-gray-700 hover:bg-gray-100"
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteWorkout(workout.id)}
                          className="text-red-400 hover:bg-red-400/10"
                          className="text-red-500 hover:bg-red-50"
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-white/60" />
                        <span className="text-white/80">Duration:</span>
                        <span className="text-white font-semibold">{workout.duration} min</span>
                        <Clock className="w-4 h-4 text-mild-medium" />
                        <span className="text-mild-medium">Duration:</span>
                        <span className="text-mild-dark font-semibold">{workout.duration} min</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Target className="w-4 h-4 text-white/60" />
                        <span className="text-white/80">Exercises:</span>
                        <span className="text-white font-semibold">{getTotalExercises(workout)}</span>
                        <Target className="w-4 h-4 text-mild-medium" />
                        <span className="text-mild-medium">Exercises:</span>
                        <span className="text-mild-dark font-semibold">{getTotalExercises(workout)}</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4 text-white/60" />
                        <span className="text-white/80">Date:</span>
                        <span className="text-white">
                        <Calendar className="w-4 h-4 text-mild-medium" />
                        <span className="text-mild-medium">Date:</span>
                        <span className="text-mild-dark">
                          {new Date(workout.date).toLocaleDateString()}
                        </span>
                      </div>
                      {workout.notes && (
                        <p className="text-sm text-white/70">{workout.notes}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-white font-semibold text-sm">Exercises:</h4>
                      <h4 className="text-mild-dark font-semibold text-sm">Exercises:</h4>
                      <div className="space-y-1">
                        {workout.exercises.slice(0, 3).map((exercise, index) => (
                          <div key={index} className="text-sm text-white/80">
                          <div key={index} className="text-sm text-mild-medium">
                            • {exercise.name}: {exercise.sets} sets × {exercise.reps} reps
                            {exercise.weight && exercise.weight > 0 && ` @ ${exercise.weight}kg`}
                          </div>
                        ))}
                        {workout.exercises.length > 3 && (
                          <div className="text-sm text-white/60">
                          <div className="text-sm text-mild-medium">
                            +{workout.exercises.length - 3} more exercises
                          </div>
                        )}
                      </div>
                    </div>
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

export default WorkoutLog; 