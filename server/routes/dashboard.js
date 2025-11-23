import express from 'express';
import { query, validationResult } from 'express-validator';
import Workout from '../models/Workout.js';
import Nutrition from '../models/Nutrition.js';
import Progress from '../models/Progress.js';
import Reminder from '../models/Reminder.js';
import User from '../models/User.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get comprehensive dashboard data
router.get('/', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const now = new Date();
    
    // Get current week boundaries
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    // Get current month boundaries
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // Parallel data fetching
    const [
      user,
      weeklyWorkouts,
      monthlyWorkouts,
      recentWorkouts,
      todayNutrition,
      weeklyNutrition,
      latestProgress,
      activeReminders,
      overdueReminders
    ] = await Promise.all([
      // User data with goals
      User.findById(userId).select('-password'),
      
      // Weekly workouts
      Workout.find({
        userId,
        date: { $gte: startOfWeek, $lte: endOfWeek }
      }).sort({ date: -1 }),
      
      // Monthly workouts
      Workout.find({
        userId,
        date: { $gte: startOfMonth, $lte: endOfMonth }
      }),
      
      // Recent workouts (last 5)
      Workout.find({ userId })
        .sort({ date: -1, createdAt: -1 })
        .limit(5)
        .select('name type duration caloriesBurned date rating'),
      
      // Today's nutrition
      Nutrition.getDailySummary(userId, now),
      
      // Weekly nutrition
      Nutrition.find({
        userId,
        date: { $gte: startOfWeek, $lte: endOfWeek }
      }),
      
      // Latest progress entry
      Progress.findOne({ userId })
        .sort({ date: -1 })
        .select('date measurements mood energyLevel sleepHours'),
      
      // Active reminders (next 24 hours)
      Reminder.getActiveReminders(userId, now, new Date(now.getTime() + 24 * 60 * 60 * 1000)),
      
      // Overdue reminders
      Reminder.getOverdueReminders(userId)
    ]);

    // Calculate workout statistics
    const workoutStats = {
      thisWeek: weeklyWorkouts.length,
      thisMonth: monthlyWorkouts.length,
      totalDurationThisWeek: weeklyWorkouts.reduce((sum, w) => sum + w.duration, 0),
      totalCaloriesBurnedThisWeek: weeklyWorkouts.reduce((sum, w) => sum + w.caloriesBurned, 0),
      totalCaloriesBurnedThisMonth: monthlyWorkouts.reduce((sum, w) => sum + w.caloriesBurned, 0),
      averageWorkoutDuration: weeklyWorkouts.length > 0 
        ? Math.round(weeklyWorkouts.reduce((sum, w) => sum + w.duration, 0) / weeklyWorkouts.length)
        : 0
    };

    // Calculate current streak
    const allWorkouts = await Workout.find({ userId })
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

    // Calculate goal progress
    const weeklyGoal = user?.goals?.weeklyWorkouts || 3;
    const goalProgress = Math.min(Math.round((workoutStats.thisWeek / weeklyGoal) * 100), 100);

    // Calculate nutrition statistics
    const nutritionStats = {
      todayCalories: todayNutrition.totalCalories,
      todayWater: todayNutrition.totalWater,
      todayProtein: todayNutrition.totalMacros.protein,
      todayCarbs: todayNutrition.totalMacros.carbs,
      todayFat: todayNutrition.totalMacros.fat,
      weeklyAverageCalories: weeklyNutrition.length > 0 
        ? Math.round(weeklyNutrition.reduce((sum, n) => sum + n.totalCalories, 0) / weeklyNutrition.length)
        : 0,
      calorieTarget: user?.goals?.dailyCalorieTarget || user?.calculateTargetCalories() || 2000
    };

    // Calculate calorie balance (consumed vs burned)
    const calorieBalance = nutritionStats.todayCalories - (workoutStats.totalCaloriesBurnedThisWeek / 7);

    // Get BMI and other calculated metrics
    const bmi = user?.calculateBMI();
    const targetCalories = user?.calculateTargetCalories();

    // Prepare dashboard data
    const dashboardData = {
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        profile: user.profile,
        goals: user.goals,
        calculatedBMI: bmi,
        calculatedTargetCalories: targetCalories
      },
      
      // Main stats cards
      stats: {
        workoutsThisWeek: workoutStats.thisWeek,
        currentStreak,
        caloriesBurned: workoutStats.totalCaloriesBurnedThisWeek,
        goalProgress,
        weeklyGoal,
        totalDurationThisWeek: workoutStats.totalDurationThisWeek,
        averageWorkoutDuration: workoutStats.averageWorkoutDuration
      },

      // Nutrition overview
      nutrition: {
        ...nutritionStats,
        calorieBalance,
        calorieProgressPercentage: Math.round((nutritionStats.todayCalories / nutritionStats.calorieTarget) * 100),
        proteinTarget: user?.goals?.proteinTarget || 150,
        waterTarget: user?.goals?.waterIntakeTarget || 2000
      },

      // Recent activities
      recentActivities: recentWorkouts.map(workout => ({
        id: workout._id,
        name: workout.name,
        type: 'workout',
        duration: `${workout.duration} min`,
        calories: `${workout.caloriesBurned} cal`,
        time: workout.date,
        rating: workout.rating
      })),

      // Progress overview
      progress: {
        latestEntry: latestProgress,
        latestWeight: latestProgress?.measurements?.find(m => m.type === 'weight'),
        mood: latestProgress?.mood,
        energyLevel: latestProgress?.energyLevel,
        sleepHours: latestProgress?.sleepHours
      },

      // Reminders
      reminders: {
        active: activeReminders.slice(0, 5), // Next 5 reminders
        overdue: overdueReminders.slice(0, 3), // Top 3 overdue
        totalActive: activeReminders.length,
        totalOverdue: overdueReminders.length
      },

      // Quick insights
      insights: [
        {
          type: 'streak',
          message: currentStreak > 0 
            ? `Great job! You're on a ${currentStreak}-day workout streak!`
            : "Start a new workout streak today!",
          priority: currentStreak > 7 ? 'high' : 'medium'
        },
        {
          type: 'goal',
          message: goalProgress >= 100 
            ? "🎉 Weekly workout goal achieved!"
            : `${Math.max(0, weeklyGoal - workoutStats.thisWeek)} more workouts to reach your weekly goal`,
          priority: goalProgress >= 80 ? 'low' : 'medium'
        },
        {
          type: 'nutrition',
          message: calorieBalance > 500 
            ? "Consider adding more physical activity to balance your calorie intake"
            : calorieBalance < -500 
            ? "Make sure you're eating enough to fuel your workouts"
            : "Your calorie balance looks good!",
          priority: Math.abs(calorieBalance) > 500 ? 'medium' : 'low'
        }
      ],

      // Time-based data
      timeframe: {
        week: {
          start: startOfWeek,
          end: endOfWeek,
          workouts: workoutStats.thisWeek,
          totalCalories: workoutStats.totalCaloriesBurnedThisWeek,
          totalDuration: workoutStats.totalDurationThisWeek
        },
        month: {
          start: startOfMonth,
          end: endOfMonth,
          workouts: workoutStats.thisMonth,
          totalCalories: workoutStats.totalCaloriesBurnedThisMonth
        }
      }
    };

    res.json({
      success: true,
      message: 'Dashboard data retrieved successfully',
      data: dashboardData
    });

  } catch (error) {
    console.error('Get dashboard data error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving dashboard data'
    });
  }
});

