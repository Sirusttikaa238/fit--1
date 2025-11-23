import express from 'express';
import { body, query, validationResult } from 'express-validator';
import Progress from '../models/Progress.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get progress entries with pagination and filtering
router.get('/', [
  authenticateToken,
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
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
    
    if (req.query.startDate || req.query.endDate) {
      query.date = {};
      if (req.query.startDate) {
        query.date.$gte = new Date(req.query.startDate);
      }
      if (req.query.endDate) {
        query.date.$lte = new Date(req.query.endDate);
      }
    }

    const progressEntries = await Progress.find(query)
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Progress.countDocuments(query);

    res.json({
      success: true,
      message: 'Progress entries retrieved successfully',
      data: {
        progressEntries,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get progress entries error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving progress entries'
    });
  }
});

// Get progress summary
router.get('/summary', [
  authenticateToken,
  query('days').optional().isInt({ min: 1, max: 365 }).withMessage('Days must be between 1 and 365')
], async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    
    const summary = await Progress.getProgressSummary(req.user.id, days);

    res.json({
      success: true,
      message: 'Progress summary retrieved successfully',
      data: { summary }
    });
  } catch (error) {
    console.error('Get progress summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving progress summary'
    });
  }
});

// Get latest measurements
router.get('/latest-measurements', authenticateToken, async (req, res) => {
  try {
    const latestMeasurements = await Progress.getLatestMeasurements(req.user.id);

    res.json({
      success: true,
      message: 'Latest measurements retrieved successfully',
      data: { measurements: latestMeasurements }
    });
  } catch (error) {
    console.error('Get latest measurements error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving latest measurements'
    });
  }
});

// Get progress trend for specific measurement
router.get('/trend/:measurementType', [
  authenticateToken,
  query('days').optional().isInt({ min: 7, max: 365 }).withMessage('Days must be between 7 and 365')
], async (req, res) => {
  try {
    const measurementType = req.params.measurementType;
    const days = parseInt(req.query.days) || 30;

    const validMeasurementTypes = [
      'weight', 'body-fat', 'muscle-mass', 'bmi', 'waist', 'chest', 
      'arms', 'thighs', 'hips', 'neck', 'shoulders', 'forearms', 'calves'
    ];

    if (!validMeasurementTypes.includes(measurementType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid measurement type'
      });
    }

    const trend = await Progress.getProgressTrend(req.user.id, measurementType, days);

    res.json({
      success: true,
      message: 'Progress trend retrieved successfully',
      data: { trend }
    });
  } catch (error) {
    console.error('Get progress trend error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving progress trend'
    });
  }
});

// Get single progress entry
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const progressEntry = await Progress.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!progressEntry) {
      return res.status(404).json({
        success: false,
        message: 'Progress entry not found'
      });
    }

    res.json({
      success: true,
      message: 'Progress entry retrieved successfully',
      data: { progressEntry }
    });
  } catch (error) {
    console.error('Get progress entry error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving progress entry'
    });
  }
});

// Create new progress entry
router.post('/', [
  authenticateToken,
  body('date')
    .isISO8601()
    .withMessage('Date must be valid ISO date'),
  body('measurements')
    .optional()
    .isArray()
    .withMessage('Measurements must be an array'),
  body('measurements.*.type')
    .optional()
    .isIn([
      'weight', 'body-fat', 'muscle-mass', 'bmi', 'waist', 'chest', 
      'arms', 'thighs', 'hips', 'neck', 'shoulders', 'forearms', 'calves'
    ])
    .withMessage('Invalid measurement type'),
  body('measurements.*.value')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Measurement value cannot be negative'),
  body('measurements.*.unit')
    .optional()
    .isIn(['kg', 'lbs', 'cm', 'inches', '%'])
    .withMessage('Invalid measurement unit'),
  body('mood')
    .optional()
    .isIn(['very-poor', 'poor', 'neutral', 'good', 'excellent'])
    .withMessage('Invalid mood value'),
  body('energyLevel')
    .optional()
    .isIn(['very-low', 'low', 'moderate', 'high', 'very-high'])
    .withMessage('Invalid energy level'),
  body('sleepQuality')
    .optional()
    .isIn(['very-poor', 'poor', 'fair', 'good', 'excellent'])
    .withMessage('Invalid sleep quality'),
  body('sleepHours')
    .optional()
    .isFloat({ min: 0, max: 24 })
    .withMessage('Sleep hours must be between 0 and 24'),
  body('stressLevel')
    .optional()
    .isIn(['very-low', 'low', 'moderate', 'high', 'very-high'])
    .withMessage('Invalid stress level'),
  body('fitnessMetrics.restingHeartRate')
    .optional()
    .isInt({ min: 30, max: 200 })
    .withMessage('Resting heart rate must be between 30 and 200'),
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

    const progressData = {
      ...req.body,
      userId: req.user.id
    };

    const progressEntry = new Progress(progressData);
    await progressEntry.save();

    res.status(201).json({
      success: true,
      message: 'Progress entry created successfully',
      data: { progressEntry }
    });
  } catch (error) {
    console.error('Create progress entry error:', error);
    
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
      message: 'Server error while creating progress entry'
    });
  }
});

// Update progress entry
router.put('/:id', [
  authenticateToken,
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Date must be valid ISO date'),
  body('measurements')
    .optional()
    .isArray()
    .withMessage('Measurements must be an array'),
  body('mood')
    .optional()
    .isIn(['very-poor', 'poor', 'neutral', 'good', 'excellent'])
    .withMessage('Invalid mood value'),
  body('energyLevel')
    .optional()
    .isIn(['very-low', 'low', 'moderate', 'high', 'very-high'])
    .withMessage('Invalid energy level'),
  body('sleepQuality')
    .optional()
    .isIn(['very-poor', 'poor', 'fair', 'good', 'excellent'])
    .withMessage('Invalid sleep quality'),
  body('sleepHours')
    .optional()
    .isFloat({ min: 0, max: 24 })
    .withMessage('Sleep hours must be between 0 and 24'),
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

    const progressEntry = await Progress.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!progressEntry) {
      return res.status(404).json({
        success: false,
        message: 'Progress entry not found'
      });
    }

    // Update fields
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        progressEntry[key] = req.body[key];
      }
    });

    await progressEntry.save();

    res.json({
      success: true,
      message: 'Progress entry updated successfully',
      data: { progressEntry }
    });
  } catch (error) {
    console.error('Update progress entry error:', error);
    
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
      message: 'Server error while updating progress entry'
    });
  }
});

// Delete progress entry
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const progressEntry = await Progress.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!progressEntry) {
      return res.status(404).json({
        success: false,
        message: 'Progress entry not found'
      });
    }

    res.json({
      success: true,
      message: 'Progress entry deleted successfully'
    });
  } catch (error) {
    console.error('Delete progress entry error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting progress entry'
    });
  }
});

export default router;