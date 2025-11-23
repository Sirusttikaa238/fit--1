import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Dumbbell, 
  Apple, 
  Calendar, 
  Target, 
  TrendingUp, 
  Heart, 
  Zap, 
  Clock, 
  Flame,
  ArrowRight,
  Star
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const WorkoutPlan = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('workout');
  const navigate = useNavigate();
  
  // Like states for different sections
  const [likedExercises, setLikedExercises] = useState<Set<string>>(new Set());
  const [likedMeals, setLikedMeals] = useState<Set<string>>(new Set());
  const [likedDays, setLikedDays] = useState<Set<string>>(new Set());

  // Like handlers
  const toggleExerciseLike = (exerciseName: string) => {
    setLikedExercises(prev => {
      const newSet = new Set(prev);
      if (newSet.has(exerciseName)) {
        newSet.delete(exerciseName);
      } else {
        newSet.add(exerciseName);
      }
      return newSet;
    });
  };

  const toggleMealLike = (mealName: string) => {
    setLikedMeals(prev => {
      const newSet = new Set(prev);
      if (newSet.has(mealName)) {
        newSet.delete(mealName);
      } else {
        newSet.add(mealName);
      }
      return newSet;
    });
  };

  const toggleDayLike = (dayName: string) => {
    setLikedDays(prev => {
      const newSet = new Set(prev);
      if (newSet.has(dayName)) {
        newSet.delete(dayName);
      } else {
        newSet.add(dayName);
      }
      return newSet;
    });
  };

  // Get user's onboarding data from localStorage
  const onboardingData = JSON.parse(localStorage.getItem('onboardingData') || '{}');

  // --- MASSIVELY EXPANDED COMBINATIONS FOR PERSONALIZATION ---
  const planCombinations = [
    // 1. Gain muscle + Eat vegetarian + Home workouts
    {
      match: ({goals, dietFocus, preferences}) =>
        goals.includes('Gain muscle') && dietFocus.includes('Eat vegetarian') && preferences.includes('home_workouts'),
      workout: [
        { name: 'Bodyweight Strength', duration: '40 min', intensity: 'Medium', icon: Dumbbell },
        { name: 'Resistance Band Circuit', duration: '35 min', intensity: 'Medium', icon: Target }
      ],
      nutrition: [
        { name: 'Tofu Scramble', time: '8:00 AM', macro: 'Plant Protein', icon: Apple },
        { name: 'Lentil Salad', time: '12:00 PM', macro: 'High Protein', icon: Apple },
        { name: 'Nut Butter Snack', time: '3:00 PM', macro: 'Healthy Fats', icon: Apple },
        { name: 'Chickpea Stir Fry', time: '7:00 PM', macro: 'Complete Protein', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Bodyweight Strength', duration: '40 min', icon: Dumbbell },
        { day: 'Tuesday', activity: 'Resistance Band Circuit', duration: '35 min', icon: Target },
        { day: 'Wednesday', activity: 'Yoga', duration: '30 min', icon: Star },
        { day: 'Thursday', activity: 'Bodyweight Strength', duration: '40 min', icon: Dumbbell },
        { day: 'Friday', activity: 'Active Recovery', duration: '30 min', icon: Heart },
        { day: 'Saturday', activity: 'Full Body Circuit', duration: '45 min', icon: Zap },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 2. Lose weight + Less sugar + Outdoor activities
    {
      match: ({goals, dietFocus, preferences}) =>
        goals.includes('Lose weight') && dietFocus.includes('Less sugar') && preferences.includes('outdoor_activities'),
      workout: [
        { name: 'HIIT Walk', duration: '30 min', intensity: 'High', icon: Zap },
        { name: 'Outdoor Jog', duration: '40 min', intensity: 'Medium', icon: TrendingUp }
      ],
      nutrition: [
        { name: 'Egg White Omelette', time: '8:00 AM', macro: 'Low Sugar', icon: Apple },
        { name: 'Turkey Lettuce Wraps', time: '12:00 PM', macro: 'Low Sugar', icon: Apple },
        { name: 'Carrot Sticks', time: '3:00 PM', macro: 'Low Sugar', icon: Apple },
        { name: 'Grilled Fish & Veggies', time: '7:00 PM', macro: 'Low Sugar', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'HIIT Walk', duration: '30 min', icon: Zap },
        { day: 'Tuesday', activity: 'Outdoor Jog', duration: '40 min', icon: TrendingUp },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'HIIT Walk', duration: '30 min', icon: Zap },
        { day: 'Friday', activity: 'Outdoor Jog', duration: '40 min', icon: TrendingUp },
        { day: 'Saturday', activity: 'Nature Walk', duration: '60 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 3. Gain muscle + Less dairy + Gym workouts
    {
      match: ({goals, dietFocus, preferences}) =>
        goals.includes('Gain muscle') && dietFocus.includes('Less dairy') && preferences.includes('gym_workouts'),
      workout: [
        { name: 'Heavy Lifting', duration: '60 min', intensity: 'High', icon: Dumbbell },
        { name: 'Compound Movements', duration: '45 min', intensity: 'High', icon: Target }
      ],
      nutrition: [
        { name: 'Egg White Scramble', time: '8:00 AM', macro: 'No Dairy', icon: Apple },
        { name: 'Chicken Breast & Rice', time: '12:00 PM', macro: 'No Dairy', icon: Apple },
        { name: 'Almond Yogurt', time: '3:00 PM', macro: 'No Dairy', icon: Apple },
        { name: 'Grilled Cod & Broccoli', time: '7:00 PM', macro: 'No Dairy', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Heavy Lifting', duration: '60 min', icon: Dumbbell },
        { day: 'Tuesday', activity: 'Compound Movements', duration: '45 min', icon: Target },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Heavy Lifting', duration: '60 min', icon: Dumbbell },
        { day: 'Friday', activity: 'Compound Movements', duration: '45 min', icon: Target },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 4. Lose weight + Less fat + Home workouts
    {
      match: ({goals, dietFocus, preferences}) =>
        goals.includes('Lose weight') && dietFocus.includes('Less fat') && preferences.includes('home_workouts'),
      workout: [
        { name: 'Home HIIT Circuit', duration: '25 min', intensity: 'High', icon: Zap },
        { name: 'Bodyweight Cardio', duration: '30 min', intensity: 'Medium', icon: Heart }
      ],
      nutrition: [
        { name: 'Oatmeal with Fruit', time: '8:00 AM', macro: 'Low Fat', icon: Apple },
        { name: 'Grilled Chicken Caesar', time: '12:30 PM', macro: 'Low Fat', icon: Apple },
        { name: 'Vegetable Soup', time: '3:00 PM', macro: 'Low Fat', icon: Apple },
        { name: 'Steamed Cod & Spinach', time: '7:00 PM', macro: 'Low Fat', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Home HIIT Circuit', duration: '25 min', icon: Zap },
        { day: 'Tuesday', activity: 'Bodyweight Cardio', duration: '30 min', icon: Heart },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Home HIIT Circuit', duration: '25 min', icon: Zap },
        { day: 'Friday', activity: 'Bodyweight Cardio', duration: '30 min', icon: Heart },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 5. Maintain weight + Track macros + Group classes
    {
      match: ({goals, dietFocus, preferences}) =>
        goals.includes('Maintain weight') && dietFocus.includes('Track macros') && preferences.includes('group_classes'),
      workout: [
        { name: 'Group Strength', duration: '50 min', intensity: 'Medium', icon: Dumbbell },
        { name: 'Cardio Class', duration: '40 min', intensity: 'Medium', icon: Heart }
      ],
      nutrition: [
        { name: 'Macro-Balanced Breakfast', time: '8:00 AM', macro: 'Balanced', icon: Apple },
        { name: 'Chicken & Quinoa Bowl', time: '12:00 PM', macro: 'Balanced', icon: Apple },
        { name: 'Mixed Berry & Almond Snack', time: '3:00 PM', macro: 'Balanced', icon: Apple },
        { name: 'Salmon & Asparagus', time: '7:00 PM', macro: 'Balanced', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Group Strength', duration: '50 min', icon: Dumbbell },
        { day: 'Tuesday', activity: 'Cardio Class', duration: '40 min', icon: Heart },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Group Strength', duration: '50 min', icon: Dumbbell },
        { day: 'Friday', activity: 'Cardio Class', duration: '40 min', icon: Heart },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 6. Increase step count + Not very active + Outdoor activities
    {
      match: ({goals, activityLevel, preferences}) =>
        goals.includes('Increase step count') && activityLevel === 'Not Very Active' && preferences.includes('outdoor_activities'),
      workout: [
        { name: 'Beginner Walk', duration: '20 min', intensity: 'Low', icon: Heart },
        { name: 'Nature Walk', duration: '30 min', intensity: 'Low', icon: Heart }
      ],
      nutrition: [
        { name: 'Balanced Breakfast', time: '8:00 AM', macro: 'Balanced' },
        { name: 'Nutritious Lunch', time: '12:30 PM', macro: 'Whole Foods' },
        { name: 'Healthy Snack', time: '3:00 PM', macro: 'Fruits/Nuts' },
        { name: 'Wholesome Dinner', time: '7:00 PM', macro: 'Balanced' }
      ],
      schedule: [
        { day: 'Monday', activity: 'Beginner Walk', duration: '20 min', icon: Heart },
        { day: 'Tuesday', activity: 'Nature Walk', duration: '30 min', icon: Heart },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Beginner Walk', duration: '20 min', icon: Heart },
        { day: 'Friday', activity: 'Nature Walk', duration: '30 min', icon: Heart },
        { day: 'Saturday', activity: 'Active Recovery', duration: '20 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 7. Manage stress + Food cravings + Yoga preference
    {
      match: ({goals, barriers, preferences}) =>
        goals.includes('Manage stress') && barriers.includes('Food cravings') && preferences.includes('yoga'),
      workout: [
        { name: 'Gentle Yoga Flow', duration: '40 min', intensity: 'Low', icon: Star },
        { name: 'Stretch & Meditate', duration: '30 min', intensity: 'Low', icon: Heart }
      ],
      nutrition: [
        { name: 'Oatmeal & Blueberries', time: '8:00 AM', macro: 'Complex Carbs', icon: Apple },
        { name: 'Veggie Wrap', time: '12:00 PM', macro: 'Balanced', icon: Apple },
        { name: 'Walnut & Date Snack', time: '3:00 PM', macro: 'Healthy Fats', icon: Apple },
        { name: 'Lentil Soup', time: '7:00 PM', macro: 'Balanced', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Gentle Yoga Flow', duration: '40 min', icon: Star },
        { day: 'Tuesday', activity: 'Stretch & Meditate', duration: '30 min', icon: Heart },
        { day: 'Wednesday', activity: 'Gentle Yoga Flow', duration: '40 min', icon: Star },
        { day: 'Thursday', activity: 'Stretch & Meditate', duration: '30 min', icon: Heart },
        { day: 'Friday', activity: 'Gentle Yoga Flow', duration: '40 min', icon: Star },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 8. Modify my diet + Eat vegan + Lack of time
    {
      match: ({goals, dietFocus, barriers}) =>
        goals.includes('Modify my diet') && dietFocus.includes('Eat vegan') && barriers.includes('Lack of time'),
      workout: [
        { name: 'Quick HIIT', duration: '15 min', intensity: 'High', icon: Zap },
        { name: 'Express Strength', duration: '20 min', intensity: 'Medium', icon: Dumbbell }
      ],
      nutrition: [
        { name: 'Vegan Smoothie Bowl', time: '8:00 AM', macro: 'Plant Protein', icon: Apple },
        { name: 'Chickpea Wrap', time: '12:00 PM', macro: 'Quick Vegan', icon: Apple },
        { name: 'Apple & Almonds', time: '3:00 PM', macro: 'Quick Snack', icon: Apple },
        { name: 'Vegan Buddha Bowl', time: '7:00 PM', macro: 'Complete Vegan', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Quick HIIT', duration: '15 min', icon: Zap },
        { day: 'Tuesday', activity: 'Express Strength', duration: '20 min', icon: Dumbbell },
        { day: 'Wednesday', activity: 'Quick HIIT', duration: '15 min', icon: Zap },
        { day: 'Thursday', activity: 'Express Strength', duration: '20 min', icon: Dumbbell },
        { day: 'Friday', activity: 'Quick HIIT', duration: '15 min', icon: Zap },
        { day: 'Saturday', activity: 'Active Recovery', duration: '20 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 9. Feel better + Eat vegetarian + Beginner + Home workouts
    {
      match: ({feelBetter, dietFocus, activityLevel, preferences}) =>
        feelBetter.includes('Feel better') && dietFocus.includes('Eat vegetarian') && activityLevel === 'Beginner' && preferences.includes('home_workouts'),
      workout: [
        { name: 'Gentle Yoga', duration: '25 min', intensity: 'Low', icon: Star },
        { name: 'Beginner Bodyweight', duration: '20 min', intensity: 'Low', icon: Dumbbell }
      ],
      nutrition: [
        { name: 'Oatmeal & Strawberries', time: '8:00 AM', macro: 'Gentle Start', icon: Apple },
        { name: 'Vegetarian Soup', time: '12:00 PM', macro: 'Comfort Food', icon: Apple },
        { name: 'Herbal Tea & Nuts', time: '3:00 PM', macro: 'Soothing', icon: Apple },
        { name: 'Lentil Curry', time: '7:00 PM', macro: 'Warming', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Gentle Yoga', duration: '25 min', icon: Star },
        { day: 'Tuesday', activity: 'Beginner Bodyweight', duration: '20 min', icon: Dumbbell },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Gentle Yoga', duration: '25 min', icon: Star },
        { day: 'Friday', activity: 'Beginner Bodyweight', duration: '20 min', icon: Dumbbell },
        { day: 'Saturday', activity: 'Nature Walk', duration: '30 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 10. Gain muscle + Eat vegan + Advanced + Gym workouts
    {
      match: ({goals, dietFocus, activityLevel, preferences}) =>
        goals.includes('Gain muscle') && dietFocus.includes('Eat vegan') && activityLevel === 'Advanced' && preferences.includes('gym_workouts'),
      workout: [
        { name: 'Vegan Power Lifting', duration: '75 min', intensity: 'High', icon: Dumbbell },
        { name: 'Plant-Based Strength', duration: '60 min', intensity: 'High', icon: Target }
      ],
      nutrition: [
        { name: 'Vegan Protein Bowl', time: '8:00 AM', macro: 'High Protein', icon: Apple },
        { name: 'Seitan & Quinoa', time: '12:00 PM', macro: 'Muscle Building', icon: Apple },
        { name: 'Vegan Protein Shake', time: '3:00 PM', macro: 'Post-Workout', icon: Apple },
        { name: 'Tempeh Stir Fry', time: '7:00 PM', macro: 'Complete Protein', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Vegan Power Lifting', duration: '75 min', icon: Dumbbell },
        { day: 'Tuesday', activity: 'Plant-Based Strength', duration: '60 min', icon: Target },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Vegan Power Lifting', duration: '75 min', icon: Dumbbell },
        { day: 'Friday', activity: 'Plant-Based Strength', duration: '60 min', icon: Target },
        { day: 'Saturday', activity: 'Active Recovery', duration: '45 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 11. Lose weight + Less sugar + Intermediate + Outdoor activities
    {
      match: ({goals, dietFocus, activityLevel, preferences}) =>
        goals.includes('Lose weight') && dietFocus.includes('Less sugar') && activityLevel === 'Intermediate' && preferences.includes('outdoor_activities'),
      workout: [
        { name: 'Trail Running', duration: '45 min', intensity: 'High', icon: TrendingUp },
        { name: 'Outdoor HIIT', duration: '35 min', intensity: 'High', icon: Zap }
      ],
      nutrition: [
        { name: 'Sugar-Free Oatmeal', time: '8:00 AM', macro: 'No Added Sugar', icon: Apple },
        { name: 'Grilled Turkey Salad', time: '12:00 PM', macro: 'Low Sugar', icon: Apple },
        { name: 'Nuts & Seeds', time: '3:00 PM', macro: 'Natural Sugar Only', icon: Apple },
        { name: 'Baked Tilapia & Zucchini', time: '7:00 PM', macro: 'Sugar-Free', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Trail Running', duration: '45 min', icon: TrendingUp },
        { day: 'Tuesday', activity: 'Outdoor HIIT', duration: '35 min', icon: Zap },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Trail Running', duration: '45 min', icon: TrendingUp },
        { day: 'Friday', activity: 'Outdoor HIIT', duration: '35 min', icon: Zap },
        { day: 'Saturday', activity: 'Mountain Biking', duration: '60 min', icon: TrendingUp },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 12. Maintain weight + Track macros + Beginner + Group classes
    {
      match: ({goals, dietFocus, activityLevel, preferences}) =>
        goals.includes('Maintain weight') && dietFocus.includes('Track macros') && activityLevel === 'Beginner' && preferences.includes('group_classes'),
      workout: [
        { name: 'Beginner Group Fitness', duration: '40 min', intensity: 'Low', icon: Dumbbell },
        { name: 'Intro to Yoga', duration: '35 min', intensity: 'Low', icon: Star }
      ],
      nutrition: [
        { name: 'Macro-Tracked Breakfast', time: '8:00 AM', macro: '30P/40C/30F', icon: Apple },
        { name: 'Balanced Lunch Bowl', time: '12:00 PM', macro: '25P/45C/30F', icon: Apple },
        { name: 'Measured Snack', time: '3:00 PM', macro: '15P/60C/25F', icon: Apple },
        { name: 'Macro-Perfect Dinner', time: '7:00 PM', macro: '35P/35C/30F', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Beginner Group Fitness', duration: '40 min', icon: Dumbbell },
        { day: 'Tuesday', activity: 'Intro to Yoga', duration: '35 min', icon: Star },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Beginner Group Fitness', duration: '40 min', icon: Dumbbell },
        { day: 'Friday', activity: 'Intro to Yoga', duration: '35 min', icon: Star },
        { day: 'Saturday', activity: 'Group Walk', duration: '45 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 13. Increase step count + Very active + Outdoor activities
    {
      match: ({goals, activityLevel, preferences}) =>
        goals.includes('Increase step count') && activityLevel === 'Very Active' && preferences.includes('outdoor_activities'),
      workout: [
        { name: 'Power Walking', duration: '60 min', intensity: 'Medium', icon: TrendingUp },
        { name: 'Hiking', duration: '90 min', intensity: 'Medium', icon: Heart }
      ],
      nutrition: [
        { name: 'Energy Breakfast', time: '8:00 AM', macro: 'Sustained Energy', icon: Apple },
        { name: 'Trail Mix Lunch', time: '12:00 PM', macro: 'Portable Energy', icon: Apple },
        { name: 'Banana & Walnuts', time: '3:00 PM', macro: 'Quick Energy', icon: Apple },
        { name: 'Recovery Dinner', time: '7:00 PM', macro: 'Post-Activity', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Power Walking', duration: '60 min', icon: TrendingUp },
        { day: 'Tuesday', activity: 'Hiking', duration: '90 min', icon: Heart },
        { day: 'Wednesday', activity: 'Power Walking', duration: '60 min', icon: TrendingUp },
        { day: 'Thursday', activity: 'Hiking', duration: '90 min', icon: Heart },
        { day: 'Friday', activity: 'Power Walking', duration: '60 min', icon: TrendingUp },
        { day: 'Saturday', activity: 'Long Hike', duration: '120 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 14. Manage stress + Food cravings + Intermediate + Home workouts
    {
      match: ({goals, barriers, activityLevel, preferences}) =>
        goals.includes('Manage stress') && barriers.includes('Food cravings') && activityLevel === 'Intermediate' && preferences.includes('home_workouts'),
      workout: [
        { name: 'Stress-Relief Yoga', duration: '45 min', intensity: 'Low', icon: Star },
        { name: 'Mindful Movement', duration: '35 min', intensity: 'Low', icon: Heart }
      ],
      nutrition: [
        { name: 'Calming Breakfast', time: '8:00 AM', macro: 'Stress-Reducing', icon: Apple },
        { name: 'Mindful Lunch', time: '12:00 PM', macro: 'Craving-Control', icon: Apple },
        { name: 'Herbal Tea & Dark Chocolate', time: '3:00 PM', macro: 'Stress Relief', icon: Apple },
        { name: 'Comfort Dinner', time: '7:00 PM', macro: 'Satisfying', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Stress-Relief Yoga', duration: '45 min', icon: Star },
        { day: 'Tuesday', activity: 'Mindful Movement', duration: '35 min', icon: Heart },
        { day: 'Wednesday', activity: 'Meditation', duration: '20 min', icon: Star },
        { day: 'Thursday', activity: 'Stress-Relief Yoga', duration: '45 min', icon: Star },
        { day: 'Friday', activity: 'Mindful Movement', duration: '35 min', icon: Heart },
        { day: 'Saturday', activity: 'Nature Walk', duration: '40 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 15. Gain muscle + Less dairy + Beginner + Gym workouts
    {
      match: ({goals, dietFocus, activityLevel, preferences}) =>
        goals.includes('Gain muscle') && dietFocus.includes('Less dairy') && activityLevel === 'Beginner' && preferences.includes('gym_workouts'),
      workout: [
        { name: 'Beginner Strength', duration: '45 min', intensity: 'Low', icon: Dumbbell },
        { name: 'Intro to Machines', duration: '40 min', intensity: 'Low', icon: Target }
      ],
      nutrition: [
        { name: 'Dairy-Free Protein Bowl', time: '8:00 AM', macro: 'Plant Protein' },
        { name: 'Chicken & Rice', time: '12:00 PM', macro: 'Muscle Building' },
        { name: 'Almond Milk Smoothie', time: '3:00 PM', macro: 'Dairy-Free Protein' },
        { name: 'Fish & Sweet Potato', time: '7:00 PM', macro: 'Recovery' }
      ],
      schedule: [
        { day: 'Monday', activity: 'Beginner Strength', duration: '45 min', icon: Dumbbell },
        { day: 'Tuesday', activity: 'Intro to Machines', duration: '40 min', icon: Target },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Beginner Strength', duration: '45 min', icon: Dumbbell },
        { day: 'Friday', activity: 'Intro to Machines', duration: '40 min', icon: Target },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 16. Lose weight + Less fat + Advanced + Home workouts
    {
      match: ({goals, dietFocus, activityLevel, preferences}) =>
        goals.includes('Lose weight') && dietFocus.includes('Less fat') && activityLevel === 'Advanced' && preferences.includes('home_workouts'),
      workout: [
        { name: 'Advanced HIIT', duration: '40 min', intensity: 'High', icon: Zap },
        { name: 'Complex Bodyweight', duration: '50 min', intensity: 'High', icon: Dumbbell }
      ],
      nutrition: [
        { name: 'Lean Protein Breakfast', time: '8:00 AM', macro: 'Low Fat' },
        { name: 'Grilled Chicken Cobb', time: '12:00 PM', macro: 'Minimal Fat' },
        { name: 'Protein Shake', time: '3:00 PM', macro: 'Fat-Free' },
        { name: 'Steamed Halibut & Kale', time: '7:00 PM', macro: 'Ultra Lean' }
      ],
      schedule: [
        { day: 'Monday', activity: 'Advanced HIIT', duration: '40 min', icon: Zap },
        { day: 'Tuesday', activity: 'Complex Bodyweight', duration: '50 min', icon: Dumbbell },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Advanced HIIT', duration: '40 min', icon: Zap },
        { day: 'Friday', activity: 'Complex Bodyweight', duration: '50 min', icon: Dumbbell },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 17. Feel better + Eat vegetarian + Intermediate + Group classes
    {
      match: ({feelBetter, dietFocus, activityLevel, preferences}) =>
        feelBetter.includes('Feel better') && dietFocus.includes('Eat vegetarian') && activityLevel === 'Intermediate' && preferences.includes('group_classes'),
      workout: [
        { name: 'Group Yoga Flow', duration: '50 min', intensity: 'Medium', icon: Star },
        { name: 'Vegetarian Fitness Class', duration: '45 min', intensity: 'Medium', icon: Dumbbell }
      ],
      nutrition: [
        { name: 'Vegetarian Power Bowl', time: '8:00 AM', macro: 'Plant Energy' },
        { name: 'Quinoa & Veggie Bowl', time: '12:00 PM', macro: 'Complete Protein' },
        { name: 'Fruit & Nut Mix', time: '3:00 PM', macro: 'Natural Energy' },
        { name: 'Lentil & Rice Bowl', time: '7:00 PM', macro: 'Comforting' }
      ],
      schedule: [
        { day: 'Monday', activity: 'Group Yoga Flow', duration: '50 min', icon: Star },
        { day: 'Tuesday', activity: 'Vegetarian Fitness Class', duration: '45 min', icon: Dumbbell },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Group Yoga Flow', duration: '50 min', icon: Star },
        { day: 'Friday', activity: 'Vegetarian Fitness Class', duration: '45 min', icon: Dumbbell },
        { day: 'Saturday', activity: 'Group Meditation', duration: '30 min', icon: Star },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 18. Gain muscle + Track macros + Advanced + Gym workouts
    {
      match: ({goals, dietFocus, activityLevel, preferences}) =>
        goals.includes('Gain muscle') && dietFocus.includes('Track macros') && activityLevel === 'Advanced' && preferences.includes('gym_workouts'),
      workout: [
        { name: 'Advanced Power Lifting', duration: '80 min', intensity: 'High', icon: Dumbbell },
        { name: 'Precision Strength', duration: '70 min', intensity: 'High', icon: Target }
      ],
      nutrition: [
        { name: 'Precision Breakfast', time: '8:00 AM', macro: '40P/35C/25F' },
        { name: 'Macro-Perfect Lunch', time: '12:00 PM', macro: '35P/40C/25F' },
        { name: 'Post-Workout Shake', time: '3:00 PM', macro: '30P/50C/20F' },
        { name: 'Recovery Dinner', time: '7:00 PM', macro: '30P/30C/40F' }
      ],
      schedule: [
        { day: 'Monday', activity: 'Advanced Power Lifting', duration: '80 min', icon: Dumbbell },
        { day: 'Tuesday', activity: 'Precision Strength', duration: '70 min', icon: Target },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Advanced Power Lifting', duration: '80 min', icon: Dumbbell },
        { day: 'Friday', activity: 'Precision Strength', duration: '70 min', icon: Target },
        { day: 'Saturday', activity: 'Active Recovery', duration: '45 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 19. Lose weight + Eat vegan + Beginner + Outdoor activities
    {
      match: ({goals, dietFocus, activityLevel, preferences}) =>
        goals.includes('Lose weight') && dietFocus.includes('Eat vegan') && activityLevel === 'Beginner' && preferences.includes('outdoor_activities'),
      workout: [
        { name: 'Gentle Walking', duration: '30 min', intensity: 'Low', icon: Heart },
        { name: 'Beginner Hiking', duration: '45 min', intensity: 'Low', icon: TrendingUp }
      ],
      nutrition: [
        { name: 'Vegan Light Breakfast', time: '8:00 AM', macro: 'Low Calorie' },
        { name: 'Vegan Salad Bowl', time: '12:00 PM', macro: 'High Volume' },
        { name: 'Fruit Snack', time: '3:00 PM', macro: 'Natural Sweet' },
        { name: 'Vegan Soup', time: '7:00 PM', macro: 'Light & Filling' }
      ],
      schedule: [
        { day: 'Monday', activity: 'Gentle Walking', duration: '30 min', icon: Heart },
        { day: 'Tuesday', activity: 'Beginner Hiking', duration: '45 min', icon: TrendingUp },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Gentle Walking', duration: '30 min', icon: Heart },
        { day: 'Friday', activity: 'Beginner Hiking', duration: '45 min', icon: TrendingUp },
        { day: 'Saturday', activity: 'Nature Walk', duration: '40 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 20. Maintain weight + Less sugar + Intermediate + Home workouts
    {
      match: ({goals, dietFocus, activityLevel, preferences}) =>
        goals.includes('Maintain weight') && dietFocus.includes('Less sugar') && activityLevel === 'Intermediate' && preferences.includes('home_workouts'),
      workout: [
        { name: 'Home Strength Circuit', duration: '45 min', intensity: 'Medium', icon: Dumbbell },
        { name: 'Sugar-Free Cardio', duration: '40 min', intensity: 'Medium', icon: Heart }
      ],
      nutrition: [
        { name: 'Sugar-Free Breakfast', time: '8:00 AM', macro: 'Natural Sweeteners' },
        { name: 'Balanced Lunch', time: '12:00 PM', macro: 'No Added Sugar' },
        { name: 'Nut & Seed Mix', time: '3:00 PM', macro: 'Natural Energy' },
        { name: 'Wholesome Dinner', time: '7:00 PM', macro: 'Sugar-Free' }
      ],
      schedule: [
        { day: 'Monday', activity: 'Home Strength Circuit', duration: '45 min', icon: Dumbbell },
        { day: 'Tuesday', activity: 'Sugar-Free Cardio', duration: '40 min', icon: Heart },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Home Strength Circuit', duration: '45 min', icon: Dumbbell },
        { day: 'Friday', activity: 'Sugar-Free Cardio', duration: '40 min', icon: Heart },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 21. Increase step count + Eat vegetarian + Advanced + Group classes
    {
      match: ({goals, dietFocus, activityLevel, preferences}) =>
        goals.includes('Increase step count') && dietFocus.includes('Eat vegetarian') && activityLevel === 'Advanced' && preferences.includes('group_classes'),
      workout: [
        { name: 'Advanced Group Walking', duration: '75 min', intensity: 'Medium', icon: TrendingUp },
        { name: 'Group Fitness Challenge', duration: '60 min', intensity: 'High', icon: Zap }
      ],
      nutrition: [
        { name: 'Vegetarian Power Breakfast', time: '8:00 AM', macro: 'Sustained Energy' },
        { name: 'High-Protein Veggie Bowl', time: '12:00 PM', macro: 'Plant Protein' },
        { name: 'Energy-Boosting Snack', time: '3:00 PM', macro: 'Natural Fuel' },
        { name: 'Recovery Veggie Meal', time: '7:00 PM', macro: 'Post-Activity' }
      ],
      schedule: [
        { day: 'Monday', activity: 'Advanced Group Walking', duration: '75 min', icon: TrendingUp },
        { day: 'Tuesday', activity: 'Group Fitness Challenge', duration: '60 min', icon: Zap },
        { day: 'Wednesday', activity: 'Advanced Group Walking', duration: '75 min', icon: TrendingUp },
        { day: 'Thursday', activity: 'Group Fitness Challenge', duration: '60 min', icon: Zap },
        { day: 'Friday', activity: 'Advanced Group Walking', duration: '75 min', icon: TrendingUp },
        { day: 'Saturday', activity: 'Group Hiking', duration: '90 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 22. Manage stress + Less dairy + Beginner + Outdoor activities
    {
      match: ({goals, dietFocus, activityLevel, preferences}) =>
        goals.includes('Manage stress') && dietFocus.includes('Less dairy') && activityLevel === 'Beginner' && preferences.includes('outdoor_activities'),
      workout: [
        { name: 'Gentle Nature Walk', duration: '25 min', intensity: 'Low', icon: Heart },
        { name: 'Beginner Outdoor Yoga', duration: '30 min', intensity: 'Low', icon: Star }
      ],
      nutrition: [
        { name: 'Dairy-Free Calming Breakfast', time: '8:00 AM', macro: 'Soothing' },
        { name: 'Comfort Lunch', time: '12:00 PM', macro: 'Stress-Reducing' },
        { name: 'Herbal Tea & Nuts', time: '3:00 PM', macro: 'Relaxing' },
        { name: 'Dairy-Free Comfort Dinner', time: '7:00 PM', macro: 'Nourishing' }
      ],
      schedule: [
        { day: 'Monday', activity: 'Gentle Nature Walk', duration: '25 min', icon: Heart },
        { day: 'Tuesday', activity: 'Beginner Outdoor Yoga', duration: '30 min', icon: Star },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Gentle Nature Walk', duration: '25 min', icon: Heart },
        { day: 'Friday', activity: 'Beginner Outdoor Yoga', duration: '30 min', icon: Star },
        { day: 'Saturday', activity: 'Meditation Walk', duration: '35 min', icon: Star },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 23. Gain muscle + Less fat + Intermediate + Gym workouts
    {
      match: ({goals, dietFocus, activityLevel, preferences}) =>
        goals.includes('Gain muscle') && dietFocus.includes('Less fat') && activityLevel === 'Intermediate' && preferences.includes('gym_workouts'),
      workout: [
        { name: 'Lean Muscle Building', duration: '55 min', intensity: 'Medium', icon: Dumbbell },
        { name: 'Fat-Burning Strength', duration: '50 min', intensity: 'Medium', icon: Target }
      ],
      nutrition: [
        { name: 'Lean Protein Breakfast', time: '8:00 AM', macro: 'Low Fat' },
        { name: 'Muscle-Building Lunch', time: '12:00 PM', macro: 'High Protein' },
        { name: 'Post-Workout Shake', time: '3:00 PM', macro: 'Recovery' },
        { name: 'Lean Dinner', time: '7:00 PM', macro: 'Muscle Support' }
      ],
      schedule: [
        { day: 'Monday', activity: 'Lean Muscle Building', duration: '55 min', icon: Dumbbell },
        { day: 'Tuesday', activity: 'Fat-Burning Strength', duration: '50 min', icon: Target },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Lean Muscle Building', duration: '55 min', icon: Dumbbell },
        { day: 'Friday', activity: 'Fat-Burning Strength', duration: '50 min', icon: Target },
        { day: 'Saturday', activity: 'Active Recovery', duration: '35 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 24. Lose weight + Track macros + Advanced + Home workouts
    {
      match: ({goals, dietFocus, activityLevel, preferences}) =>
        goals.includes('Lose weight') && dietFocus.includes('Track macros') && activityLevel === 'Advanced' && preferences.includes('home_workouts'),
      workout: [
        { name: 'Advanced Home HIIT', duration: '45 min', intensity: 'High', icon: Zap },
        { name: 'Precision Bodyweight', duration: '55 min', intensity: 'High', icon: Dumbbell }
      ],
      nutrition: [
        { name: 'Precision Breakfast', time: '8:00 AM', macro: '25P/35C/40F' },
        { name: 'Macro-Tracked Lunch', time: '12:00 PM', macro: '30P/30C/40F' },
        { name: 'Measured Snack', time: '3:00 PM', macro: '20P/50C/30F' },
        { name: 'Calorie-Controlled Dinner', time: '7:00 PM', macro: '35P/25C/40F' }
      ],
      schedule: [
        { day: 'Monday', activity: 'Advanced Home HIIT', duration: '45 min', icon: Zap },
        { day: 'Tuesday', activity: 'Precision Bodyweight', duration: '55 min', icon: Dumbbell },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Advanced Home HIIT', duration: '45 min', icon: Zap },
        { day: 'Friday', activity: 'Precision Bodyweight', duration: '55 min', icon: Dumbbell },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 25. Feel better + Less sugar + Intermediate + Group classes
    {
      match: ({feelBetter, dietFocus, activityLevel, preferences}) =>
        feelBetter.includes('Feel better') && dietFocus.includes('Less sugar') && activityLevel === 'Intermediate' && preferences.includes('group_classes'),
      workout: [
        { name: 'Wellness Group Class', duration: '50 min', intensity: 'Medium', icon: Heart },
        { name: 'Sugar-Free Fitness', duration: '45 min', intensity: 'Medium', icon: Dumbbell }
      ],
      nutrition: [
        { name: 'Sugar-Free Wellness Breakfast', time: '8:00 AM', macro: 'Natural Energy' },
        { name: 'Balanced Wellness Lunch', time: '12:00 PM', macro: 'Sustained Energy' },
        { name: 'Natural Sweet Snack', time: '3:00 PM', macro: 'Fruit-Based' },
        { name: 'Comforting Dinner', time: '7:00 PM', macro: 'Sugar-Free' }
      ],
      schedule: [
        { day: 'Monday', activity: 'Wellness Group Class', duration: '50 min', icon: Heart },
        { day: 'Tuesday', activity: 'Sugar-Free Fitness', duration: '45 min', icon: Dumbbell },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Wellness Group Class', duration: '50 min', icon: Heart },
        { day: 'Friday', activity: 'Sugar-Free Fitness', duration: '45 min', icon: Dumbbell },
        { day: 'Saturday', activity: 'Group Meditation', duration: '30 min', icon: Star },
                 { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
       ]
     },
     {
      match: ({goals, dietFocus, barriers}) =>
        goals.includes('Modify my diet') && dietFocus.includes('Eat vegan') && barriers.includes('Lack of time'),
      workout: [
        { name: 'Express HIIT', duration: '20 min', intensity: 'High', icon: Zap },
        { name: 'Bodyweight Circuit', duration: '25 min', intensity: 'Medium', icon: Dumbbell }
      ],
      nutrition: [
        { name: 'Vegan Protein Shake', time: '8:00 AM', macro: 'Plant Protein' },
        { name: 'Chickpea Salad', time: '12:00 PM', macro: 'High Protein' },
        { name: 'Fruit & Nut Snack', time: '3:00 PM', macro: 'Healthy Fats' },
        { name: 'Tofu Stir Fry', time: '7:00 PM', macro: 'Complete Protein' }
      ],
      schedule: [
                  { day: 'Monday', activity: 'Express HIIT', duration: '20 min', icon: Zap },
          { day: 'Tuesday', activity: 'Bodyweight Circuit', duration: '25 min', icon: Dumbbell },
          { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
          { day: 'Thursday', activity: 'Express HIIT', duration: '20 min', icon: Zap },
        { day: 'Friday', activity: 'Bodyweight Circuit', duration: '25 min', icon: Dumbbell },
        { day: 'Saturday', activity: 'Active Recovery', duration: '20 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 9. Gain muscle + Less sugar + Active
    {
      match: ({goals, dietFocus, activityLevel}) =>
        goals.includes('Gain muscle') && dietFocus.includes('Less sugar') && activityLevel === 'Active',
      workout: [
        { name: 'Advanced Strength Training', duration: '50 min', intensity: 'High', icon: Dumbbell },
        { name: 'HIIT', duration: '30 min', intensity: 'High', icon: Zap }
      ],
      nutrition: [
        { name: 'Egg White Omelette', time: '8:00 AM', macro: 'Low Sugar' },
        { name: 'Chicken & Quinoa', time: '12:00 PM', macro: 'Low Sugar' },
        { name: 'Greek Yogurt', time: '3:00 PM', macro: 'Low Sugar' },
        { name: 'Grilled Fish & Veggies', time: '7:00 PM', macro: 'Low Sugar' }
      ],
      schedule: [
                  { day: 'Monday', activity: 'Advanced Strength Training', duration: '50 min', icon: Dumbbell },
          { day: 'Tuesday', activity: 'HIIT', duration: '30 min', icon: Zap },
          { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
          { day: 'Thursday', activity: 'Advanced Strength Training', duration: '50 min', icon: Dumbbell },
        { day: 'Friday', activity: 'HIIT', duration: '30 min', icon: Zap },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 10. Lose weight + Less protein + Home workouts
    {
      match: ({goals, dietFocus, preferences}) =>
        goals.includes('Lose weight') && dietFocus.includes('Less protein') && preferences.includes('home_workouts'),
      workout: [
        { name: 'Circuit HIIT', duration: '25 min', intensity: 'High', icon: Zap },
        { name: 'Mindful Yoga', duration: '30 min', intensity: 'Low', icon: Star }
      ],
      nutrition: [
        { name: 'Fruit Smoothie', time: '8:00 AM', macro: 'Low Protein' },
        { name: 'Vegetable Stir Fry', time: '12:30 PM', macro: 'Low Protein' },
        { name: 'Rice Cakes & Avocado', time: '3:00 PM', macro: 'Low Protein' },
        { name: 'Pasta Primavera', time: '7:00 PM', macro: 'Low Protein' }
      ],
      schedule: [
        { day: 'Monday', activity: 'Circuit HIIT', duration: '25 min', icon: Zap },
        { day: 'Tuesday', activity: 'Yoga', duration: '30 min', icon: Star },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Circuit HIIT', duration: '25 min', icon: Zap },
        { day: 'Friday', activity: 'Yoga', duration: '30 min', icon: Star },
        { day: 'Saturday', activity: 'Active Recovery', duration: '20 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 11. Maintain weight + Less carbs + Outdoor activities
    {
      match: ({goals, dietFocus, preferences}) =>
        goals.includes('Maintain weight') && dietFocus.includes('Less carbs') && preferences.includes('outdoor_activities'),
      workout: [
        { name: 'Outdoor Cardio', duration: '40 min', intensity: 'Medium', icon: Heart },
        { name: 'Strength', duration: '40 min', intensity: 'Medium', icon: Dumbbell }
      ],
      nutrition: [
        { name: 'Egg Muffins', time: '8:00 AM', macro: 'Low Carb' },
        { name: 'Chicken Salad', time: '12:30 PM', macro: 'Low Carb' },
        { name: 'Greek Yogurt', time: '3:00 PM', macro: 'Protein' },
        { name: 'Zucchini Noodles', time: '7:00 PM', macro: 'Low Carb' }
      ],
      schedule: [
        { day: 'Monday', activity: 'Outdoor Cardio', duration: '40 min', icon: Heart },
        { day: 'Tuesday', activity: 'Strength', duration: '40 min', icon: Dumbbell },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Outdoor Cardio', duration: '40 min', icon: Heart },
        { day: 'Friday', activity: 'Strength', duration: '40 min', icon: Dumbbell },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 12. Increase step count + Social eating + Group classes
    {
      match: ({goals, barriers, preferences}) =>
        goals.includes('Increase step count') && barriers.includes('Social eating and events') && preferences.includes('group_classes'),
      workout: [
        { name: 'Group Walk', duration: '40 min', intensity: 'Low', icon: Heart },
        { name: 'Dance Class', duration: '50 min', intensity: 'Medium', icon: Star }
      ],
      nutrition: [
        { name: 'Balanced Breakfast', time: '8:00 AM', macro: 'Balanced' },
        { name: 'Nutritious Lunch', time: '12:30 PM', macro: 'Whole Foods' },
        { name: 'Healthy Snack', time: '3:00 PM', macro: 'Fruits/Nuts' },
        { name: 'Wholesome Dinner', time: '7:00 PM', macro: 'Balanced' }
      ],
      schedule: [
        { day: 'Monday', activity: 'Group Walk', duration: '40 min', icon: Heart },
        { day: 'Tuesday', activity: 'Dance Class', duration: '50 min', icon: Star },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Group Walk', duration: '40 min', icon: Heart },
        { day: 'Friday', activity: 'Dance Class', duration: '50 min', icon: Star },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 9. Lose weight + Eat vegan + Home workouts
    {
      match: ({goals, dietFocus, preferences}) =>
        goals.includes('Lose weight') && dietFocus.includes('Eat vegan') && preferences.includes('home_workouts'),
      workout: [
        { name: 'Vegan HIIT', duration: '30 min', intensity: 'High', icon: Zap },
        { name: 'Bodyweight Flow', duration: '35 min', intensity: 'Medium', icon: Dumbbell }
      ],
      nutrition: [
        { name: 'Vegan Protein Oats', time: '8:00 AM', macro: 'Plant Protein', icon: Apple },
        { name: 'Quinoa Salad', time: '12:00 PM', macro: 'High Protein', icon: Apple },
        { name: 'Fruit & Nut Snack', time: '3:00 PM', macro: 'Healthy Fats', icon: Apple },
        { name: 'Lentil Curry', time: '7:00 PM', macro: 'Complete Protein', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Vegan HIIT', duration: '30 min', icon: Zap },
        { day: 'Tuesday', activity: 'Bodyweight Flow', duration: '35 min', icon: Dumbbell },
        { day: 'Wednesday', activity: 'Yoga', duration: '30 min', icon: Star },
        { day: 'Thursday', activity: 'Vegan HIIT', duration: '30 min', icon: Zap },
        { day: 'Friday', activity: 'Bodyweight Flow', duration: '35 min', icon: Dumbbell },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 10. Gain muscle + Track macros + Gym workouts
    {
      match: ({goals, dietFocus, preferences}) =>
        goals.includes('Gain muscle') && dietFocus.includes('Track macros') && preferences.includes('gym_workouts'),
      workout: [
        { name: 'Macro Lifting', duration: '60 min', intensity: 'High', icon: Dumbbell },
        { name: 'Split Routine', duration: '50 min', intensity: 'High', icon: Target }
      ],
      nutrition: [
        { name: 'Egg White Omelette', time: '8:00 AM', macro: 'High Protein', icon: Apple },
        { name: 'Chicken & Rice', time: '12:00 PM', macro: 'Balanced', icon: Apple },
        { name: 'Protein Shake', time: '3:00 PM', macro: 'Protein', icon: Apple },
        { name: 'Salmon & Veggies', time: '7:00 PM', macro: 'Omega-3', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Macro Lifting', duration: '60 min', icon: Dumbbell },
        { day: 'Tuesday', activity: 'Split Routine', duration: '50 min', icon: Target },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Macro Lifting', duration: '60 min', icon: Dumbbell },
        { day: 'Friday', activity: 'Split Routine', duration: '50 min', icon: Target },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 11. Maintain weight + Less protein + Outdoor activities
    {
      match: ({goals, dietFocus, preferences}) =>
        goals.includes('Maintain weight') && dietFocus.includes('Less protein') && preferences.includes('outdoor_activities'),
      workout: [
        { name: 'Outdoor Cardio', duration: '40 min', intensity: 'Medium', icon: TrendingUp },
        { name: 'Nature Walk', duration: '30 min', intensity: 'Low', icon: Heart }
      ],
      nutrition: [
        { name: 'Fruit Smoothie', time: '8:00 AM', macro: 'Carbs', icon: Apple },
        { name: 'Veggie Wrap', time: '12:00 PM', macro: 'Fiber', icon: Apple },
        { name: 'Trail Mix', time: '3:00 PM', macro: 'Healthy Fats', icon: Apple },
        { name: 'Grilled Veggies', time: '7:00 PM', macro: 'Balanced', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Outdoor Cardio', duration: '40 min', icon: TrendingUp },
        { day: 'Tuesday', activity: 'Nature Walk', duration: '30 min', icon: Heart },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Outdoor Cardio', duration: '40 min', icon: TrendingUp },
        { day: 'Friday', activity: 'Nature Walk', duration: '30 min', icon: Heart },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 12. Increase step count + Social eating and events + Not Very Active
    {
      match: ({goals, barriers, activityLevel}) =>
        goals.includes('Increase step count') && barriers.includes('Social eating and events') && activityLevel === 'Not Very Active',
      workout: [
        { name: 'Step Challenge', duration: '20 min', intensity: 'Low', icon: Heart },
        { name: 'Evening Walk', duration: '30 min', intensity: 'Low', icon: Heart }
      ],
      nutrition: [
        { name: 'Balanced Breakfast', time: '8:00 AM', macro: 'Balanced', icon: Apple },
        { name: 'Light Lunch', time: '12:00 PM', macro: 'Low Calorie', icon: Apple },
        { name: 'Fruit Snack', time: '3:00 PM', macro: 'Fruits', icon: Apple },
        { name: 'Soup & Salad', time: '7:00 PM', macro: 'Light', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Step Challenge', duration: '20 min', icon: Heart },
        { day: 'Tuesday', activity: 'Evening Walk', duration: '30 min', icon: Heart },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Step Challenge', duration: '20 min', icon: Heart },
        { day: 'Friday', activity: 'Evening Walk', duration: '30 min', icon: Heart },
        { day: 'Saturday', activity: 'Active Recovery', duration: '20 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 13. Manage stress + Meditate + Home workouts
    {
      match: ({goals, preferences, barriers}) =>
        goals.includes('Manage stress') && preferences.includes('home_workouts') && barriers.includes('Meditate/Practice mindfulness'),
      workout: [
        { name: 'Mindful Yoga', duration: '30 min', intensity: 'Low', icon: Star },
        { name: 'Stretch & Meditate', duration: '25 min', intensity: 'Low', icon: Heart }
      ],
      nutrition: [
        { name: 'Oatmeal & Berries', time: '8:00 AM', macro: 'Complex Carbs', icon: Apple },
        { name: 'Veggie Wrap', time: '12:00 PM', macro: 'Balanced', icon: Apple },
        { name: 'Nuts & Seeds', time: '3:00 PM', macro: 'Healthy Fats', icon: Apple },
        { name: 'Lentil Soup', time: '7:00 PM', macro: 'Balanced', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Mindful Yoga', duration: '30 min', icon: Star },
        { day: 'Tuesday', activity: 'Stretch & Meditate', duration: '25 min', icon: Heart },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Mindful Yoga', duration: '30 min', icon: Star },
        { day: 'Friday', activity: 'Stretch & Meditate', duration: '25 min', icon: Heart },
        { day: 'Saturday', activity: 'Active Recovery', duration: '20 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 14. Gain muscle + Eat pescatarian + Group classes
    {
      match: ({goals, dietFocus, preferences}) =>
        goals.includes('Gain muscle') && dietFocus.includes('Eat pescatarian') && preferences.includes('group_classes'),
      workout: [
        { name: 'Pescatarian Power', duration: '55 min', intensity: 'High', icon: Dumbbell },
        { name: 'Group Strength', duration: '50 min', intensity: 'Medium', icon: Dumbbell }
      ],
      nutrition: [
        { name: 'Salmon Omelette', time: '8:00 AM', macro: 'Omega-3', icon: Apple },
        { name: 'Tuna Salad', time: '12:00 PM', macro: 'High Protein', icon: Apple },
        { name: 'Shrimp Snack', time: '3:00 PM', macro: 'Protein', icon: Apple },
        { name: 'Grilled Fish & Veggies', time: '7:00 PM', macro: 'Balanced', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Pescatarian Power', duration: '55 min', icon: Dumbbell },
        { day: 'Tuesday', activity: 'Group Strength', duration: '50 min', icon: Dumbbell },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Pescatarian Power', duration: '55 min', icon: Dumbbell },
        { day: 'Friday', activity: 'Group Strength', duration: '50 min', icon: Dumbbell },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 15. Lose weight + Less dairy + Evening workouts
    {
      match: ({goals, dietFocus, preferences}) =>
        goals.includes('Lose weight') && dietFocus.includes('Less dairy') && preferences.includes('evening_workouts'),
      workout: [
        { name: 'Evening HIIT', duration: '30 min', intensity: 'High', icon: Zap },
        { name: 'Stretch & Burn', duration: '25 min', intensity: 'Medium', icon: Heart }
      ],
      nutrition: [
        { name: 'Egg White Wrap', time: '8:00 AM', macro: 'Low Dairy', icon: Apple },
        { name: 'Chicken Salad', time: '12:00 PM', macro: 'Low Dairy', icon: Apple },
        { name: 'Fruit Snack', time: '3:00 PM', macro: 'Fruits', icon: Apple },
        { name: 'Grilled Veggies', time: '7:00 PM', macro: 'Balanced', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Evening HIIT', duration: '30 min', icon: Zap },
        { day: 'Tuesday', activity: 'Stretch & Burn', duration: '25 min', icon: Heart },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Evening HIIT', duration: '30 min', icon: Zap },
        { day: 'Friday', activity: 'Stretch & Burn', duration: '25 min', icon: Heart },
        { day: 'Saturday', activity: 'Active Recovery', duration: '20 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 16. Flexibility + Yoga + Home workouts
    {
      match: ({goals, preferences}) =>
        goals.includes('Flexibility') && preferences.includes('yoga') && preferences.includes('home_workouts'),
      workout: [
        { name: 'Morning Yoga', duration: '30 min', intensity: 'Low', icon: Star },
        { name: 'Stretch Routine', duration: '25 min', intensity: 'Low', icon: Heart }
      ],
      nutrition: [
        { name: 'Green Smoothie', time: '8:00 AM', macro: 'Vitamins', icon: Apple },
        { name: 'Veggie Wrap', time: '12:00 PM', macro: 'Fiber', icon: Apple },
        { name: 'Fruit Snack', time: '3:00 PM', macro: 'Fruits', icon: Apple },
        { name: 'Lentil Soup', time: '7:00 PM', macro: 'Balanced', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Morning Yoga', duration: '30 min', icon: Star },
        { day: 'Tuesday', activity: 'Stretch Routine', duration: '25 min', icon: Heart },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Morning Yoga', duration: '30 min', icon: Star },
        { day: 'Friday', activity: 'Stretch Routine', duration: '25 min', icon: Heart },
        { day: 'Saturday', activity: 'Active Recovery', duration: '20 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 17. Endurance + Eat vegetarian + Outdoor activities
    {
      match: ({goals, dietFocus, preferences}) =>
        goals.includes('Endurance') && dietFocus.includes('Eat vegetarian') && preferences.includes('outdoor_activities'),
      workout: [
        { name: 'Outdoor Run', duration: '50 min', intensity: 'High', icon: TrendingUp },
        { name: 'Cycling', duration: '60 min', intensity: 'High', icon: Zap }
      ],
      nutrition: [
        { name: 'Oatmeal & Fruit', time: '8:00 AM', macro: 'Carbs', icon: Apple },
        { name: 'Veggie Pasta', time: '12:00 PM', macro: 'Carbs', icon: Apple },
        { name: 'Nut Snack', time: '3:00 PM', macro: 'Healthy Fats', icon: Apple },
        { name: 'Lentil Stew', time: '7:00 PM', macro: 'Protein', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Outdoor Run', duration: '50 min', icon: TrendingUp },
        { day: 'Tuesday', activity: 'Cycling', duration: '60 min', icon: Zap },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Outdoor Run', duration: '50 min', icon: TrendingUp },
        { day: 'Friday', activity: 'Cycling', duration: '60 min', icon: Zap },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 18. Lose weight + Less fat + Group classes
    {
      match: ({goals, dietFocus, preferences}) =>
        goals.includes('Lose weight') && dietFocus.includes('Less fat') && preferences.includes('group_classes'),
      workout: [
        { name: 'Group HIIT', duration: '40 min', intensity: 'High', icon: Zap },
        { name: 'Dance Cardio', duration: '45 min', intensity: 'Medium', icon: Heart }
      ],
      nutrition: [
        { name: 'Egg White Wrap', time: '8:00 AM', macro: 'Low Fat', icon: Apple },
        { name: 'Chicken Salad', time: '12:00 PM', macro: 'Low Fat', icon: Apple },
        { name: 'Fruit Snack', time: '3:00 PM', macro: 'Fruits', icon: Apple },
        { name: 'Grilled Veggies', time: '7:00 PM', macro: 'Balanced', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Group HIIT', duration: '40 min', icon: Zap },
        { day: 'Tuesday', activity: 'Dance Cardio', duration: '45 min', icon: Heart },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Group HIIT', duration: '40 min', icon: Zap },
        { day: 'Friday', activity: 'Dance Cardio', duration: '45 min', icon: Heart },
        { day: 'Saturday', activity: 'Active Recovery', duration: '20 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 19. Gain muscle + Eat vegan + Gym workouts
    {
      match: ({goals, dietFocus, preferences}) =>
        goals.includes('Gain muscle') && dietFocus.includes('Eat vegan') && preferences.includes('gym_workouts'),
      workout: [
        { name: 'Vegan Strength', duration: '55 min', intensity: 'High', icon: Dumbbell },
        { name: 'Compound Lifts', duration: '50 min', intensity: 'High', icon: Target }
      ],
      nutrition: [
        { name: 'Vegan Protein Shake', time: '8:00 AM', macro: 'Plant Protein', icon: Apple },
        { name: 'Tofu Stir Fry', time: '12:00 PM', macro: 'High Protein', icon: Apple },
        { name: 'Nut Snack', time: '3:00 PM', macro: 'Healthy Fats', icon: Apple },
        { name: 'Lentil Stew', time: '7:00 PM', macro: 'Complete Protein', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Vegan Strength', duration: '55 min', icon: Dumbbell },
        { day: 'Tuesday', activity: 'Compound Lifts', duration: '50 min', icon: Target },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Vegan Strength', duration: '55 min', icon: Dumbbell },
        { day: 'Friday', activity: 'Compound Lifts', duration: '50 min', icon: Target },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 20. Maintain weight + Less sugar + Home workouts
    {
      match: ({goals, dietFocus, preferences}) =>
        goals.includes('Maintain weight') && dietFocus.includes('Less sugar') && preferences.includes('home_workouts'),
      workout: [
        { name: 'Home Cardio', duration: '30 min', intensity: 'Medium', icon: Heart },
        { name: 'Bodyweight Strength', duration: '35 min', intensity: 'Medium', icon: Dumbbell }
      ],
      nutrition: [
        { name: 'Oatmeal', time: '8:00 AM', macro: 'Low Sugar', icon: Apple },
        { name: 'Chicken Wrap', time: '12:00 PM', macro: 'Low Sugar', icon: Apple },
        { name: 'Fruit Snack', time: '3:00 PM', macro: 'Fruits', icon: Apple },
        { name: 'Veggie Stir Fry', time: '7:00 PM', macro: 'Balanced', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Home Cardio', duration: '30 min', icon: Heart },
        { day: 'Tuesday', activity: 'Bodyweight Strength', duration: '35 min', icon: Dumbbell },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Home Cardio', duration: '30 min', icon: Heart },
        { day: 'Friday', activity: 'Bodyweight Strength', duration: '35 min', icon: Dumbbell },
        { day: 'Saturday', activity: 'Active Recovery', duration: '20 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 21. Manage stress + Less protein + Yoga
    {
      match: ({goals, dietFocus, preferences}) =>
        goals.includes('Manage stress') && dietFocus.includes('Less protein') && preferences.includes('yoga'),
      workout: [
        { name: 'Gentle Yoga', duration: '40 min', intensity: 'Low', icon: Star },
        { name: 'Stretch & Meditate', duration: '30 min', intensity: 'Low', icon: Heart }
      ],
      nutrition: [
        { name: 'Oatmeal & Berries', time: '8:00 AM', macro: 'Carbs', icon: Apple },
        { name: 'Veggie Wrap', time: '12:00 PM', macro: 'Fiber', icon: Apple },
        { name: 'Fruit Snack', time: '3:00 PM', macro: 'Fruits', icon: Apple },
        { name: 'Lentil Soup', time: '7:00 PM', macro: 'Balanced', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Gentle Yoga', duration: '40 min', icon: Star },
        { day: 'Tuesday', activity: 'Stretch & Meditate', duration: '30 min', icon: Heart },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Gentle Yoga', duration: '40 min', icon: Star },
        { day: 'Friday', activity: 'Stretch & Meditate', duration: '30 min', icon: Heart },
        { day: 'Saturday', activity: 'Active Recovery', duration: '20 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 22. Increase step count + Eat pescatarian + Outdoor activities
    {
      match: ({goals, dietFocus, preferences}) =>
        goals.includes('Increase step count') && dietFocus.includes('Eat pescatarian') && preferences.includes('outdoor_activities'),
      workout: [
        { name: 'Pescatarian Walk', duration: '30 min', intensity: 'Low', icon: Heart },
        { name: 'Nature Hike', duration: '45 min', intensity: 'Medium', icon: TrendingUp }
      ],
      nutrition: [
        { name: 'Salmon Toast', time: '8:00 AM', macro: 'Omega-3', icon: Apple },
        { name: 'Tuna Salad', time: '12:00 PM', macro: 'Protein', icon: Apple },
        { name: 'Shrimp Snack', time: '3:00 PM', macro: 'Protein', icon: Apple },
        { name: 'Grilled Fish & Veggies', time: '7:00 PM', macro: 'Balanced', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Pescatarian Walk', duration: '30 min', icon: Heart },
        { day: 'Tuesday', activity: 'Nature Hike', duration: '45 min', icon: TrendingUp },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Pescatarian Walk', duration: '30 min', icon: Heart },
        { day: 'Friday', activity: 'Nature Hike', duration: '45 min', icon: TrendingUp },
        { day: 'Saturday', activity: 'Active Recovery', duration: '20 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // 23. Flexibility + Eat vegan + Home workouts
    {
      match: ({goals, dietFocus, preferences}) =>
        goals.includes('Flexibility') && dietFocus.includes('Eat vegan') && preferences.includes('home_workouts'),
      workout: [
        { name: 'Vegan Yoga', duration: '35 min', intensity: 'Low', icon: Star },
        { name: 'Stretch Routine', duration: '25 min', intensity: 'Low', icon: Heart }
      ],
      nutrition: [
        { name: 'Green Smoothie', time: '8:00 AM', macro: 'Vitamins', icon: Apple },
        { name: 'Vegan Wrap', time: '12:00 PM', macro: 'Fiber', icon: Apple },
        { name: 'Fruit Snack', time: '3:00 PM', macro: 'Fruits', icon: Apple },
        { name: 'Lentil Soup', time: '7:00 PM', macro: 'Balanced', icon: Apple }
      ],
      schedule: [
        { day: 'Monday', activity: 'Vegan Yoga', duration: '35 min', icon: Star },
        { day: 'Tuesday', activity: 'Stretch Routine', duration: '25 min', icon: Heart },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', icon: Heart },
        { day: 'Thursday', activity: 'Vegan Yoga', duration: '35 min', icon: Star },
        { day: 'Friday', activity: 'Stretch Routine', duration: '25 min', icon: Heart },
        { day: 'Saturday', activity: 'Active Recovery', duration: '20 min', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    },
    // ...add more combinations as needed...
  ];

  function getPersonalizedPlans() {
    const { goals = [], dietFocus = [], barriers = [], preferences = [], activityLevel = '', feelBetter = [] } = onboardingData;
    for (const combo of planCombinations) {
      if (combo.match({goals, dietFocus, barriers, preferences, activityLevel, feelBetter})) {
        return {
          workout: combo.workout,
          nutrition: combo.nutrition,
          schedule: combo.schedule
        };
      }
    }
    // Fallback
    return {
      workout: [
        { name: 'General Fitness', duration: '30 min', intensity: 'Medium', icon: Dumbbell }
      ],
      nutrition: [
        { name: 'Balanced Breakfast', time: '8:00 AM', macro: 'Balanced' },
        { name: 'Nutritious Lunch', time: '12:30 PM', macro: 'Whole Foods' },
        { name: 'Healthy Snack', time: '3:00 PM', macro: 'Fruits/Nuts' },
        { name: 'Wholesome Dinner', time: '7:00 PM', macro: 'Balanced' }
      ],
      schedule: [
        { day: 'Monday', activity: 'Cardio', duration: '30 min', icon: Heart },
        { day: 'Tuesday', activity: 'Strength', duration: '40 min', icon: Dumbbell },
        { day: 'Wednesday', activity: 'Yoga', duration: '45 min', icon: Star },
        { day: 'Thursday', activity: 'Cardio', duration: '30 min', icon: Heart },
        { day: 'Friday', activity: 'Strength', duration: '40 min', icon: Dumbbell },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min', icon: Zap },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', icon: Heart }
      ]
    };
  }

  // --- Personalized Workout Plan ---
  const getPersonalizedExercisePlan = () => {
    const { goals = [], barriers = [], preferences = [], activityLevel = '', dietFocus = [] } = onboardingData;
    // --- Unique Combination 1: Gain muscle + Vegetarian + Lack of time ---
    if (
      goals.includes('Gain muscle') &&
      dietFocus.includes('Eat vegetarian') &&
      barriers.includes('Lack of time')
    ) {
      return {
        exercises: [
          { name: 'Full-Body Strength (Short)', duration: '30 min', intensity: 'High', calories: '250-350', icon: Dumbbell },
          { name: 'HIIT Circuit', duration: '20 min', intensity: 'High', calories: '200-250', icon: Zap }
        ],
        tips: [
          'Focus on compound lifts',
          'Use resistance bands or bodyweight at home',
          'Keep workouts short but intense',
          'Prioritize recovery and protein intake'
        ]
      };
    }
    // --- Unique Combination 2: Lose weight + Low carb + Home workouts ---
    if (
      goals.includes('Lose weight') &&
      dietFocus.includes('Less carbs') &&
      preferences.includes('home_workouts')
    ) {
      return {
        exercises: [
          { name: 'HIIT Home Circuit', duration: '25 min', intensity: 'High', calories: '250-350', icon: Zap },
          { name: 'Daily Walk', duration: '30 min', intensity: 'Low', calories: '100-150', icon: Heart }
        ],
        tips: [
          'Combine HIIT and walking for fat loss',
          'Keep carbs low and protein high',
          'Stay consistent with daily movement'
        ]
      };
    }
    // --- Unique Combination 3: Manage stress + Social eating barrier ---
    if (
      goals.includes('Manage stress') &&
      barriers.includes('Social eating and events')
    ) {
      return {
        exercises: [
          { name: 'Yoga Flow', duration: '30 min', intensity: 'Low', calories: '80-120', icon: Star },
          { name: 'Stretch & Breathe', duration: '20 min', intensity: 'Low', calories: '50-80', icon: Heart }
        ],
        tips: [
          'Practice yoga and stretching for stress relief',
          'Use mindful movement to manage cravings',
          'Plan healthy snacks for social events'
        ]
      };
    }
    // --- Fallback: Use previous logic for other cases ---
    // ...existing fallback logic here...
    // ... (copy the previous fallback logic for general cases) ...
    const fallback = (() => {
      let exercises = [];
      let tips = [];
      if (goals.includes('Gain muscle')) {
        exercises.push(
          { name: 'Heavy Lifting', duration: '60 min', intensity: 'High', calories: '400-500', icon: Dumbbell },
          { name: 'Compound Movements', duration: '45 min', intensity: 'High', calories: '350-400', icon: Target },
          { name: 'Progressive Overload', duration: '50 min', intensity: 'Medium', calories: '300-350', icon: TrendingUp }
        );
        tips.push(
          'Focus on compound exercises like squats, deadlifts, and bench press',
          'Progressive overload is key - gradually increase weights',
          'Ensure adequate protein intake for muscle growth',
          'Allow proper rest between workout sessions'
        );
      }
      if (goals.includes('Lose weight')) {
        exercises.push(
          { name: 'Cardio HIIT', duration: '30 min', intensity: 'High', calories: '400-500', icon: Flame },
          { name: 'Strength Training', duration: '45 min', intensity: 'Medium', calories: '300-350', icon: Dumbbell },
          { name: 'Yoga Flow', duration: '20 min', intensity: 'Low', calories: '150-200', icon: Heart }
        );
        tips.push(
          'Focus on high-intensity cardio to maximize calorie burn',
          'Include strength training to build lean muscle mass',
          'Maintain a caloric deficit through diet and exercise',
          'Stay consistent with your workout routine'
        );
      }
      if (goals.includes('Maintain weight')) {
        exercises.push(
          { name: 'Balanced Cardio', duration: '30 min', intensity: 'Medium', calories: '250-300', icon: Heart },
          { name: 'Functional Training', duration: '40 min', intensity: 'Medium', calories: '280-330', icon: Target }
        );
        tips.push(
          'Maintain a balanced approach to fitness',
          'Focus on overall health and wellness',
          'Include both cardio and strength training',
          'Listen to your body and adjust intensity as needed'
        );
      }
      if (barriers.includes('Lack of time')) {
        exercises.push({ name: 'Quick HIIT', duration: '15 min', intensity: 'High', calories: '200-250', icon: Zap });
        tips.push('Short, effective routines for busy schedules');
      }
      if (preferences.includes('home_workouts')) {
        exercises.push({ name: 'Home Bodyweight Circuit', duration: '25 min', intensity: 'Medium', calories: '200', icon: Dumbbell });
        tips.push('No equipment needed, perfect for home');
      }
      if (activityLevel === 'Not Very Active') {
        exercises.push({ name: 'Beginner Walk', duration: '20 min', intensity: 'Low', calories: '80-100', icon: Heart });
        tips.push('Start with low-impact activities and build up gradually');
      }
      if (exercises.length === 0) {
        exercises = [
          { name: 'General Fitness', duration: '30 min', intensity: 'Medium', calories: '200-300', icon: Dumbbell }
        ];
        tips = ['Stay active and consistent!'];
      }
      return { exercises, tips };
    })();
    return fallback;
  };

  // --- Personalized Nutrition Plan ---
  const getPersonalizedDietPlan = () => {
    const { goals = [], dietFocus = [], barriers = [] } = onboardingData;
    // --- Unique Combination 1: Gain muscle + Vegetarian + Lack of time ---
    if (
      goals.includes('Gain muscle') &&
      dietFocus.includes('Eat vegetarian') &&
      barriers.includes('Lack of time')
    ) {
      return {
        meals: [
          { name: 'Quick Veg Protein Shake', time: '8:00 AM', calories: '350', macro: 'Plant Protein', icon: Apple },
          { name: 'Lentil Salad', time: '12:00 PM', calories: '400', macro: 'High Protein', icon: Apple },
          { name: 'Nut Butter Snack', time: '3:00 PM', calories: '200', macro: 'Healthy Fats', icon: Apple },
          { name: 'Tofu Stir Fry', time: '7:00 PM', calories: '500', macro: 'Complete Protein', icon: Apple }
        ],
        nutritionTips: [
          'Use quick protein sources like shakes and nuts',
          'Batch cook lentils and tofu for the week',
          'Focus on high-protein vegetarian meals',
          'Supplement with B12 and iron if needed'
        ]
      };
    }
    // --- Unique Combination 2: Lose weight + Low carb + Home workouts ---
    if (
      goals.includes('Lose weight') &&
      dietFocus.includes('Less carbs') &&
      barriers.includes('Difficult to make food choices')
    ) {
      return {
        meals: [
          { name: 'Egg Muffins', time: '8:00 AM', calories: '250', macro: 'Low Carb', icon: Apple },
          { name: 'Chicken Salad', time: '12:30 PM', calories: '350', macro: 'Low Carb', icon: Apple },
          { name: 'Greek Yogurt', time: '3:00 PM', calories: '120', macro: 'Protein', icon: Apple },
          { name: 'Zucchini Noodles', time: '7:00 PM', calories: '300', macro: 'Low Carb', icon: Apple }
        ],
        nutritionTips: [
          'Prep low-carb meals in advance',
          'Keep healthy snacks available',
          'Focus on protein and fiber for satiety',
          'Drink water before meals'
        ]
      };
    }
    // --- Unique Combination 3: Manage stress + Social eating barrier ---
    if (
      goals.includes('Manage stress') &&
      barriers.includes('Social eating and events')
    ) {
      return {
        meals: [
          { name: 'Oatmeal with Berries', time: '8:00 AM', calories: '300', macro: 'Complex Carbs', icon: Apple },
          { name: 'Grilled Fish', time: '1:00 PM', calories: '400', macro: 'Omega-3', icon: Apple },
          { name: 'Fruit & Nut Snack', time: '4:00 PM', calories: '180', macro: 'Healthy Fats', icon: Apple },
          { name: 'Veggie Stir Fry', time: '7:00 PM', calories: '350', macro: 'Balanced', icon: Apple }
        ],
        nutritionTips: [
          'Eat mindfully at social events',
          'Choose healthy fats and complex carbs',
          'Plan snacks to avoid cravings',
          'Stay hydrated and avoid sugary drinks'
        ]
      };
    }
    // --- Diet Focus Specific Suggestions ---
    if (dietFocus.includes('Less fat')) {
      return {
        meals: [
          { name: 'Oatmeal with Fruit', time: '8:00 AM', calories: '250', macro: 'Low Fat', icon: Apple },
          { name: 'Grilled Chicken Salad', time: '12:30 PM', calories: '350', macro: 'Low Fat', icon: Apple },
          { name: 'Vegetable Soup', time: '3:00 PM', calories: '120', macro: 'Low Fat', icon: Apple },
          { name: 'Steamed Fish & Veggies', time: '7:00 PM', calories: '400', macro: 'Low Fat', icon: Apple }
        ],
        nutritionTips: [
          'Choose lean meats and fish',
          'Avoid fried foods and creamy sauces',
          'Use herbs and spices for flavor instead of oil',
          'Snack on fruit or veggies instead of chips'
        ]
      };
    }
    if (dietFocus.includes('Less dairy')) {
      return {
        meals: [
          { name: 'Dairy-Free Overnight Oats', time: '8:00 AM', calories: '280', macro: 'No Dairy', icon: Apple },
          { name: 'Quinoa & Veggie Bowl', time: '12:30 PM', calories: '350', macro: 'No Dairy', icon: Apple },
          { name: 'Fruit & Nut Snack', time: '3:00 PM', calories: '150', macro: 'No Dairy', icon: Apple },
          { name: 'Grilled Chicken & Greens', time: '7:00 PM', calories: '400', macro: 'No Dairy', icon: Apple }
        ],
        nutritionTips: [
          'Use plant-based milks (almond, oat, soy)',
          'Choose dairy-free yogurts and cheeses',
          'Read labels for hidden dairy ingredients',
          'Get calcium from leafy greens and nuts'
        ]
      };
    }
    if (dietFocus.includes('Less sugar')) {
      return {
        meals: [
          { name: 'Scrambled Eggs & Veggies', time: '8:00 AM', calories: '220', macro: 'Low Sugar', icon: Apple },
          { name: 'Turkey Lettuce Wraps', time: '12:30 PM', calories: '300', macro: 'Low Sugar', icon: Apple },
          { name: 'Carrot Sticks & Hummus', time: '3:00 PM', calories: '100', macro: 'Low Sugar', icon: Apple },
          { name: 'Baked Salmon & Asparagus', time: '7:00 PM', calories: '420', macro: 'Low Sugar', icon: Apple }
        ],
        nutritionTips: [
          'Avoid sugary drinks and desserts',
          'Snack on nuts, seeds, or veggies',
          'Read labels for added sugars',
          'Use fruit to satisfy sweet cravings'
        ]
      };
    }
    if (dietFocus.includes('Less protein')) {
      return {
        meals: [
          { name: 'Fruit Smoothie', time: '8:00 AM', calories: '180', macro: 'Low Protein', icon: Apple },
          { name: 'Vegetable Stir Fry', time: '12:30 PM', calories: '250', macro: 'Low Protein', icon: Apple },
          { name: 'Rice Cakes & Avocado', time: '3:00 PM', calories: '120', macro: 'Low Protein', icon: Apple },
          { name: 'Pasta Primavera', time: '7:00 PM', calories: '400', macro: 'Low Protein', icon: Apple }
        ],
        nutritionTips: [
          'Focus on grains, fruits, and vegetables',
          'Limit meat, eggs, and dairy',
          'Use beans and lentils in moderation',
          'Balance meals with healthy fats and carbs'
        ]
      };
    }
    // --- End Diet Focus Specific Suggestions ---
    // --- Fallback: Use previous logic for other cases ---
    const fallback = (() => {
      let meals = [];
      let nutritionTips = [];
      if (goals.includes('Gain muscle')) {
        meals.push(
          { name: 'Protein-Packed Breakfast', time: '8:00 AM', calories: '500', macro: 'High Protein', icon: Apple },
          { name: 'Pre-Workout Meal', time: '11:30 AM', calories: '400', macro: 'Carbs + Protein', icon: Apple },
          { name: 'Post-Workout Shake', time: '2:00 PM', calories: '300', macro: 'Fast Protein', icon: Apple },
          { name: 'Muscle-Building Dinner', time: '7:00 PM', calories: '600', macro: 'Complete Protein', icon: Apple }
        );
        nutritionTips.push(
          'Consume 1.6-2.2g of protein per kg of body weight',
          'Eat a meal 2-3 hours before working out',
          'Have protein within 30 minutes after exercise',
          'Include complex carbs for energy and recovery'
        );
      }
      if (goals.includes('Lose weight')) {
        meals.push(
          { name: 'Protein-Rich Breakfast', time: '8:00 AM', calories: '300', macro: 'High Protein', icon: Apple },
          { name: 'Light Lunch', time: '12:30 PM', calories: '400', macro: 'Balanced', icon: Apple },
          { name: 'Healthy Snack', time: '3:00 PM', calories: '150', macro: 'Fiber', icon: Apple },
          { name: 'Lean Dinner', time: '7:00 PM', calories: '450', macro: 'Low Carb', icon: Apple }
        );
        nutritionTips.push(
          'Focus on high-protein foods to maintain muscle mass',
          'Include plenty of vegetables for fiber and nutrients',
          'Limit processed foods and added sugars',
          'Stay hydrated throughout the day'
        );
      }
      if (dietFocus.includes('Eat vegetarian')) {
        meals.push(
          { name: 'Vegetarian Protein Bowl', time: '1:00 PM', calories: '400', macro: 'Plant Protein', icon: Apple }
        );
        nutritionTips.push('Combine grains and legumes for complete protein', 'Include B12 and iron-rich foods');
      }
      if (barriers.includes('Difficult to make food choices')) {
        meals.push({ name: 'Simple Meal Prep', time: 'Any', calories: '350', macro: 'Easy', icon: Apple });
        nutritionTips.push('Repeat favorite meals and keep healthy snacks available');
      }
      if (meals.length === 0) {
        meals = [
          { name: 'Balanced Breakfast', time: '8:00 AM', calories: '400', macro: 'Balanced', icon: Apple },
          { name: 'Nutritious Lunch', time: '12:30 PM', calories: '500', macro: 'Whole Foods', icon: Apple },
          { name: 'Healthy Snack', time: '3:00 PM', calories: '200', macro: 'Fruits/Nuts', icon: Apple },
          { name: 'Wholesome Dinner', time: '7:00 PM', calories: '550', macro: 'Balanced', icon: Apple }
        ];
        nutritionTips = [
          'Focus on whole, unprocessed foods',
          'Include a variety of colorful vegetables',
          'Choose lean proteins and healthy fats',
          'Maintain consistent meal timing'
        ];
      }
      return { meals, nutritionTips };
    })();
    return fallback;
  };

  // --- Personalized Weekly Schedule ---
  const getWeeklySchedule = () => {
    const { goals = [], activityLevel = '', dietFocus = [], barriers = [], preferences = [] } = onboardingData;

    // 1. Increase step count + Outdoor activities
    if (
      goals.includes('Increase step count') &&
      preferences.includes('outdoor_activities')
    ) {
      return [
        { day: 'Monday', activity: 'Long Walk', duration: '60 min', intensity: 'Low', icon: Heart },
        { day: 'Tuesday', activity: 'Hiking', duration: '90 min', intensity: 'Medium', icon: TrendingUp },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min', intensity: 'Rest', icon: Heart },
        { day: 'Thursday', activity: 'Brisk Walk', duration: '45 min', intensity: 'Medium', icon: Heart },
        { day: 'Friday', activity: 'Outdoor Jog', duration: '30 min', intensity: 'Medium', icon: TrendingUp },
        { day: 'Saturday', activity: 'Nature Walk', duration: '60 min', intensity: 'Low', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', intensity: 'Rest', icon: Heart }
      ];
    }

    // 2. Modify my diet + Track macros
    if (
      goals.includes('Modify my diet') &&
      dietFocus.includes('Track macros')
    ) {
      return [
        { day: 'Monday', activity: 'Strength & Cardio', duration: '45 min', intensity: 'Medium', icon: Dumbbell },
        { day: 'Tuesday', activity: 'Macro Meal Prep', duration: '30 min', intensity: 'Low', icon: Apple },
        { day: 'Wednesday', activity: 'HIIT', duration: '30 min', intensity: 'High', icon: Zap },
        { day: 'Thursday', activity: 'Yoga', duration: '40 min', intensity: 'Low', icon: Star },
        { day: 'Friday', activity: 'Strength', duration: '45 min', intensity: 'Medium', icon: Dumbbell },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min', intensity: 'Low', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', intensity: 'Rest', icon: Heart }
      ];
    }

    // 3. Gain muscle + Home workouts
    if (
      goals.includes('Gain muscle') &&
      preferences.includes('home_workouts')
    ) {
      return [
        { day: 'Monday', activity: 'Bodyweight Strength', duration: '40 min', intensity: 'Medium', icon: Dumbbell },
        { day: 'Tuesday', activity: 'Resistance Band Workout', duration: '35 min', intensity: 'Medium', icon: Target },
        { day: 'Wednesday', activity: 'Rest/Stretch', duration: '20 min', intensity: 'Low', icon: Heart },
        { day: 'Thursday', activity: 'Bodyweight Strength', duration: '40 min', intensity: 'Medium', icon: Dumbbell },
        { day: 'Friday', activity: 'Core & Mobility', duration: '30 min', intensity: 'Low', icon: Star },
        { day: 'Saturday', activity: 'Full Body Circuit', duration: '45 min', intensity: 'High', icon: Zap },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', intensity: 'Rest', icon: Heart }
      ];
    }

    // 4. Lose weight + Manage stress
    if (
      goals.includes('Lose weight') &&
      goals.includes('Manage stress')
    ) {
      return [
        { day: 'Monday', activity: 'Cardio HIIT', duration: '30 min', intensity: 'High', icon: Zap },
        { day: 'Tuesday', activity: 'Yoga', duration: '40 min', intensity: 'Low', icon: Star },
        { day: 'Wednesday', activity: 'Brisk Walk', duration: '45 min', intensity: 'Medium', icon: Heart },
        { day: 'Thursday', activity: 'Strength', duration: '40 min', intensity: 'Medium', icon: Dumbbell },
        { day: 'Friday', activity: 'Meditation & Stretch', duration: '30 min', intensity: 'Low', icon: Heart },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min', intensity: 'Low', icon: Heart },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', intensity: 'Rest', icon: Heart }
      ];
    }

    // 5. Maintain weight + Less dairy
    if (
      goals.includes('Maintain weight') &&
      dietFocus.includes('Less dairy')
    ) {
      return [
        { day: 'Monday', activity: 'Cardio', duration: '30 min', intensity: 'Medium', icon: Heart },
        { day: 'Tuesday', activity: 'Strength', duration: '40 min', intensity: 'Medium', icon: Dumbbell },
        { day: 'Wednesday', activity: 'Yoga', duration: '45 min', intensity: 'Low', icon: Star },
        { day: 'Thursday', activity: 'Cardio', duration: '30 min', intensity: 'Medium', icon: Heart },
        { day: 'Friday', activity: 'Strength', duration: '40 min', intensity: 'Medium', icon: Dumbbell },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min', intensity: 'Low', icon: Zap },
        { day: 'Sunday', activity: 'Rest', duration: '0 min', intensity: 'Rest', icon: Heart }
      ];
    }

    // ...existing unique combos (Gain muscle + Vegetarian + Lack of time, etc.)...
    let schedule = [];
    if (goals.includes('Gain muscle')) {
      schedule = [
        { day: 'Monday', activity: 'Upper Body', duration: '60 min', intensity: 'High', icon: Dumbbell },
        { day: 'Tuesday', activity: 'Lower Body', duration: '60 min', intensity: 'High', icon: Target },
        { day: 'Wednesday', activity: 'Rest/Cardio', duration: '30 min', intensity: 'Low', icon: Heart },
        { day: 'Thursday', activity: 'Upper Body', duration: '60 min', intensity: 'High', icon: Dumbbell },
        { day: 'Friday', activity: 'Lower Body', duration: '60 min', intensity: 'High', icon: Target },
        { day: 'Saturday', activity: 'Full Body', duration: '45 min', intensity: 'Medium', icon: Zap },
        { day: 'Sunday', activity: 'Rest Day', duration: '0 min', intensity: 'Rest', icon: Heart }
      ];
    }
    if (goals.includes('Lose weight')) {
      schedule = [
        { day: 'Monday', activity: 'Cardio HIIT', duration: '45 min', intensity: 'High', icon: Flame },
        { day: 'Tuesday', activity: 'Strength Training', duration: '50 min', intensity: 'Medium', icon: Dumbbell },
        { day: 'Wednesday', activity: 'Active Recovery', duration: '30 min', intensity: 'Low', icon: Heart },
        { day: 'Thursday', activity: 'Cardio + Strength', duration: '60 min', intensity: 'High', icon: Target },
        { day: 'Friday', activity: 'Flexibility + Core', duration: '40 min', intensity: 'Medium', icon: Zap },
        { day: 'Saturday', activity: 'Long Cardio', duration: '45 min', intensity: 'Medium', icon: TrendingUp },
        { day: 'Sunday', activity: 'Rest Day', duration: '0 min', intensity: 'Rest', icon: Heart }
      ];
    }
    if (activityLevel === 'Not Very Active') {
      schedule.push({ day: 'Daily', activity: 'Beginner Walk', duration: '20 min', intensity: 'Low', icon: Heart });
    }
    if (schedule.length === 0) {
      schedule = [
        { day: 'Monday', activity: 'Cardio', duration: '30 min', intensity: 'Medium', icon: Heart },
        { day: 'Tuesday', activity: 'Strength', duration: '40 min', intensity: 'Medium', icon: Dumbbell },
        { day: 'Wednesday', activity: 'Yoga', duration: '45 min', intensity: 'Low', icon: Star },
        { day: 'Thursday', activity: 'Cardio', duration: '30 min', intensity: 'Medium', icon: Heart },
        { day: 'Friday', activity: 'Strength', duration: '40 min', intensity: 'Medium', icon: Dumbbell },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min', intensity: 'Low', icon: Zap },
        { day: 'Sunday', activity: 'Rest Day', duration: '0 min', intensity: 'Rest', icon: Heart }
      ];
    }
    return schedule;
  };

  // Get comprehensive personalized plans using the mapping approach
  const personalizedPlans = getPersonalizedPlans();
  const { exercises, tips } = getPersonalizedExercisePlan();
  const { meals, nutritionTips } = getPersonalizedDietPlan();
  const weeklySchedule = getWeeklySchedule();

  // Use the comprehensive plans if available, otherwise fall back to individual functions
  const finalExercises = personalizedPlans.workout || exercises;
  const finalMeals = personalizedPlans.nutrition || meals;
  const finalSchedule = personalizedPlans.schedule || weeklySchedule;
  const finalNutritionTips = nutritionTips || [
    'Eat a balanced diet with plenty of vegetables',
    'Stay hydrated throughout the day',
    'Include protein with every meal',
    'Listen to your body\'s hunger cues'
  ];

  // Find today's workout (first non-rest day in the weekly schedule)
  const todayWorkout = finalSchedule.find(day => day.duration !== '0 min') || finalSchedule[0];

  // --- Dynamic Weekly Schedule Description and Pro Tip ---
  let scheduleDescription = "A balanced weekly schedule to help you stay on track and build healthy habits";
  let scheduleProTip = "Start with 3-4 days per week and gradually increase as you build consistency!";
  if (onboardingData.goals?.includes('Gain muscle')) {
    scheduleDescription = "A muscle-building schedule focused on strength and recovery.";
    scheduleProTip = "Focus on progressive overload and allow for proper rest days.";
  } else if (onboardingData.goals?.includes('Lose weight')) {
    scheduleDescription = "A fat-burning schedule with a mix of cardio and strength.";
    scheduleProTip = "Combine HIIT and steady-state cardio for best results.";
  } else if (onboardingData.goals?.includes('Manage stress')) {
    scheduleDescription = "A stress-relief schedule with yoga, stretching, and mindful movement.";
    scheduleProTip = "Prioritize consistency and listen to your body for stress management.";
  } else if (onboardingData.activityLevel === 'Not Very Active') {
    scheduleDescription = "A gentle schedule to help you ease into regular activity.";
    scheduleProTip = "Start with low-impact activities and increase duration as you feel comfortable.";
  } else if (onboardingData.preferences?.includes('home_workouts')) {
    scheduleDescription = "A home-friendly schedule with bodyweight and minimal equipment workouts.";
    scheduleProTip = "Use household items for resistance and keep your routine flexible.";
  }

  return (
    <div className="min-h-screen bg-gradient-dark-animated p-4">
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-gradient-dark-warm">
            Your Personalized Plan
          </h1>
          <p className="text-xl text-dark-light max-w-3xl mx-auto">
            Welcome back, {onboardingData?.firstName || 'Fitness Enthusiast'}! Here's your customized workout and nutrition plan 
            based on your goals and preferences.
          </p>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-dark-steel/80 border border-dark-accent-blue/30">
            <TabsTrigger 
              value="workout" 
              className="data-[state=active]:bg-gradient-dark data-[state=active]:text-dark-white text-dark-light"
            >
              <Dumbbell className="w-4 h-4 mr-2" />
              Workout Plan
            </TabsTrigger>
            <TabsTrigger 
              value="nutrition" 
              className="data-[state=active]:bg-gradient-dark data-[state=active]:text-dark-white text-dark-light"
            >
              <Apple className="w-4 h-4 mr-2" />
              Nutrition Plan
            </TabsTrigger>
            <TabsTrigger 
              value="schedule" 
              className="data-[state=active]:bg-gradient-dark data-[state=active]:text-dark-white text-dark-light"
            >
              <Calendar className="w-4 h-4 mr-2" />
              Weekly Schedule
            </TabsTrigger>
          </TabsList>

          {/* Workout Plan Tab */}
          <TabsContent value="workout" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Exercise List */}
              <Card className="card-dark border-0 glow-dark">
                <CardHeader>
                  <CardTitle className="text-dark-light text-2xl flex items-center">
                    <Target className="w-6 h-6 mr-2" />
                    Recommended Exercises
                  </CardTitle>
                  <CardDescription className="text-dark-medium">
                    Personalized workouts based on your {onboardingData.goal || 'fitness'} goals
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {finalExercises.map((exercise, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-dark-steel/60 rounded-lg border border-dark-accent-blue/20 hover:bg-dark-steel/80 hover:border-dark-accent-blue/40 hover:shadow-lg hover:scale-[1.02] transition-all duration-300 cursor-pointer group">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-dark rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                          <exercise.icon className="w-5 h-5 text-dark-white" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-dark-light group-hover:text-white transition-colors duration-300">{exercise.name}</h4>
                          <p className="text-sm text-dark-medium group-hover:text-dark-light transition-colors duration-300">{exercise.duration} • {exercise.intensity}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Badge className="bg-gradient-dark text-dark-white border-0 group-hover:scale-105 transition-transform duration-300">
                          {exercise.calories ? `${exercise.calories} cal` : exercise.intensity}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleExerciseLike(exercise.name);
                          }}
                          className={`p-2 rounded-full transition-all duration-300 ${
                            likedExercises.has(exercise.name)
                              ? 'text-red-500 hover:text-red-400 bg-red-500/10 hover:bg-red-500/20 scale-110'
                              : 'text-gray-400 hover:text-red-500 hover:bg-red-500/10 hover:scale-110'
                          }`}
                        >
                          <Heart 
                            className={`w-5 h-5 transition-all duration-300 ${
                              likedExercises.has(exercise.name) ? 'fill-current animate-pulse' : ''
                            }`} 
                          />
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Tips */}
              <Card className="card-dark border-0 glow-dark-cool">
                <CardHeader>
                  <CardTitle className="text-dark-light text-2xl flex items-center">
                    <Zap className="w-6 h-6 mr-2" />
                    Pro Tips
                  </CardTitle>
                  <CardDescription className="text-dark-medium">
                    Expert advice to maximize your results
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {tips.map((tip, index) => (
                      <li key={index} className="flex items-start space-x-3">
                        <Star className="w-5 h-5 text-dark-accent-blue mt-0.5 flex-shrink-0" />
                        <span className="text-dark-medium">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Nutrition Plan Tab */}
          <TabsContent value="nutrition" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Meal Plan */}
              <Card className="card-dark border-0 glow-dark-warm">
                <CardHeader>
                  <CardTitle className="text-dark-light text-2xl flex items-center">
                    <Apple className="w-6 h-6 mr-2" />
                    Daily Meal Plan
                  </CardTitle>
                  <CardDescription className="text-dark-medium">
                    Optimized nutrition for your {onboardingData.goal || 'fitness'} goals
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {finalMeals.map((meal, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-dark-steel/60 rounded-lg border border-dark-accent-blue/20 hover:bg-dark-steel/80 hover:border-dark-accent-orange/40 hover:shadow-lg hover:scale-[1.02] transition-all duration-300 cursor-pointer group">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-dark-warm rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                          {meal.icon ? <meal.icon className="w-5 h-5 text-dark-white" /> : <Apple className="w-5 h-5 text-dark-white" />}
                        </div>
                        <div>
                          <h4 className="font-semibold text-dark-light group-hover:text-white transition-colors duration-300">{meal.name}</h4>
                          <p className="text-sm text-dark-medium group-hover:text-dark-light transition-colors duration-300">{meal.time} • {meal.macro}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3">
                        <Badge className="bg-gradient-dark-warm text-dark-white border-0 group-hover:scale-105 transition-transform duration-300">
                          {meal.calories || meal.macro}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleMealLike(meal.name);
                          }}
                          className={`p-2 rounded-full transition-all duration-300 ${
                            likedMeals.has(meal.name)
                              ? 'text-red-500 hover:text-red-400 bg-red-500/10 hover:bg-red-500/20 scale-110'
                              : 'text-gray-400 hover:text-red-500 hover:bg-red-500/10 hover:scale-110'
                          }`}
                        >
                          <Heart 
                            className={`w-5 h-5 transition-all duration-300 ${
                              likedMeals.has(meal.name) ? 'fill-current animate-pulse' : ''
                            }`} 
                          />
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Nutrition Tips */}
              <Card className="card-dark border-0 glow-dark-green">
                <CardHeader>
                  <CardTitle className="text-dark-light text-2xl flex items-center">
                    <Heart className="w-6 h-6 mr-2" />
                    Nutrition Guidelines
                  </CardTitle>
                  <CardDescription className="text-dark-medium">
                    Key principles for optimal nutrition
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {finalNutritionTips.map((tip, index) => (
                      <li key={index} className="flex items-start space-x-3">
                        <Star className="w-5 h-5 text-dark-accent-green mt-0.5 flex-shrink-0" />
                        <span className="text-dark-medium">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Weekly Schedule Tab */}
          <TabsContent value="schedule" className="space-y-6">
            {/* Weekly Plan */}
            <Card className="card-dark border-0 glow-dark-warm">
              <CardHeader className="text-center">
                <CardTitle className="flex items-center justify-center gap-3 text-dark-light text-2xl">
                  <Calendar className="h-8 w-8 text-dark-accent-purple" />
                  📅 Your Weekly Schedule
                </CardTitle>
                <CardDescription className="text-dark-medium text-lg">
                  {scheduleDescription}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-7 gap-3 mb-6">
                  {finalSchedule.map((day, idx) => {
                    // Define colors for each day
                    const dayColors = {
                      0: { border: 'border-red-400/60', hover: 'hover:border-red-400', glow: 'from-red-400/20 to-red-500/20', text: 'text-red-400' }, // Monday
                      1: { border: 'border-orange-400/60', hover: 'hover:border-orange-400', glow: 'from-orange-400/20 to-orange-500/20', text: 'text-orange-400' }, // Tuesday
                      2: { border: 'border-yellow-400/60', hover: 'hover:border-yellow-400', glow: 'from-yellow-400/20 to-yellow-500/20', text: 'text-yellow-400' }, // Wednesday
                      3: { border: 'border-green-400/60', hover: 'hover:border-green-400', glow: 'from-green-400/20 to-green-500/20', text: 'text-green-400' }, // Thursday
                      4: { border: 'border-blue-400/60', hover: 'hover:border-blue-400', glow: 'from-blue-400/20 to-blue-500/20', text: 'text-blue-400' }, // Friday
                      5: { border: 'border-purple-400/60', hover: 'hover:border-purple-400', glow: 'from-purple-400/20 to-purple-500/20', text: 'text-purple-400' }, // Saturday
                      6: { border: 'border-pink-400/60', hover: 'hover:border-pink-400', glow: 'from-pink-400/20 to-pink-500/20', text: 'text-pink-400' } // Sunday
                    };
                    
                    const colors = dayColors[idx];
                    
                    return (
                      <div 
                        key={idx} 
                        className={`group relative flex flex-col items-center justify-center bg-dark-steel/80 rounded-xl p-4 shadow-md hover:bg-dark-steel hover:shadow-2xl hover:scale-110 transition-all duration-500 border-2 ${colors.border} ${colors.hover} cursor-pointer`}
                      >
                        {/* Like button positioned at top-right */}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleDayLike(day.day);
                          }}
                          className={`absolute top-2 right-2 p-1 rounded-full transition-all duration-300 z-10 ${
                            likedDays.has(day.day)
                              ? 'text-red-500 hover:text-red-400 bg-red-500/10 hover:bg-red-500/20 scale-110'
                              : 'text-gray-400 hover:text-red-500 hover:bg-red-500/10 hover:scale-110 opacity-0 group-hover:opacity-100'
                          }`}
                        >
                          <Heart 
                            className={`w-4 h-4 transition-all duration-300 ${
                              likedDays.has(day.day) ? 'fill-current animate-pulse' : ''
                            }`} 
                          />
                        </Button>
                        
                        {/* Main card content */}
                        <div className={`text-2xl mb-2 text-dark-light group-hover:${colors.text} transition-colors duration-300 group-hover:scale-110`}>
                          {day.icon ? <day.icon className="inline w-6 h-6 mr-1" /> : <Heart className="inline w-6 h-6 mr-1" />}
                          <span className="text-sm font-semibold">{day.day}</span>
                        </div>
                        <div className="font-bold text-lg text-dark-light mb-1 group-hover:text-white transition-colors duration-300">{day.activity}</div>
                        <div className={`text-base mb-1 font-semibold ${colors.text} bg-black/20 px-2 py-1 rounded group-hover:scale-105 transition-transform duration-300`}>{day.duration}</div>
                        <div className={`text-sm bg-opacity-20 px-2 py-1 rounded-full ${colors.text} bg-current group-hover:scale-105 transition-transform duration-300`}>{day.intensity}</div>
                        
                        {/* Enhanced hover glow effect */}
                        <div className={`absolute inset-0 rounded-xl bg-gradient-to-r ${colors.glow} opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none blur-sm`}></div>
                        <div className={`absolute inset-0 rounded-xl bg-gradient-to-r ${colors.glow} opacity-0 group-hover:opacity-50 transition-opacity duration-700 pointer-events-none`}></div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-6 text-center">
                  <span className="inline-flex items-center gap-2 text-dark-accent-purple text-lg font-semibold">
                    💡 Pro Tip: {scheduleProTip}
                  </span>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default WorkoutPlan; 