// Get workout statistics for charts
router.get('/workout-stats', [
  authenticateToken,
  query('period').optional().isIn(['week', 'month', 'year']).withMessage('Period must be week, month, or year'),
  query('groupBy').optional().isIn(['day', 'week', 'month']).withMessage('GroupBy must be day, week, or month')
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

    const period = req.query.period || 'month';
    const groupBy = req.query.groupBy || 'day';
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
      date: { $gte: startDate, $lte: now }
    }).sort({ date: 1 });

    // Group workouts by specified period
    const groupedData = {};
    
    workouts.forEach(workout => {
      let key;
      const workoutDate = new Date(workout.date);
      
      switch (groupBy) {
        case 'day':
          key = workoutDate.toISOString().split('T')[0];
          break;
        case 'week':
          const weekStart = new Date(workoutDate);
          weekStart.setDate(workoutDate.getDate() - workoutDate.getDay());
          key = weekStart.toISOString().split('T')[0];
          break;
        case 'month':
          key = `${workoutDate.getFullYear()}-${String(workoutDate.getMonth() + 1).padStart(2, '0')}`;
          break;
      }
      
      if (!groupedData[key]) {
        groupedData[key] = {
          date: key,
          workouts: 0,
          totalDuration: 0,
          totalCalories: 0,
          types: {}
        };
      }
      
      groupedData[key].workouts++;
      groupedData[key].totalDuration += workout.duration;
      groupedData[key].totalCalories += workout.caloriesBurned;
      groupedData[key].types[workout.type] = (groupedData[key].types[workout.type] || 0) + 1;
    });

    const chartData = Object.values(groupedData).sort((a, b) => a.date.localeCompare(b.date));

    res.json({
      success: true,
      message: 'Workout statistics retrieved successfully',
      data: {
        chartData,
        period,
        groupBy,
        summary: {
          totalWorkouts: workouts.length,
          totalDuration: workouts.reduce((sum, w) => sum + w.duration, 0),
          totalCalories: workouts.reduce((sum, w) => sum + w.caloriesBurned, 0),
          averageDuration: workouts.length > 0 
            ? Math.round(workouts.reduce((sum, w) => sum + w.duration, 0) / workouts.length)
            : 0
        }
      }
    });
  } catch (error) {
    console.error('Get workout stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving workout statistics'
    });
  }
});

