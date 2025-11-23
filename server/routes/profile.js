import express from 'express';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get user profile
router.get('/', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Profile retrieved successfully',
      data: { user }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving profile'
    });
  }
});

// Update user profile
router.put('/', [
  authenticateToken,
  body('profile.age')
    .optional()
    .isInt({ min: 13, max: 120 })
    .withMessage('Age must be between 13 and 120'),
  body('profile.gender')
    .optional()
    .isIn(['male', 'female', 'other', 'prefer-not-to-say'])
    .withMessage('Invalid gender value'),
  body('profile.height.value')
    .optional()
    .isFloat({ min: 50 })
    .withMessage('Height must be at least 50cm'),
  body('profile.height.unit')
    .optional()
    .isIn(['cm', 'ft'])
    .withMessage('Height unit must be cm or ft'),
  body('profile.weight.value')
    .optional()
    .isFloat({ min: 20 })
    .withMessage('Weight must be at least 20kg'),
  body('profile.weight.unit')
    .optional()
    .isIn(['kg', 'lbs'])
    .withMessage('Weight unit must be kg or lbs'),
  body('profile.activityLevel')
    .optional()
    .isIn(['sedentary', 'lightly-active', 'moderately-active', 'very-active', 'extremely-active'])
    .withMessage('Invalid activity level'),
  body('profile.fitnessGoals')
    .optional()
    .isArray()
    .withMessage('Fitness goals must be an array'),
  body('profile.fitnessGoals.*')
    .optional()
    .isIn(['weight-loss', 'weight-gain', 'muscle-gain', 'endurance', 'strength', 'flexibility', 'general-fitness'])
    .withMessage('Invalid fitness goal'),
  body('goals.weeklyWorkouts')
    .optional()
    .isInt({ min: 1, max: 14 })
    .withMessage('Weekly workouts must be between 1 and 14'),
  body('goals.dailyCalorieTarget')
    .optional()
    .isInt({ min: 800, max: 5000 })
    .withMessage('Daily calorie target must be between 800 and 5000'),
  body('goals.proteinTarget')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Protein target cannot be negative'),
  body('goals.waterIntakeTarget')
    .optional()
    .isInt({ min: 500, max: 10000 })
    .withMessage('Water intake target must be between 500ml and 10L'),
  body('goals.sleepTarget')
    .optional()
    .isFloat({ min: 4, max: 12 })
    .withMessage('Sleep target must be between 4 and 12 hours'),
  body('goals.stepTarget')
    .optional()
    .isInt({ min: 1000, max: 50000 })
    .withMessage('Step target must be between 1000 and 50000')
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

    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update profile fields
    if (req.body.profile) {
      user.profile = { ...user.profile, ...req.body.profile };
    }

    // Update goals
    if (req.body.goals) {
      user.goals = { ...user.goals, ...req.body.goals };
      
      // Auto-calculate weekly calorie target if daily target is provided
      if (req.body.goals.dailyCalorieTarget) {
        user.goals.weeklyCalorieTarget = req.body.goals.dailyCalorieTarget * 7;
      }
    }

    // Update basic info if provided
    if (req.body.fullName) user.fullName = req.body.fullName;

    await user.save();

    // Return updated user without password
    const updatedUser = await User.findById(req.user.id).select('-password');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user: updatedUser }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    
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
      message: 'Server error while updating profile'
    });
  }
});

// Get BMI and calculated metrics
router.get('/metrics', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const bmi = user.calculateBMI();
    const targetCalories = user.calculateTargetCalories();
    
    // BMI categories
    let bmiCategory = 'Unknown';
    if (bmi) {
      if (bmi < 18.5) bmiCategory = 'Underweight';
      else if (bmi < 25) bmiCategory = 'Normal weight';
      else if (bmi < 30) bmiCategory = 'Overweight';
      else bmiCategory = 'Obese';
    }

    const metrics = {
      bmi: {
        value: bmi,
        category: bmiCategory
      },
      targetCalories: {
        daily: targetCalories,
        weekly: targetCalories ? targetCalories * 7 : null
      },
      goals: user.goals,
      lastUpdated: user.updatedAt
    };

    res.json({
      success: true,
      message: 'Metrics calculated successfully',
      data: { metrics }
    });
  } catch (error) {
    console.error('Get metrics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while calculating metrics'
    });
  }
});

// Update user preferences
router.put('/preferences', [
  authenticateToken,
  body('preferences.units.weight')
    .optional()
    .isIn(['kg', 'lbs'])
    .withMessage('Weight unit must be kg or lbs'),
  body('preferences.units.height')
    .optional()
    .isIn(['cm', 'ft'])
    .withMessage('Height unit must be cm or ft'),
  body('preferences.units.distance')
    .optional()
    .isIn(['km', 'miles'])
    .withMessage('Distance unit must be km or miles'),
  body('preferences.workoutReminders')
    .optional()
    .isBoolean()
    .withMessage('Workout reminders must be boolean'),
  body('preferences.nutritionTracking')
    .optional()
    .isBoolean()
    .withMessage('Nutrition tracking must be boolean')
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

    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update preferences
    if (req.body.preferences) {
      user.profile.preferences = { 
        ...user.profile.preferences, 
        ...req.body.preferences 
      };
    }

    await user.save();

    res.json({
      success: true,
      message: 'Preferences updated successfully',
      data: { preferences: user.profile.preferences }
    });
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating preferences'
    });
  }
});

export default router;