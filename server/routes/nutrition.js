import express from 'express';
import { body, query, validationResult } from 'express-validator';
import Nutrition from '../models/Nutrition.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get nutrition entries with pagination and filtering
router.get('/', [
  authenticateToken,
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('mealType').optional().isIn(['breakfast', 'lunch', 'dinner', 'snack', 'pre-workout', 'post-workout']).withMessage('Invalid meal type'),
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
    
    if (req.query.mealType) {
      query.mealType = req.query.mealType;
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

    const nutritionEntries = await Nutrition.find(query)
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Nutrition.countDocuments(query);

    res.json({
      success: true,
      message: 'Nutrition entries retrieved successfully',
      data: {
        nutritionEntries,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get nutrition entries error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving nutrition entries'
    });
  }
});

// Get daily nutrition summary
router.get('/daily/:date', authenticateToken, async (req, res) => {
  try {
    const date = new Date(req.params.date);
    
    if (isNaN(date.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format'
      });
    }

    const summary = await Nutrition.getDailySummary(req.user.id, date);

    res.json({
      success: true,
      message: 'Daily nutrition summary retrieved successfully',
      data: { summary }
    });
  } catch (error) {
    console.error('Get daily nutrition summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving daily nutrition summary'
    });
  }
});

// Get nutrition statistics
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

    const nutritionEntries = await Nutrition.find({
      userId: req.user.id,
      date: { $gte: startDate }
    });

    const stats = {
      totalEntries: nutritionEntries.length,
      totalCalories: nutritionEntries.reduce((sum, entry) => sum + entry.totalCalories, 0),
      totalWater: nutritionEntries.reduce((sum, entry) => sum + entry.waterIntake, 0),
      averageCalories: 0,
      averageWater: 0,
      macroTotals: {
        protein: nutritionEntries.reduce((sum, entry) => sum + entry.totalMacros.protein, 0),
        carbs: nutritionEntries.reduce((sum, entry) => sum + entry.totalMacros.carbs, 0),
        fat: nutritionEntries.reduce((sum, entry) => sum + entry.totalMacros.fat, 0),
        fiber: nutritionEntries.reduce((sum, entry) => sum + entry.totalMacros.fiber, 0)
      },
      mealTypeBreakdown: {},
      period,
      dateRange: {
        start: startDate,
        end: now
      }
    };

    // Calculate averages
    const daysInPeriod = Math.ceil((now - startDate) / (1000 * 60 * 60 * 24));
    stats.averageCalories = Math.round(stats.totalCalories / daysInPeriod);
    stats.averageWater = Math.round(stats.totalWater / daysInPeriod);

    // Group by meal type
    nutritionEntries.forEach(entry => {
      if (!stats.mealTypeBreakdown[entry.mealType]) {
        stats.mealTypeBreakdown[entry.mealType] = {
          count: 0,
          calories: 0,
          protein: 0,
          carbs: 0,
          fat: 0
        };
      }
      
      stats.mealTypeBreakdown[entry.mealType].count++;
      stats.mealTypeBreakdown[entry.mealType].calories += entry.totalCalories;
      stats.mealTypeBreakdown[entry.mealType].protein += entry.totalMacros.protein;
      stats.mealTypeBreakdown[entry.mealType].carbs += entry.totalMacros.carbs;
      stats.mealTypeBreakdown[entry.mealType].fat += entry.totalMacros.fat;
    });

    res.json({
      success: true,
      message: 'Nutrition statistics retrieved successfully',
      data: { stats }
    });
  } catch (error) {
    console.error('Get nutrition stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving nutrition statistics'
    });
  }
});

// Get single nutrition entry
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const nutritionEntry = await Nutrition.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!nutritionEntry) {
      return res.status(404).json({
        success: false,
        message: 'Nutrition entry not found'
      });
    }

    res.json({
      success: true,
      message: 'Nutrition entry retrieved successfully',
      data: { nutritionEntry }
    });
  } catch (error) {
    console.error('Get nutrition entry error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving nutrition entry'
    });
  }
});

// Create new nutrition entry
router.post('/', [
  authenticateToken,
  body('date')
    .isISO8601()
    .withMessage('Date must be valid ISO date'),
  body('mealType')
    .isIn(['breakfast', 'lunch', 'dinner', 'snack', 'pre-workout', 'post-workout'])
    .withMessage('Invalid meal type'),
  body('foods')
    .isArray({ min: 1 })
    .withMessage('Foods array must contain at least one item'),
  body('foods.*.name')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Food name is required'),
  body('foods.*.quantity.value')
    .isFloat({ min: 0.1 })
    .withMessage('Quantity must be at least 0.1'),
  body('foods.*.quantity.unit')
    .isIn(['g', 'kg', 'ml', 'l', 'cup', 'tbsp', 'tsp', 'piece', 'slice', 'serving'])
    .withMessage('Invalid quantity unit'),
  body('foods.*.calories')
    .isInt({ min: 0 })
    .withMessage('Calories cannot be negative'),
  body('foods.*.macros.protein')
    .isFloat({ min: 0 })
    .withMessage('Protein cannot be negative'),
  body('foods.*.macros.carbs')
    .isFloat({ min: 0 })
    .withMessage('Carbs cannot be negative'),
  body('foods.*.macros.fat')
    .isFloat({ min: 0 })
    .withMessage('Fat cannot be negative'),
  body('waterIntake')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Water intake cannot be negative'),
  body('notes')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters')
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

    const nutritionData = {
      ...req.body,
      userId: req.user.id
    };

    const nutritionEntry = new Nutrition(nutritionData);
    await nutritionEntry.save();

    res.status(201).json({
      success: true,
      message: 'Nutrition entry created successfully',
      data: { nutritionEntry }
    });
  } catch (error) {
    console.error('Create nutrition entry error:', error);
    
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
      message: 'Server error while creating nutrition entry'
    });
  }
});

// Update nutrition entry
router.put('/:id', [
  authenticateToken,
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Date must be valid ISO date'),
  body('mealType')
    .optional()
    .isIn(['breakfast', 'lunch', 'dinner', 'snack', 'pre-workout', 'post-workout'])
    .withMessage('Invalid meal type'),
  body('foods')
    .optional()
    .isArray({ min: 1 })
    .withMessage('Foods array must contain at least one item'),
  body('waterIntake')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Water intake cannot be negative'),
  body('mood')
    .optional()
    .isIn(['very-poor', 'poor', 'neutral', 'good', 'excellent'])
    .withMessage('Invalid mood value'),
  body('energyLevel')
    .optional()
    .isIn(['very-low', 'low', 'moderate', 'high', 'very-high'])
    .withMessage('Invalid energy level')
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

    const nutritionEntry = await Nutrition.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!nutritionEntry) {
      return res.status(404).json({
        success: false,
        message: 'Nutrition entry not found'
      });
    }

    // Update fields
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        nutritionEntry[key] = req.body[key];
      }
    });

    await nutritionEntry.save();

    res.json({
      success: true,
      message: 'Nutrition entry updated successfully',
      data: { nutritionEntry }
    });
  } catch (error) {
    console.error('Update nutrition entry error:', error);
    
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
      message: 'Server error while updating nutrition entry'
    });
  }
});

// Delete nutrition entry
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const nutritionEntry = await Nutrition.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!nutritionEntry) {
      return res.status(404).json({
        success: false,
        message: 'Nutrition entry not found'
      });
    }

    res.json({
      success: true,
      message: 'Nutrition entry deleted successfully'
    });
  } catch (error) {
    console.error('Delete nutrition entry error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting nutrition entry'
    });
  }
});

export default router;