import mongoose from 'mongoose';

const planExerciseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Exercise name is required'],
    trim: true
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  targetSets: {
    type: Number,
    required: [true, 'Target sets are required'],
    min: [1, 'Target sets must be at least 1']
  },
  targetReps: {
    type: String, // Can be "8-12", "10", "AMRAP", etc.
    required: [true, 'Target reps are required']
  },
  targetWeight: {
    value: { type: Number, min: [0, 'Weight cannot be negative'] },
    unit: { type: String, enum: ['kg', 'lbs'], default: 'kg' }
  },
  targetDuration: {
    type: Number, // in minutes
    min: [0, 'Duration cannot be negative']
  },
  restTime: {
    type: Number, // in seconds
    min: [0, 'Rest time cannot be negative'],
    default: 60
  },
  instructions: {
    type: String,
    maxlength: [1000, 'Instructions cannot exceed 1000 characters']
  },
  muscleGroups: [{
    type: String,
    enum: [
      'chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms',
      'abs', 'obliques', 'lower-back', 'glutes', 'quadriceps', 
      'hamstrings', 'calves', 'cardio', 'full-body'
    ]
  }],
  equipment: [{
    type: String,
    enum: [
      'barbell', 'dumbbell', 'kettlebell', 'resistance-band', 'cable-machine',
      'pull-up-bar', 'bench', 'squat-rack', 'treadmill', 'bike', 'rowing-machine',
      'bodyweight', 'medicine-ball', 'bosu-ball', 'stability-ball', 'other'
    ]
  }],
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'intermediate'
  },
  order: {
    type: Number,
    required: [true, 'Exercise order is required'],
    min: [1, 'Order must be at least 1']
  }
});

const workoutDaySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Workout day name is required'],
    trim: true
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  exercises: [planExerciseSchema],
  estimatedDuration: {
    type: Number, // in minutes
    required: [true, 'Estimated duration is required'],
    min: [5, 'Duration must be at least 5 minutes']
  },
  targetMuscleGroups: [{
    type: String,
    enum: [
      'chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms',
      'abs', 'obliques', 'lower-back', 'glutes', 'quadriceps', 
      'hamstrings', 'calves', 'cardio', 'full-body'
    ]
  }],
  intensity: {
    type: String,
    enum: ['low', 'moderate', 'high', 'very-high'],
    default: 'moderate'
  },
  dayOfWeek: {
    type: Number, // 0 = Sunday, 1 = Monday, etc.
    min: [0, 'Day of week must be 0-6'],
    max: [6, 'Day of week must be 0-6']
  },
  isRestDay: {
    type: Boolean,
    default: false
  },
  notes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  }
});

const workoutPlanSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Plan name is required'],
    trim: true,
    maxlength: [100, 'Plan name cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Creator ID is required']
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  isTemplate: {
    type: Boolean,
    default: false
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'strength-training', 'cardio', 'hiit', 'bodybuilding', 'powerlifting',
      'crossfit', 'yoga', 'pilates', 'weight-loss', 'muscle-gain',
      'endurance', 'flexibility', 'rehabilitation', 'beginner', 'general-fitness'
    ]
  },
  difficulty: {
    type: String,
    required: [true, 'Difficulty is required'],
    enum: ['beginner', 'intermediate', 'advanced']
  },
  duration: {
    weeks: {
      type: Number,
      required: [true, 'Plan duration in weeks is required'],
      min: [1, 'Duration must be at least 1 week'],
      max: [52, 'Duration cannot exceed 52 weeks']
    },
    daysPerWeek: {
      type: Number,
      required: [true, 'Days per week is required'],
      min: [1, 'Must have at least 1 day per week'],
      max: [7, 'Cannot exceed 7 days per week']
    }
  },
  workoutDays: [workoutDaySchema],
  goals: [{
    type: String,
    enum: ['weight-loss', 'weight-gain', 'muscle-gain', 'endurance', 'strength', 'flexibility', 'general-fitness']
  }],
  targetAudience: {
    fitnessLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      required: true
    },
    ageRange: {
      min: { type: Number, min: 13, max: 100 },
      max: { type: Number, min: 13, max: 100 }
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'all'],
      default: 'all'
    }
  },
  equipment: [{
    type: String,
    enum: [
      'barbell', 'dumbbell', 'kettlebell', 'resistance-band', 'cable-machine',
      'pull-up-bar', 'bench', 'squat-rack', 'treadmill', 'bike', 'rowing-machine',
      'bodyweight', 'medicine-ball', 'bosu-ball', 'stability-ball', 'gym-access', 'home-gym', 'minimal-equipment'
    ]
  }],
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Tag cannot exceed 30 characters']
  }],
  rating: {
    average: { type: Number, min: 0, max: 5, default: 0 },
    count: { type: Number, min: 0, default: 0 }
  },
  usage: {
    timesUsed: { type: Number, min: 0, default: 0 },
    activeUsers: { type: Number, min: 0, default: 0 }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes for better query performance
workoutPlanSchema.index({ createdBy: 1 });
workoutPlanSchema.index({ isPublic: 1, isActive: 1 });
workoutPlanSchema.index({ category: 1, difficulty: 1 });
workoutPlanSchema.index({ 'rating.average': -1 });
workoutPlanSchema.index({ 'usage.timesUsed': -1 });

// Virtual for total estimated time per week
workoutPlanSchema.virtual('totalWeeklyDuration').get(function() {
  return this.workoutDays.reduce((total, day) => {
    return total + (day.isRestDay ? 0 : day.estimatedDuration);
  }, 0);
});

// Method to get plan summary
workoutPlanSchema.methods.getSummary = function() {
  const workoutDaysCount = this.workoutDays.filter(day => !day.isRestDay).length;
  const restDaysCount = this.workoutDays.filter(day => day.isRestDay).length;
  
  const muscleGroups = [...new Set(
    this.workoutDays.flatMap(day => day.targetMuscleGroups)
  )];
  
  const totalExercises = this.workoutDays.reduce((total, day) => {
    return total + day.exercises.length;
  }, 0);
  
  return {
    workoutDaysCount,
    restDaysCount,
    totalWeeklyDuration: this.totalWeeklyDuration,
    muscleGroups,
    totalExercises,
    averageWorkoutDuration: workoutDaysCount > 0 ? Math.round(this.totalWeeklyDuration / workoutDaysCount) : 0
  };
};

// Static method to find plans by criteria
workoutPlanSchema.statics.findByFilters = function(filters) {
  const query = { isActive: true };
  
  if (filters.category) query.category = filters.category;
  if (filters.difficulty) query.difficulty = filters.difficulty;
  if (filters.isPublic !== undefined) query.isPublic = filters.isPublic;
  if (filters.goals && filters.goals.length > 0) {
    query.goals = { $in: filters.goals };
  }
  if (filters.equipment && filters.equipment.length > 0) {
    query.equipment = { $in: filters.equipment };
  }
  if (filters.daysPerWeek) {
    query['duration.daysPerWeek'] = filters.daysPerWeek;
  }
  if (filters.maxWeeks) {
    query['duration.weeks'] = { $lte: filters.maxWeeks };
  }
  
  return this.find(query)
    .populate('createdBy', 'username fullName')
    .sort({ 'rating.average': -1, 'usage.timesUsed': -1 });
};

const WorkoutPlan = mongoose.model('WorkoutPlan', workoutPlanSchema);

export default WorkoutPlan;