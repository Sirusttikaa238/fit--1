import mongoose from 'mongoose';

const exerciseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Exercise name is required'],
    trim: true
  },
  sets: {
    type: Number,
    required: [true, 'Number of sets is required'],
    min: [1, 'Sets must be at least 1']
  },
  reps: {
    type: Number,
    min: [0, 'Reps cannot be negative']
  },
  weight: {
    value: { type: Number, min: [0, 'Weight cannot be negative'], default: 0 },
    unit: { type: String, enum: ['kg', 'lbs'], default: 'kg' }
  },
  duration: {
    type: Number, // in minutes
    min: [0, 'Duration cannot be negative']
  },
  distance: {
    value: { type: Number, min: [0, 'Distance cannot be negative'] },
    unit: { type: String, enum: ['km', 'miles', 'm', 'ft'], default: 'km' }
  },
  restTime: {
    type: Number, // in seconds
    min: [0, 'Rest time cannot be negative'],
    default: 60
  },
  notes: {
    type: String,
    maxlength: [500, 'Exercise notes cannot exceed 500 characters']
  }
});

const workoutSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  name: {
    type: String,
    required: [true, 'Workout name is required'],
    trim: true,
    maxlength: [100, 'Workout name cannot exceed 100 characters']
  },
  type: {
    type: String,
    required: [true, 'Workout type is required'],
    enum: [
      'strength-training',
      'cardio',
      'hiit',
      'yoga',
      'pilates',
      'crossfit',
      'running',
      'cycling',
      'swimming',
      'sports',
      'flexibility',
      'other'
    ]
  },
  exercises: [exerciseSchema],
  duration: {
    type: Number, // in minutes
    required: [true, 'Workout duration is required'],
    min: [1, 'Duration must be at least 1 minute']
  },
  caloriesBurned: {
    type: Number,
    min: [0, 'Calories burned cannot be negative'],
    default: 0
  },
  intensity: {
    type: String,
    enum: ['low', 'moderate', 'high', 'very-high'],
    default: 'moderate'
  },
  date: {
    type: Date,
    required: [true, 'Workout date is required'],
    index: true
  },
  startTime: {
    type: Date
  },
  endTime: {
    type: Date
  },
  location: {
    type: String,
    maxlength: [100, 'Location cannot exceed 100 characters']
  },
  notes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Tag cannot exceed 30 characters']
  }],
  isCompleted: {
    type: Boolean,
    default: true
  },
  rating: {
    type: Number,
    min: [1, 'Rating must be between 1 and 5'],
    max: [5, 'Rating must be between 1 and 5']
  }
}, {
  timestamps: true
});

// Indexes for better query performance
workoutSchema.index({ userId: 1, date: -1 });
workoutSchema.index({ userId: 1, type: 1 });
workoutSchema.index({ userId: 1, createdAt: -1 });

// Virtual for workout duration in hours
workoutSchema.virtual('durationInHours').get(function() {
  return Math.round((this.duration / 60) * 100) / 100;
});

// Method to calculate estimated calories if not provided
workoutSchema.methods.calculateEstimatedCalories = function(userWeight = 70) {
  // Calories per minute based on workout type and intensity (for 70kg person)
  const calorieRates = {
    'strength-training': { low: 3, moderate: 4, high: 5, 'very-high': 6 },
    'cardio': { low: 5, moderate: 7, high: 9, 'very-high': 11 },
    'hiit': { low: 7, moderate: 9, high: 12, 'very-high': 15 },
    'yoga': { low: 2, moderate: 3, high: 4, 'very-high': 5 },
    'pilates': { low: 3, moderate: 4, high: 5, 'very-high': 6 },
    'crossfit': { low: 6, moderate: 8, high: 10, 'very-high': 12 },
    'running': { low: 8, moderate: 10, high: 12, 'very-high': 15 },
    'cycling': { low: 4, moderate: 6, high: 8, 'very-high': 10 },
    'swimming': { low: 6, moderate: 8, high: 10, 'very-high': 12 },
    'sports': { low: 5, moderate: 7, high: 9, 'very-high': 11 },
    'flexibility': { low: 2, moderate: 2.5, high: 3, 'very-high': 3.5 },
    'other': { low: 3, moderate: 4, high: 5, 'very-high': 6 }
  };
  
  const rate = calorieRates[this.type]?.[this.intensity] || 4;
  const weightMultiplier = userWeight / 70; // Adjust for user's weight
  
  return Math.round(rate * this.duration * weightMultiplier);
};

const Workout = mongoose.model('Workout', workoutSchema);

export default Workout;