// Get nutrition statistics for charts
router.get('/nutrition-stats', [
  authenticateToken,
  query('period').optional().isIn(['week', 'month']).withMessage('Period must be week or month')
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
    }

    const nutritionEntries = await Nutrition.find({
      userId: req.user.id,
      date: { $gte: startDate, $lte: now }
    }).sort({ date: 1 });

    // Group by day
    const dailyData = {};
    
    nutritionEntries.forEach(entry => {
      const dateKey = entry.date.toISOString().split('T')[0];
      
      if (!dailyData[dateKey]) {
        dailyData[dateKey] = {
          date: dateKey,
          totalCalories: 0,
          totalProtein: 0,
          totalCarbs: 0,
          totalFat: 0,
          totalWater: 0,
          mealCounts: {}
        };
      }
      
      dailyData[dateKey].totalCalories += entry.totalCalories;
      dailyData[dateKey].totalProtein += entry.totalMacros.protein;
      dailyData[dateKey].totalCarbs += entry.totalMacros.carbs;
      dailyData[dateKey].totalFat += entry.totalMacros.fat;
      dailyData[dateKey].totalWater += entry.waterIntake;
      dailyData[dateKey].mealCounts[entry.mealType] = (dailyData[dateKey].mealCounts[entry.mealType] || 0) + 1;
    });

    const chartData = Object.values(dailyData).sort((a, b) => a.date.localeCompare(b.date));

    res.json({
      success: true,
      message: 'Nutrition statistics retrieved successfully',
      data: {
        chartData,
        period,
        summary: {
          totalEntries: nutritionEntries.length,
          averageCalories: chartData.length > 0 
            ? Math.round(chartData.reduce((sum, d) => sum + d.totalCalories, 0) / chartData.length)
            : 0,
          averageProtein: chartData.length > 0 
            ? Math.round(chartData.reduce((sum, d) => sum + d.totalProtein, 0) / chartData.length)
            : 0
        }
      }
    });
  } catch (error) {
    console.error('Get nutrition stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving nutrition statistics'
    });
  }
});

export default router;