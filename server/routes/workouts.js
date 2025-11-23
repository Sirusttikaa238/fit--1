import express from 'express';
import { body, query, validationResult } from 'express-validator';
import Workout from '../models/Workout.js';
import User from '../models/User.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get user workouts with pagination and filtering
router.get('/', [
  authenticateToken,
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('type').optional().isIn([
    'strength-training', 'cardio', 'hiit', 'yoga', 'pilates', 'crossfit',
    'running', 'cycling', 'swimming', 'sports', 'flexibility', 'other'
  ]).withMessage('Invalid workout type'),
  query('startDate').optional().isISO8601().withMessage('Start date must be valid ISO date'),
  query('endDate').optional().isISO8601().withMessage('End date must be valid ISO date')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build query
    const query = { userId: req.user.id };
    
    if (req.query.type) {
      query.type = req.query.type;
    }
    
    if (req.query.startDate || req.query.endDate) {
      query.date = {};
      if (req.query.startDate) {
        query.date.$gte = new Date(req.query.startDate);
      }
      if (req.query.endDate) {
        query.date.$lte = new Date(req.query.endDate);
      }
    }

    const workouts = await Workout.find(query)
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Workout.countDocuments(query);

    res.json({
      success: true,
      message: 'Workouts retrieved successfully',
      data: {
        workouts,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get workouts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving workouts'
    });
  }
});

// Get recent workouts (for dashboard)
router.get('/recent', authenticateToken, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 5;
    
    const workouts = await Workout.find({ userId: req.user.id })
      .sort({ date: -1, createdAt: -1 })
      .limit(limit)
      .select('name type duration caloriesBurned date rating');

    res.json({
      success: true,
      message: 'Recent workouts retrieved successfully',
      data: { workouts }
    });
  } catch (error) {
    console.error('Get recent workouts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving recent workouts'
    });
  }
});

// Get workout statistics
router.get('/stats', [
  authenticateToken,
  query('period').optional().isIn(['week', 'month', 'year']).withMessage('Period must be week, month, or year')
], async (req, res) => {
  try {
    const period = req.query.period || 'week';
    const now = new Date();
    let startDate;

    switch (period) {
      case 'week':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
    }

    const workouts = await Workout.find({
      userId: req.user.id,
      date: { $gte: startDate }
    });

    const stats = {
      totalWorkouts: workouts.length,
      totalDuration: workouts.reduce((sum, w) => sum + w.duration, 0),
      totalCalories: workouts.reduce((sum, w) => sum + w.caloriesBurned, 0),
      averageDuration: workouts.length > 0 ? Math.round(workouts.reduce((sum, w) => sum + w.duration, 0) / workouts.length) : 0,
      averageCalories: workouts.length > 0 ? Math.round(workouts.reduce((sum, w) => sum + w.caloriesBurned, 0) / workouts.length) : 0,
      workoutsByType: {},
      workoutsByIntensity: {},
      period,
      dateRange: {
        start: startDate,
        end: now
      }
    };

    // Group by type
    workouts.forEach(workout => {
      stats.workoutsByType[workout.type] = (stats.workoutsByType[workout.type] || 0) + 1;
      stats.workoutsByIntensity[workout.intensity] = (stats.workoutsByIntensity[workout.intensity] || 0) + 1;
    });

    // Calculate streak
    const allWorkouts = await Workout.find({ userId: req.user.id })
      .sort({ date: -1 })
      .select('date');

    let currentStreak = 0;
    let lastWorkoutDate = null;

    for (const workout of allWorkouts) {
      const workoutDate = new Date(workout.date);
      workoutDate.setHours(0, 0, 0, 0);
      
      if (!lastWorkoutDate) {
        lastWorkoutDate = workoutDate;
        currentStreak = 1;
      } else {
        const daysDiff = Math.floor((lastWorkoutDate - workoutDate) / (1000 * 60 * 60 * 24));
        
        if (daysDiff === 1) {
          currentStreak++;
          lastWorkoutDate = workoutDate;
        } else if (daysDiff > 1) {
          break;
        }
      }
    }

    stats.currentStreak = currentStreak;

    res.json({
      success: true,
      message: 'Workout statistics retrieved successfully',
      data: { stats }
    });
  } catch (error) {
    console.error('Get workout stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving workout statistics'
    });
  }
});

