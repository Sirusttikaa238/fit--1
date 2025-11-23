import express from 'express';
import { body, query, validationResult } from 'express-validator';
import WorkoutPlan from '../models/WorkoutPlan.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get workout plans with filtering
router.get('/', [
  authenticateToken,
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('category').optional().isIn([
    'strength-training', 'cardio', 'hiit', 'bodybuilding', 'powerlifting',
    'crossfit', 'yoga', 'pilates', 'weight-loss', 'muscle-gain',
    'endurance', 'flexibility', 'rehabilitation', 'beginner', 'general-fitness'
  ]).withMessage('Invalid category'),
  query('difficulty').optional().isIn(['beginner', 'intermediate', 'advanced']).withMessage('Invalid difficulty'),
  query('isPublic').optional().isBoolean().withMessage('isPublic must be boolean'),
  query('daysPerWeek').optional().isInt({ min: 1, max: 7 }).withMessage('Days per week must be between 1 and 7')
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

    // Build filters
    const filters = {
      category: req.query.category,
      difficulty: req.query.difficulty,
      isPublic: req.query.isPublic,
      daysPerWeek: req.query.daysPerWeek ? parseInt(req.query.daysPerWeek) : undefined,
      goals: req.query.goals ? req.query.goals.split(',') : undefined,
      equipment: req.query.equipment ? req.query.equipment.split(',') : undefined
    };

    // Remove undefined values
    Object.keys(filters).forEach(key => {
      if (filters[key] === undefined) {
        delete filters[key];
      }
    });

    const workoutPlans = await WorkoutPlan.findByFilters(filters)
      .skip(skip)
      .limit(limit);

    // Get total count for pagination
    const query = { isActive: true };
    if (filters.category) query.category = filters.category;
    if (filters.difficulty) query.difficulty = filters.difficulty;
    if (filters.isPublic !== undefined) query.isPublic = filters.isPublic;
    if (filters.daysPerWeek) query['duration.daysPerWeek'] = filters.daysPerWeek;

    const total = await WorkoutPlan.countDocuments(query);

    res.json({
      success: true,
      message: 'Workout plans retrieved successfully',
      data: {
        workoutPlans,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get workout plans error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving workout plans'
    });
  }
});

// Get user's created workout plans
router.get('/my-plans', authenticateToken, async (req, res) => {
  try {
    const workoutPlans = await WorkoutPlan.find({
      createdBy: req.user.id,
      isActive: true
    })
    .sort({ createdAt: -1 })
    .populate('createdBy', 'username fullName');

    res.json({
      success: true,
      message: 'User workout plans retrieved successfully',
      data: { workoutPlans }
    });
  } catch (error) {
    console.error('Get user workout plans error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving user workout plans'
    });
  }
});

// Get popular/featured workout plans
router.get('/featured', authenticateToken, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 6;

    const featuredPlans = await WorkoutPlan.find({
      isPublic: true,
      isActive: true,
      'rating.average': { $gte: 4.0 }
    })
    .sort({ 'rating.average': -1, 'usage.timesUsed': -1 })
    .limit(limit)
    .populate('createdBy', 'username fullName');

    res.json({
      success: true,
      message: 'Featured workout plans retrieved successfully',
      data: { workoutPlans: featuredPlans }
    });
  } catch (error) {
    console.error('Get featured workout plans error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving featured workout plans'
    });
  }
});

// Get single workout plan
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const workoutPlan = await WorkoutPlan.findOne({
      _id: req.params.id,
      isActive: true,
      $or: [
        { isPublic: true },
        { createdBy: req.user.id }
      ]
    }).populate('createdBy', 'username fullName');

    if (!workoutPlan) {
      return res.status(404).json({
        success: false,
        message: 'Workout plan not found or access denied'
      });
    }

    // Increment usage count if not the creator
    if (workoutPlan.createdBy._id.toString() !== req.user.id) {
      workoutPlan.usage.timesUsed += 1;
      await workoutPlan.save();
    }

    // Get plan summary
    const summary = workoutPlan.getSummary();

    res.json({
      success: true,
      message: 'Workout plan retrieved successfully',
      data: { 
        workoutPlan,
        summary
      }
    });
  } catch (error) {
    console.error('Get workout plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving workout plan'
    });
  }
});

