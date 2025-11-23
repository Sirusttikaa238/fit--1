import express from 'express';
import { body, query, validationResult } from 'express-validator';
import Reminder from '../models/Reminder.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get user reminders with filtering
router.get('/', [
  authenticateToken,
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('type').optional().isIn([
    'workout', 'meal', 'water', 'medication', 'weigh-in', 
    'sleep', 'supplement', 'measurement', 'goal-check', 'custom'
  ]).withMessage('Invalid reminder type'),
  query('isActive').optional().isBoolean().withMessage('isActive must be boolean'),
  query('isCompleted').optional().isBoolean().withMessage('isCompleted must be boolean'),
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
    
    if (req.query.isActive !== undefined) {
      query.isActive = req.query.isActive === 'true';
    }
    
    if (req.query.isCompleted !== undefined) {
      query.isCompleted = req.query.isCompleted === 'true';
    }
    
    if (req.query.startDate || req.query.endDate) {
      query.scheduledTime = {};
      if (req.query.startDate) {
        query.scheduledTime.$gte = new Date(req.query.startDate);
      }
      if (req.query.endDate) {
        query.scheduledTime.$lte = new Date(req.query.endDate);
      }
    }

    const reminders = await Reminder.find(query)
      .sort({ scheduledTime: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('metadata.workoutPlanId', 'name');

    const total = await Reminder.countDocuments(query);

    res.json({
      success: true,
      message: 'Reminders retrieved successfully',
      data: {
        reminders,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get reminders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving reminders'
    });
  }
});

// Get active reminders for today and upcoming days
router.get('/active', [
  authenticateToken,
  query('days').optional().isInt({ min: 1, max: 30 }).withMessage('Days must be between 1 and 30')
], async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 7;
    const startDate = new Date();
    const endDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

    const activeReminders = await Reminder.getActiveReminders(req.user.id, startDate, endDate);

    res.json({
      success: true,
      message: 'Active reminders retrieved successfully',
      data: { reminders: activeReminders }
    });
  } catch (error) {
    console.error('Get active reminders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving active reminders'
    });
  }
});

// Get overdue reminders
router.get('/overdue', authenticateToken, async (req, res) => {
  try {
    const overdueReminders = await Reminder.getOverdueReminders(req.user.id);

    res.json({
      success: true,
      message: 'Overdue reminders retrieved successfully',
      data: { reminders: overdueReminders }
    });
  } catch (error) {
    console.error('Get overdue reminders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving overdue reminders'
    });
  }
});

// Get reminders by type
router.get('/by-type/:type', [
  authenticateToken,
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
], async (req, res) => {
  try {
    const type = req.params.type;
    const limit = parseInt(req.query.limit) || 10;

    const validTypes = [
      'workout', 'meal', 'water', 'medication', 'weigh-in', 
      'sleep', 'supplement', 'measurement', 'goal-check', 'custom'
    ];

    if (!validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid reminder type'
      });
    }

    const reminders = await Reminder.getRemindersByType(req.user.id, type, limit);

    res.json({
      success: true,
      message: `${type} reminders retrieved successfully`,
      data: { reminders }
    });
  } catch (error) {
    console.error('Get reminders by type error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving reminders by type'
    });
  }
});

// Get single reminder
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const reminder = await Reminder.findOne({
      _id: req.params.id,
      userId: req.user.id
    }).populate('metadata.workoutPlanId', 'name');

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found'
      });
    }

    res.json({
      success: true,
      message: 'Reminder retrieved successfully',
      data: { reminder }
    });
  } catch (error) {
    console.error('Get reminder error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving reminder'
    });
  }
});

// Create new reminder
router.post('/', [
  authenticateToken,
  body('title')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Title must be between 1 and 100 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('type')
    .isIn([
      'workout', 'meal', 'water', 'medication', 'weigh-in', 
      'sleep', 'supplement', 'measurement', 'goal-check', 'custom'
    ])
    .withMessage('Invalid reminder type'),
  body('frequency')
    .isIn(['once', 'daily', 'weekly', 'monthly', 'custom'])
    .withMessage('Invalid frequency'),
  body('scheduledTime')
    .isISO8601()
    .withMessage('Scheduled time must be valid ISO date'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Invalid priority level'),
  body('recurrence.interval')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Recurrence interval must be at least 1'),
  body('recurrence.daysOfWeek')
    .optional()
    .isArray()
    .withMessage('Days of week must be an array'),
  body('recurrence.daysOfWeek.*')
    .optional()
    .isInt({ min: 0, max: 6 })
    .withMessage('Day of week must be between 0 and 6'),
  body('recurrence.endDate')
    .optional()
    .isISO8601()
    .withMessage('End date must be valid ISO date'),
  body('recurrence.maxOccurrences')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Max occurrences must be at least 1')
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

    const reminderData = {
      ...req.body,
      userId: req.user.id
    };

    const reminder = new Reminder(reminderData);
    await reminder.save();

    res.status(201).json({
      success: true,
      message: 'Reminder created successfully',
      data: { reminder }
    });
  } catch (error) {
    console.error('Create reminder error:', error);
    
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
      message: 'Server error while creating reminder'
    });
  }
});

// Update reminder
router.put('/:id', [
  authenticateToken,
  body('title')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Title must be between 1 and 100 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('scheduledTime')
    .optional()
    .isISO8601()
    .withMessage('Scheduled time must be valid ISO date'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Invalid priority level'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be boolean')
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

    const reminder = await Reminder.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found'
      });
    }

    // Update fields
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        reminder[key] = req.body[key];
      }
    });

    await reminder.save();

    res.json({
      success: true,
      message: 'Reminder updated successfully',
      data: { reminder }
    });
  } catch (error) {
    console.error('Update reminder error:', error);
    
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
      message: 'Server error while updating reminder'
    });
  }
});

// Mark reminder as completed
router.post('/:id/complete', authenticateToken, async (req, res) => {
  try {
    const reminder = await Reminder.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found'
      });
    }

    await reminder.markCompleted();

    // Generate next occurrence for recurring reminders
    if (reminder.frequency !== 'once') {
      const nextDate = reminder.generateNextOccurrence();
      
      if (nextDate) {
        const nextReminder = new Reminder({
          ...reminder.toObject(),
          _id: undefined,
          scheduledTime: nextDate,
          isCompleted: false,
          completedAt: undefined,
          snoozeUntil: undefined,
          createdAt: undefined,
          updatedAt: undefined
        });
        
        await nextReminder.save();
      }
    }

    res.json({
      success: true,
      message: 'Reminder marked as completed',
      data: { reminder }
    });
  } catch (error) {
    console.error('Complete reminder error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while completing reminder'
    });
  }
});

// Snooze reminder
router.post('/:id/snooze', [
  authenticateToken,
  body('minutes')
    .optional()
    .isInt({ min: 1, max: 1440 })
    .withMessage('Snooze minutes must be between 1 and 1440 (24 hours)')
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

    const reminder = await Reminder.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found'
      });
    }

    const snoozeMinutes = req.body.minutes || 15;
    await reminder.snooze(snoozeMinutes);

    res.json({
      success: true,
      message: `Reminder snoozed for ${snoozeMinutes} minutes`,
      data: { reminder }
    });
  } catch (error) {
    console.error('Snooze reminder error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while snoozing reminder'
    });
  }
});

// Delete reminder
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const reminder = await Reminder.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found'
      });
    }

    res.json({
      success: true,
      message: 'Reminder deleted successfully'
    });
  } catch (error) {
    console.error('Delete reminder error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting reminder'
    });
  }
});

export default router;