// Get single workout
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const workout = await Workout.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: 'Workout not found'
      });
    }

    res.json({
      success: true,
      message: 'Workout retrieved successfully',
      data: { workout }
    });
  } catch (error) {
    console.error('Get workout error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving workout'
    });
  }
});

// Create new workout
router.post('/', [
  authenticateToken,
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Workout name must be between 1 and 100 characters'),
  body('type')
    .isIn([
      'strength-training', 'cardio', 'hiit', 'yoga', 'pilates', 'crossfit',
      'running', 'cycling', 'swimming', 'sports', 'flexibility', 'other'
    ])
    .withMessage('Invalid workout type'),
  body('duration')
    .isInt({ min: 1 })
    .withMessage('Duration must be at least 1 minute'),
  body('caloriesBurned')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Calories burned cannot be negative'),
  body('intensity')
    .optional()
    .isIn(['low', 'moderate', 'high', 'very-high'])
    .withMessage('Invalid intensity level'),
  body('date')
    .isISO8601()
    .withMessage('Date must be valid ISO date'),
  body('exercises')
    .optional()
    .isArray()
    .withMessage('Exercises must be an array'),
  body('exercises.*.name')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Exercise name is required'),
  body('exercises.*.sets')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Sets must be at least 1'),
  body('exercises.*.reps')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Reps cannot be negative'),
  body('exercises.*.weight.value')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Weight cannot be negative'),
  body('notes')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    // Get user for calorie calculation
    const user = await User.findById(req.user.id);
    const userWeight = user?.profile?.weight?.value || 70;

    const workoutData = {
      ...req.body,
      userId: req.user.id
    };

    // Calculate calories if not provided
    if (!workoutData.caloriesBurned) {
      const workout = new Workout(workoutData);
      workoutData.caloriesBurned = workout.calculateEstimatedCalories(userWeight);
    }

    const workout = new Workout(workoutData);
    await workout.save();

    res.status(201).json({
      success: true,
      message: 'Workout created successfully',
      data: { workout }
    });
  } catch (error) {
    console.error('Create workout error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while creating workout'
    });
  }
});

// Update workout
router.put('/:id', [
  authenticateToken,
  body('name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Workout name must be between 1 and 100 characters'),
  body('type')
    .optional()
    .isIn([
      'strength-training', 'cardio', 'hiit', 'yoga', 'pilates', 'crossfit',
      'running', 'cycling', 'swimming', 'sports', 'flexibility', 'other'
    ])
    .withMessage('Invalid workout type'),
  body('duration')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Duration must be at least 1 minute'),
  body('caloriesBurned')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Calories burned cannot be negative'),
  body('intensity')
    .optional()
    .isIn(['low', 'moderate', 'high', 'very-high'])
    .withMessage('Invalid intensity level'),
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Date must be valid ISO date'),
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const workout = await Workout.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: 'Workout not found'
      });
    }

    // Update fields
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        workout[key] = req.body[key];
      }
    });

    await workout.save();

    res.json({
      success: true,
      message: 'Workout updated successfully',
      data: { workout }
    });
  } catch (error) {
    console.error('Update workout error:', error);
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => ({
        field: err.path,
        message: err.message
      }));
      
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Server error while updating workout'
    });
  }
});

// Delete workout
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const workout = await Workout.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: 'Workout not found'
      });
    }

    res.json({
      success: true,
      message: 'Workout deleted successfully'
    });
  } catch (error) {
    console.error('Delete workout error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting workout'
    });
  }
});

export default router;