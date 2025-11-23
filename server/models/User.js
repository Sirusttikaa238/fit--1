import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, 'Username is required'],
    unique: true,
    trim: true,
    minlength: [3, 'Username must be at least 3 characters long'],
    maxlength: [30, 'Username cannot exceed 30 characters'],
    index: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    trim: true,
    lowercase: true,
    match: [
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      'Please provide a valid email address'
    ],
    index: true
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters long']
  },
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
    maxlength: [100, 'Full name cannot exceed 100 characters']
  },
  // Enhanced Profile Information
  profile: {
    age: {
      type: Number,
      min: [13, 'Age must be at least 13'],
      max: [120, 'Age must be less than 120']
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer-not-to-say'],
      lowercase: true
    },
    height: {
      value: { type: Number, min: [50, 'Height must be at least 50cm'] },
      unit: { type: String, enum: ['cm', 'ft'], default: 'cm' }
    },
    weight: {
      value: { type: Number, min: [20, 'Weight must be at least 20kg'] },
      unit: { type: String, enum: ['kg', 'lbs'], default: 'kg' }
    },
    activityLevel: {
      type: String,
      enum: ['sedentary', 'lightly-active', 'moderately-active', 'very-active', 'extremely-active'],
      default: 'moderately-active'
    },
    fitnessGoals: [{
      type: String,
      enum: ['weight-loss', 'weight-gain', 'muscle-gain', 'endurance', 'strength', 'flexibility', 'general-fitness']
    }],
    targetWeight: {
      value: Number,
      unit: { type: String, enum: ['kg', 'lbs'], default: 'kg' }
    },
    medicalConditions: [String],
    preferences: {
      units: {
        weight: { type: String, enum: ['kg', 'lbs'], default: 'kg' },
        height: { type: String, enum: ['cm', 'ft'], default: 'cm' },
        distance: { type: String, enum: ['km', 'miles'], default: 'km' }
      },
      workoutReminders: { type: Boolean, default: true },
      nutritionTracking: { type: Boolean, default: true }
    }
  },
  // Goals and Targets
  goals: {
    weeklyWorkouts: { type: Number, default: 3, min: 1, max: 14 },
    dailyCalorieTarget: { type: Number, min: 800, max: 5000 },
    weeklyCalorieTarget: { type: Number },
    proteinTarget: { type: Number, min: 0 }, // grams per day
    waterIntakeTarget: { type: Number, default: 2000 }, // ml per day
    sleepTarget: { type: Number, default: 8, min: 4, max: 12 }, // hours per day
    stepTarget: { type: Number, default: 10000 }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Indexes are now defined in the schema fields above

// Hash password before saving
userSchema.pre('save', async function(next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) return next();
  
  try {
    // Hash password with cost of 12
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Instance method to check password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Instance method to calculate BMI
userSchema.methods.calculateBMI = function() {
  if (!this.profile?.height?.value || !this.profile?.weight?.value) {
    return null;
  }
  
  let heightInM = this.profile.height.value;
  let weightInKg = this.profile.weight.value;
  
  // Convert height to meters if in feet
  if (this.profile.height.unit === 'ft') {
    heightInM = heightInM * 0.3048;
  } else {
    heightInM = heightInM / 100; // cm to m
  }
  
  // Convert weight to kg if in lbs
  if (this.profile.weight.unit === 'lbs') {
    weightInKg = weightInKg * 0.453592;
  }
  
  const bmi = weightInKg / (heightInM * heightInM);
  return Math.round(bmi * 10) / 10;
};

// Instance method to calculate target daily calories (Mifflin-St Jeor Equation)
userSchema.methods.calculateTargetCalories = function() {
  if (!this.profile?.age || !this.profile?.height?.value || !this.profile?.weight?.value || !this.profile?.gender) {
    return null;
  }
  
  let weightInKg = this.profile.weight.value;
  let heightInCm = this.profile.height.value;
  
  // Convert to metric if needed
  if (this.profile.weight.unit === 'lbs') {
    weightInKg = weightInKg * 0.453592;
  }
  if (this.profile.height.unit === 'ft') {
    heightInCm = heightInCm * 30.48;
  }
  
  // Calculate BMR (Basal Metabolic Rate)
  let bmr;
  if (this.profile.gender === 'male') {
    bmr = 10 * weightInKg + 6.25 * heightInCm - 5 * this.profile.age + 5;
  } else {
    bmr = 10 * weightInKg + 6.25 * heightInCm - 5 * this.profile.age - 161;
  }
  
  // Apply activity level multiplier
  const activityMultipliers = {
    'sedentary': 1.2,
    'lightly-active': 1.375,
    'moderately-active': 1.55,
    'very-active': 1.725,
    'extremely-active': 1.9
  };
  
  const multiplier = activityMultipliers[this.profile.activityLevel] || 1.55;
  const tdee = bmr * multiplier;
  
  // Adjust based on fitness goals
  let targetCalories = tdee;
  if (this.profile.fitnessGoals?.includes('weight-loss')) {
    targetCalories = tdee - 500; // 500 calorie deficit for ~1lb/week loss
  } else if (this.profile.fitnessGoals?.includes('weight-gain') || this.profile.fitnessGoals?.includes('muscle-gain')) {
    targetCalories = tdee + 300; // 300 calorie surplus for weight/muscle gain
  }
  
  return Math.round(targetCalories);
};

// Instance method to get user data without password
userSchema.methods.toJSON = function() {
  const userObject = this.toObject();
  delete userObject.password;
  
  // Add calculated fields
  userObject.calculatedBMI = this.calculateBMI();
  userObject.calculatedTargetCalories = this.calculateTargetCalories();
  
  return userObject;
};

const User = mongoose.model('User', userSchema);

export default User;