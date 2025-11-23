import mongoose from 'mongoose';

const reminderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  title: {
    type: String,
    required: [true, 'Reminder title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  type: {
    type: String,
    required: [true, 'Reminder type is required'],
    enum: [
      'workout', 'meal', 'water', 'medication', 'weigh-in', 
      'sleep', 'supplement', 'measurement', 'goal-check', 'custom'
    ]
  },
  frequency: {
    type: String,
    required: [true, 'Frequency is required'],
    enum: ['once', 'daily', 'weekly', 'monthly', 'custom']
  },
  scheduledTime: {
    type: Date,
    required: [true, 'Scheduled time is required'],
    index: true
  },
  // For recurring reminders
  recurrence: {
    interval: {
      type: Number, // For custom frequency (e.g., every 2 days)
      min: [1, 'Interval must be at least 1']
    },
    daysOfWeek: [{
      type: Number, // 0 = Sunday, 1 = Monday, etc.
      min: [0, 'Day must be 0-6'],
      max: [6, 'Day must be 0-6']
    }],
    endDate: {
      type: Date
    },
    maxOccurrences: {
      type: Number,
      min: [1, 'Max occurrences must be at least 1']
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isCompleted: {
    type: Boolean,
    default: false
  },
  completedAt: {
    type: Date
  },
  snoozeUntil: {
    type: Date
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  category: {
    type: String,
    maxlength: [50, 'Category cannot exceed 50 characters']
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Tag cannot exceed 30 characters']
  }],
  // Notification settings
  notifications: {
    push: { type: Boolean, default: true },
    email: { type: Boolean, default: false },
    sms: { type: Boolean, default: false }
  },
  // Reminder specific data
  metadata: {
    workoutPlanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'WorkoutPlan'
    },
    targetAmount: Number, // For water, calories, etc.
    unit: String, // ml, calories, etc.
    notes: String
  }
}, {
  timestamps: true
});

// Indexes for better query performance
reminderSchema.index({ userId: 1, scheduledTime: 1 });
reminderSchema.index({ userId: 1, type: 1, isActive: 1 });
reminderSchema.index({ scheduledTime: 1, isActive: 1 });

// Virtual for checking if reminder is overdue
reminderSchema.virtual('isOverdue').get(function() {
  return this.scheduledTime < new Date() && !this.isCompleted && this.isActive;
});

// Virtual for checking if reminder is snoozed
reminderSchema.virtual('isSnoozed').get(function() {
  return this.snoozeUntil && this.snoozeUntil > new Date();
});

// Method to mark reminder as completed
reminderSchema.methods.markCompleted = function() {
  this.isCompleted = true;
  this.completedAt = new Date();
  return this.save();
};

// Method to snooze reminder
reminderSchema.methods.snooze = function(minutes = 15) {
  this.snoozeUntil = new Date(Date.now() + minutes * 60 * 1000);
  return this.save();
};

// Method to generate next occurrence for recurring reminders
reminderSchema.methods.generateNextOccurrence = function() {
  if (this.frequency === 'once') {
    return null;
  }
  
  let nextDate = new Date(this.scheduledTime);
  
  switch (this.frequency) {
    case 'daily':
      nextDate.setDate(nextDate.getDate() + 1);
      break;
    case 'weekly':
      nextDate.setDate(nextDate.getDate() + 7);
      break;
    case 'monthly':
      nextDate.setMonth(nextDate.getMonth() + 1);
      break;
    case 'custom':
      if (this.recurrence?.interval) {
        nextDate.setDate(nextDate.getDate() + this.recurrence.interval);
      }
      break;
  }
  
  // Check if we've reached the end date or max occurrences
  if (this.recurrence?.endDate && nextDate > this.recurrence.endDate) {
    return null;
  }
  
  return nextDate;
};

// Static method to get active reminders for a user
reminderSchema.statics.getActiveReminders = function(userId, startDate, endDate) {
  const query = {
    userId,
    isActive: true,
    scheduledTime: {
      $gte: startDate || new Date(),
      $lte: endDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // Next 7 days
    }
  };
  
  return this.find(query).sort({ scheduledTime: 1 });
};

// Static method to get overdue reminders
reminderSchema.statics.getOverdueReminders = function(userId) {
  return this.find({
    userId,
    isActive: true,
    isCompleted: false,
    scheduledTime: { $lt: new Date() },
    $or: [
      { snoozeUntil: { $exists: false } },
      { snoozeUntil: { $lt: new Date() } }
    ]
  }).sort({ scheduledTime: 1 });
};

// Static method to get reminders by type
reminderSchema.statics.getRemindersByType = function(userId, type, limit = 10) {
  return this.find({
    userId,
    type,
    isActive: true
  })
  .sort({ scheduledTime: -1 })
  .limit(limit);
};

const Reminder = mongoose.model('Reminder', reminderSchema);

export default Reminder;