import mongoose from 'mongoose';

const foodItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Food name is required'],
    trim: true
  },
  quantity: {
    value: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0.1, 'Quantity must be at least 0.1']
    },
    unit: {
      type: String,
      required: [true, 'Unit is required'],
      enum: ['g', 'kg', 'ml', 'l', 'cup', 'tbsp', 'tsp', 'piece', 'slice', 'serving']
    }
  },
  calories: {
    type: Number,
    required: [true, 'Calories are required'],
    min: [0, 'Calories cannot be negative']
  },
  macros: {
    protein: {
      type: Number,
      required: [true, 'Protein content is required'],
      min: [0, 'Protein cannot be negative']
    },
    carbs: {
      type: Number,
      required: [true, 'Carbohydrates content is required'],
      min: [0, 'Carbohydrates cannot be negative']
    },
    fat: {
      type: Number,
      required: [true, 'Fat content is required'],
      min: [0, 'Fat cannot be negative']
    },
    fiber: {
      type: Number,
      min: [0, 'Fiber cannot be negative'],
      default: 0
    },
    sugar: {
      type: Number,
      min: [0, 'Sugar cannot be negative'],
      default: 0
    }
  },
  micronutrients: {
    sodium: { type: Number, min: 0, default: 0 }, // mg
    potassium: { type: Number, min: 0, default: 0 }, // mg
    calcium: { type: Number, min: 0, default: 0 }, // mg
    iron: { type: Number, min: 0, default: 0 }, // mg
    vitaminC: { type: Number, min: 0, default: 0 }, // mg
    vitaminD: { type: Number, min: 0, default: 0 } // IU
  }
});

const nutritionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
    index: true
  },
  mealType: {
    type: String,
    required: [true, 'Meal type is required'],
    enum: ['breakfast', 'lunch', 'dinner', 'snack', 'pre-workout', 'post-workout'],
    lowercase: true
  },
  foods: [foodItemSchema],
  totalCalories: {
    type: Number,
    required: [true, 'Total calories are required'],
    min: [0, 'Total calories cannot be negative']
  },
  totalMacros: {
    protein: {
      type: Number,
      required: [true, 'Total protein is required'],
      min: [0, 'Total protein cannot be negative']
    },
    carbs: {
      type: Number,
      required: [true, 'Total carbohydrates are required'],
      min: [0, 'Total carbohydrates cannot be negative']
    },
    fat: {
      type: Number,
      required: [true, 'Total fat is required'],
      min: [0, 'Total fat cannot be negative']
    },
    fiber: {
      type: Number,
      min: [0, 'Total fiber cannot be negative'],
      default: 0
    }
  },
  waterIntake: {
    type: Number, // in ml
    min: [0, 'Water intake cannot be negative'],
    default: 0
  },
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters']
  },
  mood: {
    type: String,
    enum: ['very-poor', 'poor', 'neutral', 'good', 'excellent']
  },
  energyLevel: {
    type: String,
    enum: ['very-low', 'low', 'moderate', 'high', 'very-high']
  }
}, {
  timestamps: true
});

// Indexes for better query performance
nutritionSchema.index({ userId: 1, date: -1 });
nutritionSchema.index({ userId: 1, mealType: 1, date: -1 });

// Pre-save middleware to calculate totals
nutritionSchema.pre('save', function(next) {
  if (this.foods && this.foods.length > 0) {
    this.totalCalories = this.foods.reduce((sum, food) => sum + food.calories, 0);
    this.totalMacros = {
      protein: this.foods.reduce((sum, food) => sum + food.macros.protein, 0),
      carbs: this.foods.reduce((sum, food) => sum + food.macros.carbs, 0),
      fat: this.foods.reduce((sum, food) => sum + food.macros.fat, 0),
      fiber: this.foods.reduce((sum, food) => sum + (food.macros.fiber || 0), 0)
    };
  }
  next();
});

// Static method to get daily nutrition summary
nutritionSchema.statics.getDailySummary = async function(userId, date) {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);
  
  const meals = await this.find({
    userId,
    date: { $gte: startOfDay, $lte: endOfDay }
  }).sort({ createdAt: 1 });
  
  const summary = {
    totalCalories: 0,
    totalMacros: { protein: 0, carbs: 0, fat: 0, fiber: 0 },
    totalWater: 0,
    mealBreakdown: {
      breakfast: { calories: 0, macros: { protein: 0, carbs: 0, fat: 0, fiber: 0 } },
      lunch: { calories: 0, macros: { protein: 0, carbs: 0, fat: 0, fiber: 0 } },
      dinner: { calories: 0, macros: { protein: 0, carbs: 0, fat: 0, fiber: 0 } },
      snack: { calories: 0, macros: { protein: 0, carbs: 0, fat: 0, fiber: 0 } },
      'pre-workout': { calories: 0, macros: { protein: 0, carbs: 0, fat: 0, fiber: 0 } },
      'post-workout': { calories: 0, macros: { protein: 0, carbs: 0, fat: 0, fiber: 0 } }
    },
    meals
  };
  
  meals.forEach(meal => {
    summary.totalCalories += meal.totalCalories;
    summary.totalMacros.protein += meal.totalMacros.protein;
    summary.totalMacros.carbs += meal.totalMacros.carbs;
    summary.totalMacros.fat += meal.totalMacros.fat;
    summary.totalMacros.fiber += meal.totalMacros.fiber;
    summary.totalWater += meal.waterIntake;
    
    if (summary.mealBreakdown[meal.mealType]) {
      summary.mealBreakdown[meal.mealType].calories += meal.totalCalories;
      summary.mealBreakdown[meal.mealType].macros.protein += meal.totalMacros.protein;
      summary.mealBreakdown[meal.mealType].macros.carbs += meal.totalMacros.carbs;
      summary.mealBreakdown[meal.mealType].macros.fat += meal.totalMacros.fat;
      summary.mealBreakdown[meal.mealType].macros.fiber += meal.totalMacros.fiber;
    }
  });
  
  return summary;
};

const Nutrition = mongoose.model('Nutrition', nutritionSchema);

export default Nutrition;