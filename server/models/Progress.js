import mongoose from 'mongoose';

const measurementSchema = new mongoose.Schema({
  type: {
    type: String,
    required: [true, 'Measurement type is required'],
    enum: [
      'weight', 'body-fat', 'muscle-mass', 'bmi', 'waist', 'chest', 
      'arms', 'thighs', 'hips', 'neck', 'shoulders', 'forearms', 'calves'
    ]
  },
  value: {
    type: Number,
    required: [true, 'Measurement value is required'],
    min: [0, 'Measurement value cannot be negative']
  },
  unit: {
    type: String,
    required: [true, 'Unit is required'],
    enum: ['kg', 'lbs', 'cm', 'inches', '%']
  },
  notes: {
    type: String,
    maxlength: [200, 'Notes cannot exceed 200 characters']
  }
});

const progressSchema = new mongoose.Schema({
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
  measurements: [measurementSchema],
  photos: [{
    url: {
      type: String,
      required: [true, 'Photo URL is required']
    },
    type: {
      type: String,
      enum: ['front', 'side', 'back', 'other'],
      default: 'front'
    },
    description: {
      type: String,
      maxlength: [200, 'Description cannot exceed 200 characters']
    }
  }],
  mood: {
    type: String,
    enum: ['very-poor', 'poor', 'neutral', 'good', 'excellent']
  },
  energyLevel: {
    type: String,
    enum: ['very-low', 'low', 'moderate', 'high', 'very-high']
  },
  sleepQuality: {
    type: String,
    enum: ['very-poor', 'poor', 'fair', 'good', 'excellent']
  },
  sleepHours: {
    type: Number,
    min: [0, 'Sleep hours cannot be negative'],
    max: [24, 'Sleep hours cannot exceed 24']
  },
  stressLevel: {
    type: String,
    enum: ['very-low', 'low', 'moderate', 'high', 'very-high']
  },
  // Fitness metrics
  fitnessMetrics: {
    restingHeartRate: {
      type: Number,
      min: [30, 'Resting heart rate too low'],
      max: [200, 'Resting heart rate too high']
    },
    bloodPressure: {
      systolic: {
        type: Number,
        min: [70, 'Systolic pressure too low'],
        max: [250, 'Systolic pressure too high']
      },
      diastolic: {
        type: Number,
        min: [40, 'Diastolic pressure too low'],
        max: [150, 'Diastolic pressure too high']
      }
    },
    vo2Max: {
      type: Number,
      min: [10, 'VO2 Max too low'],
      max: [100, 'VO2 Max too high']
    }
  },
  // Achievement tracking
  achievements: [{
    type: {
      type: String,
      enum: [
        'weight-milestone', 'workout-streak', 'personal-record', 
        'goal-achieved', 'consistency', 'transformation'
      ]
    },
    title: {
      type: String,
      required: [true, 'Achievement title is required']
    },
    description: String,
    value: Number,
    unit: String,
    earnedAt: {
      type: Date,
      default: Date.now
    }
  }],
  notes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  isPublic: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for better query performance
progressSchema.index({ userId: 1, date: -1 });
progressSchema.index({ userId: 1, 'measurements.type': 1, date: -1 });

// Virtual for BMI calculation if weight and height measurements exist
progressSchema.virtual('calculatedBMI').get(function() {
  const weightMeasurement = this.measurements.find(m => m.type === 'weight');
  // Note: Height would typically come from user profile, not daily measurements
  // This is just for cases where height is also measured
  const heightMeasurement = this.measurements.find(m => m.type === 'height');
  
  if (weightMeasurement && heightMeasurement) {
    let weightInKg = weightMeasurement.value;
    let heightInM = heightMeasurement.value;
    
    if (weightMeasurement.unit === 'lbs') {
      weightInKg = weightInKg * 0.453592;
    }
    if (heightMeasurement.unit === 'inches') {
      heightInM = heightInM * 0.0254;
    } else if (heightMeasurement.unit === 'cm') {
      heightInM = heightInM / 100;
    }
    
    return Math.round((weightInKg / (heightInM * heightInM)) * 10) / 10;
  }
  
  return null;
});

// Method to get measurement by type
progressSchema.methods.getMeasurement = function(type) {
  return this.measurements.find(m => m.type === type);
};

// Static method to get progress trend for a specific measurement
progressSchema.statics.getProgressTrend = async function(userId, measurementType, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  const progressEntries = await this.find({
    userId,
    date: { $gte: startDate },
    'measurements.type': measurementType
  })
  .sort({ date: 1 })
  .select('date measurements');
  
  const trend = progressEntries.map(entry => {
    const measurement = entry.measurements.find(m => m.type === measurementType);
    return {
      date: entry.date,
      value: measurement ? measurement.value : null,
      unit: measurement ? measurement.unit : null
    };
  }).filter(item => item.value !== null);
  
  // Calculate trend direction
  let trendDirection = 'stable';
  if (trend.length >= 2) {
    const firstValue = trend[0].value;
    const lastValue = trend[trend.length - 1].value;
    const percentChange = ((lastValue - firstValue) / firstValue) * 100;
    
    if (percentChange > 2) {
      trendDirection = 'increasing';
    } else if (percentChange < -2) {
      trendDirection = 'decreasing';
    }
  }
  
  return {
    measurementType,
    trend,
    trendDirection,
    totalEntries: trend.length,
    dateRange: {
      start: startDate,
      end: new Date()
    }
  };
};

// Static method to get latest measurements for all types
progressSchema.statics.getLatestMeasurements = async function(userId) {
  const latestProgress = await this.findOne({
    userId,
    measurements: { $exists: true, $ne: [] }
  })
  .sort({ date: -1 })
  .select('date measurements');
  
  if (!latestProgress) {
    return null;
  }
  
  const measurementsByType = {};
  latestProgress.measurements.forEach(measurement => {
    measurementsByType[measurement.type] = {
      value: measurement.value,
      unit: measurement.unit,
      date: latestProgress.date,
      notes: measurement.notes
    };
  });
  
  return measurementsByType;
};

// Static method to get progress summary
progressSchema.statics.getProgressSummary = async function(userId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  const progressEntries = await this.find({
    userId,
    date: { $gte: startDate }
  }).sort({ date: -1 });
  
  const summary = {
    totalEntries: progressEntries.length,
    latestEntry: progressEntries[0] || null,
    measurementTypes: [],
    achievements: [],
    averages: {}
  };
  
  // Collect all measurement types
  const measurementTypes = new Set();
  progressEntries.forEach(entry => {
    entry.measurements.forEach(measurement => {
      measurementTypes.add(measurement.type);
    });
    summary.achievements.push(...entry.achievements);
  });
  
  summary.measurementTypes = Array.from(measurementTypes);
  
  // Calculate averages for numeric fields
  if (progressEntries.length > 0) {
    const moodValues = progressEntries.filter(e => e.mood).map(e => {
      const moodMap = { 'very-poor': 1, 'poor': 2, 'neutral': 3, 'good': 4, 'excellent': 5 };
      return moodMap[e.mood];
    });
    
    const energyValues = progressEntries.filter(e => e.energyLevel).map(e => {
      const energyMap = { 'very-low': 1, 'low': 2, 'moderate': 3, 'high': 4, 'very-high': 5 };
      return energyMap[e.energyLevel];
    });
    
    const sleepHours = progressEntries.filter(e => e.sleepHours).map(e => e.sleepHours);
    
    if (moodValues.length > 0) {
      summary.averages.mood = Math.round((moodValues.reduce((a, b) => a + b, 0) / moodValues.length) * 10) / 10;
    }
    
    if (energyValues.length > 0) {
      summary.averages.energy = Math.round((energyValues.reduce((a, b) => a + b, 0) / energyValues.length) * 10) / 10;
    }
    
    if (sleepHours.length > 0) {
      summary.averages.sleep = Math.round((sleepHours.reduce((a, b) => a + b, 0) / sleepHours.length) * 10) / 10;
    }
  }
  
  return summary;
};

const Progress = mongoose.model('Progress', progressSchema);

export default Progress;