// Create new workout plan
router.post('/', [
  authenticateToken,
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Plan name must be between 1 and 100 characters'),
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('category')
    .isIn([
      'strength-training', 'cardio', 'hiit', 'bodybuilding', 'powerlifting',
      'crossfit', 'yoga', 'pilates', 'weight-loss', 'muscle-gain',
      'endurance', 'flexibility', 'rehabilitation', 'beginner', 'general-fitness'
    ])
    .withMessage('Invalid category'),
  body('difficulty')
    .isIn(['beginner', 'intermediate', 'advanced'])
    .withMessage('Invalid difficulty'),
  body('duration.weeks')
    .isInt({ min: 1, max: 52 })
    .withMessage('Duration must be between 1 and 52 weeks'),
  body('duration.daysPerWeek')
    .isInt({ min: 1, max: 7 })
    .withMessage('Days per week must be between 1 and 7'),
  body('workoutDays')
    .isArray({ min: 1 })
    .withMessage('Workout days must be an array with at least one day'),
  body('workoutDays.*.name')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Workout day name is required'),
  body('workoutDays.*.estimatedDuration')
    .isInt({ min: 5 })
    .withMessage('Estimated duration must be at least 5 minutes'),
  body('workoutDays.*.exercises')
    .isArray()
    .withMessage('Exercises must be an array'),
  body('workoutDays.*.exercises.*.name')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Exercise name is required'),
  body('workoutDays.*.exercises.*.targetSets')
    .isInt({ min: 1 })
    .withMessage('Target sets must be at least 1'),
  body('workoutDays.*.exercises.*.order')
    .isInt({ min: 1 })
    .withMessage('Exercise order must be at least 1')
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

    const workoutPlanData = {
      ...req.body,
      createdBy: req.user.id
    };

    const workoutPlan = new WorkoutPlan(workoutPlanData);
    await workoutPlan.save();

    // Populate creator info
    await workoutPlan.populate('createdBy', 'username fullName');

    res.status(201).json({
      success: true,
      message: 'Workout plan created successfully',
      data: { workoutPlan }
    });
  } catch (error) {
    console.error('Create workout plan error:', error);
    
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
      message: 'Server error while creating workout plan'
    });
  }
});

// Update workout plan
router.put('/:id', [
  authenticateToken,
  body('name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Plan name must be between 1 and 100 characters'),
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('isPublic')
    .optional()
    .isBoolean()
    .withMessage('isPublic must be boolean')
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

    const workoutPlan = await WorkoutPlan.findOne({
      _id: req.params.id,
      createdBy: req.user.id,
      isActive: true
    });

    if (!workoutPlan) {
      return res.status(404).json({
        success: false,
        message: 'Workout plan not found or access denied'
      });
    }

    // Update fields
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        workoutPlan[key] = req.body[key];
      }
    });

    await workoutPlan.save();
    await workoutPlan.populate('createdBy', 'username fullName');

    res.json({
      success: true,
      message: 'Workout plan updated successfully',
      data: { workoutPlan }
    });
  } catch (error) {
    console.error('Update workout plan error:', error);
    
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
      message: 'Server error while updating workout plan'
    });
  }
});

// Delete workout plan (soft delete)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const workoutPlan = await WorkoutPlan.findOne({
      _id: req.params.id,
      createdBy: req.user.id,
      isActive: true
    });

    if (!workoutPlan) {
      return res.status(404).json({
        success: false,
        message: 'Workout plan not found or access denied'
      });
    }

    workoutPlan.isActive = false;
    await workoutPlan.save();

    res.json({
      success: true,
      message: 'Workout plan deleted successfully'
    });
  } catch (error) {
    console.error('Delete workout plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting workout plan'
    });
  }
});

// Rate workout plan
router.post('/:id/rate', [
  authenticateToken,
  body('rating')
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

    const workoutPlan = await WorkoutPlan.findOne({
      _id: req.params.id,
      isActive: true,
      isPublic: true
    });

    if (!workoutPlan) {
      return res.status(404).json({
        success: false,
        message: 'Workout plan not found'
      });
    }

    // Cannot rate own plan
    if (workoutPlan.createdBy.toString() === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Cannot rate your own workout plan'
      });
    }

    // Simple rating system - in production, you'd want to track individual user ratings
    const newRating = req.body.rating;
    const currentAverage = workoutPlan.rating.average;
    const currentCount = workoutPlan.rating.count;

    // Calculate new average
    const newAverage = ((currentAverage * currentCount) + newRating) / (currentCount + 1);
    
    workoutPlan.rating.average = Math.round(newAverage * 10) / 10;
    workoutPlan.rating.count = currentCount + 1;

    await workoutPlan.save();

    res.json({
      success: true,
      message: 'Rating submitted successfully',
      data: {
        rating: {
          average: workoutPlan.rating.average,
          count: workoutPlan.rating.count
        }
      }
    });
  } catch (error) {
    console.error('Rate workout plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while rating workout plan'
    });
  }
});

export default router;