import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowRight, Dumbbell, Apple, Target, TrendingUp } from "lucide-react";

interface OnboardingData {
  firstName: string;
  feelBetter: string[];
  goals: string[];
  barriers: string[];
  activityLevel: string;
  sex: string;
  birth: string;
  country: string;
  heightFeet: string;
  heightInches: string;
  weight: string;
  goalWeight: string;
  dietFocus: string[];
}

export default function Recommendations() {
  const navigate = useNavigate();
  const location = useLocation();
  const [onboardingData, setOnboardingData] = useState<OnboardingData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get onboarding data from localStorage
    const data = localStorage.getItem('onboardingData');
    if (data) {
      setOnboardingData(JSON.parse(data));
    }
    setLoading(false);
  }, []);

  const getExerciseRecommendations = () => {
    if (!onboardingData) {
      // Fallback recommendations if no onboarding data
      return [
        {
          type: 'General Fitness',
          exercises: ['Walking', 'Push-ups', 'Squats', 'Planks'],
          description: 'Basic exercises to get started',
          duration: '20-30 minutes',
          frequency: '3 times per week'
        },
        {
          type: 'Cardio',
          exercises: ['Running', 'Cycling', 'Swimming', 'Jump Rope'],
          description: 'Cardiovascular exercises for heart health',
          duration: '30-45 minutes',
          frequency: '3-4 times per week'
        }
      ];
    }

    const recommendations = [];
    // Combine multiple goals
    if (onboardingData.goals) {
      if (onboardingData.goals.includes('Gain muscle')) {
        recommendations.push({
          type: 'Strength Training',
          exercises: ['Push-ups', 'Squats', 'Deadlifts', 'Pull-ups', 'Bench Press', 'Overhead Press'],
          description: 'Compound movements for maximum muscle growth',
          duration: '45-60 minutes',
          frequency: '4-5 times per week'
        });
      }
      if (onboardingData.goals.includes('Lose weight')) {
        recommendations.push({
          type: 'Cardio',
          exercises: ['Running', 'Cycling', 'Swimming', 'HIIT'],
          description: 'High-intensity cardio to burn calories',
          duration: '30-45 minutes',
          frequency: '3-4 times per week'
        });
      }
      if (onboardingData.goals.includes('Maintain weight')) {
        recommendations.push({
          type: 'Mixed Training',
          exercises: ['Circuit Training', 'Yoga', 'Pilates', 'Functional Training'],
          description: 'Balanced approach for overall fitness',
          duration: '40-50 minutes',
          frequency: '4-5 times per week'
        });
      }
    }
    // Adjust for barriers
    if (onboardingData.barriers && onboardingData.barriers.includes('Lack of time')) {
      recommendations.push({
        type: 'Quick Workouts',
        exercises: ['HIIT', 'Tabata', '10-min Circuits'],
        description: 'Short, effective routines for busy schedules',
        duration: '10-20 minutes',
        frequency: '4-5 times per week'
      });
    }
    // Adjust for preferences
    if (onboardingData.preferences && onboardingData.preferences.includes('home_workouts')) {
      recommendations.push({
        type: 'Home Workouts',
        exercises: ['Bodyweight Circuits', 'Yoga', 'Resistance Bands'],
        description: 'No equipment needed, perfect for home',
        duration: '20-30 minutes',
        frequency: '3-4 times per week'
      });
    }
    // If no specific recommendations, add general ones
    if (recommendations.length === 0) {
      recommendations.push(
        {
          type: 'General Fitness',
          exercises: ['Walking', 'Push-ups', 'Squats', 'Planks'],
          description: 'Basic exercises to get started',
          duration: '20-30 minutes',
          frequency: '3 times per week'
        },
        {
          type: 'Cardio',
          exercises: ['Running', 'Cycling', 'Swimming', 'Jump Rope'],
          description: 'Cardiovascular exercises for heart health',
          duration: '30-45 minutes',
          frequency: '3-4 times per week'
        }
      );
    }
    return recommendations;
  };

  const getDietRecommendations = () => {
    if (!onboardingData) {
      // Fallback diet recommendations
      return [
        {
          type: 'Balanced Nutrition',
          description: 'A balanced approach to healthy eating',
          dailyCalories: '2000-2500 calories',
          macros: '30% Protein, 40% Carbs, 30% Fat',
          meals: ['Balanced breakfast', 'Nutritious lunch', 'Light dinner'],
          tips: ['Eat more vegetables', 'Drink plenty of water', 'Include protein in every meal']
        }
      ];
    }
    const recommendations = [];
    // Combine multiple goals
    if (onboardingData.goals) {
      if (onboardingData.goals.includes('Gain muscle')) {
        recommendations.push({
          type: 'Muscle Building',
          description: 'High protein diet with adequate calories for muscle growth',
          dailyCalories: '2500-3000 calories',
          macros: '35% Protein, 40% Carbs, 25% Fat',
          meals: ['Protein-rich breakfast', 'Balanced lunch', 'Post-workout meal', 'Protein snack'],
          tips: ['Eat protein with every meal', 'Include complex carbs', 'Healthy fats for recovery', 'Eat in a slight calorie surplus']
        });
      }
      if (onboardingData.goals.includes('Lose weight')) {
        recommendations.push({
          type: 'Calorie Deficit',
          description: 'Create a moderate calorie deficit',
          dailyCalories: '1800-2200 calories',
          macros: '40% Protein, 30% Carbs, 30% Fat',
          meals: ['High protein breakfast', 'Lean protein lunch', 'Light dinner'],
          tips: ['Eat more vegetables', 'Drink plenty of water', 'Avoid processed foods']
        });
      }
    }
    // Diet focus
    if (onboardingData.dietFocus && onboardingData.dietFocus.includes('Eat vegetarian')) {
      recommendations.push({
        type: 'Vegetarian Muscle Building',
        description: 'Plant-based protein sources for muscle growth',
        dailyCalories: '2400-2900 calories',
        macros: '30% Protein, 45% Carbs, 25% Fat',
        meals: ['Legume-based breakfast', 'Quinoa protein bowls', 'Nut and seed snacks', 'Plant protein smoothies'],
        tips: ['Combine grains and legumes', 'Include B12 supplements', 'Iron-rich foods', 'Eat protein-rich plants']
      });
    }
    // Barriers
    if (onboardingData.barriers && onboardingData.barriers.includes('Difficult to make food choices')) {
      recommendations.push({
        type: 'Simple Meal Plans',
        description: 'Easy-to-follow meal plans for busy lifestyles',
        dailyCalories: '2000-2200 calories',
        macros: '30% Protein, 40% Carbs, 30% Fat',
        meals: ['Simple breakfast', 'Easy lunch', 'Quick dinner'],
        tips: ['Meal prep on weekends', 'Repeat favorite meals', 'Keep healthy snacks available']
      });
    }
    // If no specific recommendations, add general ones
    if (recommendations.length === 0) {
      recommendations.push({
        type: 'Balanced Nutrition',
        description: 'A balanced approach to healthy eating',
        dailyCalories: '2000-2500 calories',
        macros: '30% Protein, 40% Carbs, 30% Fat',
        meals: ['Balanced breakfast', 'Nutritious lunch', 'Light dinner'],
        tips: ['Eat more vegetables', 'Drink plenty of water', 'Include protein in every meal']
      });
    }
    return recommendations;
  };

  // Calculate progress based on user data
  const calculateProgress = () => {
    if (!onboardingData) return 0;
    
    const currentWeight = parseFloat(onboardingData.weight);
    const goalWeight = parseFloat(onboardingData.goalWeight);
    
    if (!currentWeight || !goalWeight) return 25; // Default progress if no weight data
    
    // Calculate progress based on goals
    if (onboardingData.goals?.includes('Lose weight')) {
      // For weight loss, assume starting weight is higher than goal
      const startingWeight = currentWeight + (goalWeight * 0.3); // Assume 30% more than goal
      const totalToLose = startingWeight - goalWeight;
      const lostSoFar = startingWeight - currentWeight;
      return Math.min(100, Math.max(0, (lostSoFar / totalToLose) * 100));
    } else if (onboardingData.goals?.includes('Gain muscle')) {
      // For muscle gain, assume starting weight is lower than goal
      const startingWeight = currentWeight - (goalWeight * 0.2); // Assume 20% less than goal
      const totalToGain = goalWeight - startingWeight;
      const gainedSoFar = currentWeight - startingWeight;
      return Math.min(100, Math.max(0, (gainedSoFar / totalToGain) * 100));
    } else {
      // For maintain weight or other goals, show moderate progress
      return 45;
    }
  };

  const getWeeklyPlan = () => {
    if (!onboardingData) {
      return [
        { day: 'Monday', activity: 'Strength Training', duration: '45 min' },
        { day: 'Tuesday', activity: 'Cardio', duration: '30 min' },
        { day: 'Wednesday', activity: 'Rest/Stretching', duration: '20 min' },
        { day: 'Thursday', activity: 'Strength Training', duration: '45 min' },
        { day: 'Friday', activity: 'Cardio', duration: '30 min' },
        { day: 'Saturday', activity: 'Active Recovery', duration: '40 min' },
        { day: 'Sunday', activity: 'Rest', duration: '0 min' },
      ];
    }

    const { goals = [], dietFocus = [], barriers = [], preferences = [], activityLevel = '', feelBetter = [] } = onboardingData;

    // Helper function to check if arrays have any common elements
    const hasAny = (userArray: string[], targetArray: string[]) => {
      return userArray.some(item => targetArray.includes(item));
    };

    // Helper function to get intensity based on activity level
    const getIntensity = (baseDuration: number) => {
      switch (activityLevel) {
        case 'Beginner': return Math.max(15, baseDuration - 10);
        case 'Intermediate': return baseDuration;
        case 'Advanced': return baseDuration + 15;
        case 'Very Active': return baseDuration + 20;
        default: return baseDuration;
      }
    };

    // --- COMPREHENSIVE WEEKLY SCHEDULES FOR ALL COMBINATIONS ---
    const weeklySchedules = [
      // 1. Gain muscle + Eat vegetarian + Home workouts
      {
        match: ({goals, dietFocus, preferences}) =>
          goals.includes('Gain muscle') && dietFocus.includes('Eat vegetarian') && preferences.includes('home_workouts'),
        schedule: [
          { day: 'Monday', activity: 'Bodyweight Strength', duration: '40 min' },
          { day: 'Tuesday', activity: 'Resistance Band Circuit', duration: '35 min' },
          { day: 'Wednesday', activity: 'Yoga', duration: '30 min' },
          { day: 'Thursday', activity: 'Bodyweight Strength', duration: '40 min' },
          { day: 'Friday', activity: 'Active Recovery', duration: '30 min' },
          { day: 'Saturday', activity: 'Full Body Circuit', duration: '45 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 2. Lose weight + Less sugar + Outdoor activities
      {
        match: ({goals, dietFocus, preferences}) =>
          goals.includes('Lose weight') && dietFocus.includes('Less sugar') && preferences.includes('outdoor_activities'),
        schedule: [
          { day: 'Monday', activity: 'HIIT Walk', duration: '30 min' },
          { day: 'Tuesday', activity: 'Outdoor Jog', duration: '40 min' },
          { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
          { day: 'Thursday', activity: 'HIIT Walk', duration: '30 min' },
          { day: 'Friday', activity: 'Outdoor Jog', duration: '40 min' },
          { day: 'Saturday', activity: 'Nature Walk', duration: '60 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 3. Gain muscle + Less dairy + Gym workouts
      {
        match: ({goals, dietFocus, preferences}) =>
          goals.includes('Gain muscle') && dietFocus.includes('Less dairy') && preferences.includes('gym_workouts'),
        schedule: [
          { day: 'Monday', activity: 'Heavy Lifting', duration: '60 min' },
          { day: 'Tuesday', activity: 'Compound Movements', duration: '45 min' },
          { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
          { day: 'Thursday', activity: 'Heavy Lifting', duration: '60 min' },
          { day: 'Friday', activity: 'Compound Movements', duration: '45 min' },
          { day: 'Saturday', activity: 'Active Recovery', duration: '30 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 4. Lose weight + Less fat + Home workouts
      {
        match: ({goals, dietFocus, preferences}) =>
          goals.includes('Lose weight') && dietFocus.includes('Less fat') && preferences.includes('home_workouts'),
        schedule: [
          { day: 'Monday', activity: 'HIIT Home Circuit', duration: '25 min' },
          { day: 'Tuesday', activity: 'Bodyweight Cardio', duration: '30 min' },
          { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
          { day: 'Thursday', activity: 'HIIT Home Circuit', duration: '25 min' },
          { day: 'Friday', activity: 'Bodyweight Cardio', duration: '30 min' },
          { day: 'Saturday', activity: 'Active Recovery', duration: '30 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 5. Maintain weight + Track macros + Group classes
      {
        match: ({goals, dietFocus, preferences}) =>
          goals.includes('Maintain weight') && dietFocus.includes('Track macros') && preferences.includes('group_classes'),
        schedule: [
          { day: 'Monday', activity: 'Group Strength', duration: '50 min' },
          { day: 'Tuesday', activity: 'Cardio Class', duration: '40 min' },
          { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
          { day: 'Thursday', activity: 'Group Strength', duration: '50 min' },
          { day: 'Friday', activity: 'Cardio Class', duration: '40 min' },
          { day: 'Saturday', activity: 'Active Recovery', duration: '30 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 6. Increase step count + Not very active + Outdoor activities
      {
        match: ({goals, activityLevel, preferences}) =>
          goals.includes('Increase step count') && activityLevel === 'Not Very Active' && preferences.includes('outdoor_activities'),
        schedule: [
          { day: 'Monday', activity: 'Beginner Walk', duration: '20 min' },
          { day: 'Tuesday', activity: 'Nature Walk', duration: '30 min' },
          { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
          { day: 'Thursday', activity: 'Beginner Walk', duration: '20 min' },
          { day: 'Friday', activity: 'Nature Walk', duration: '30 min' },
          { day: 'Saturday', activity: 'Active Recovery', duration: '20 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 7. Manage stress + Food cravings + Yoga preference
      {
        match: ({goals, barriers, preferences}) =>
          goals.includes('Manage stress') && barriers.includes('Food cravings') && preferences.includes('yoga'),
        schedule: [
          { day: 'Monday', activity: 'Yoga Flow', duration: '40 min' },
          { day: 'Tuesday', activity: 'Stretch & Meditate', duration: '30 min' },
          { day: 'Wednesday', activity: 'Yoga Flow', duration: '40 min' },
          { day: 'Thursday', activity: 'Stretch & Meditate', duration: '30 min' },
          { day: 'Friday', activity: 'Yoga Flow', duration: '40 min' },
          { day: 'Saturday', activity: 'Active Recovery', duration: '30 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 8. Modify my diet + Eat vegan + Lack of time
      {
        match: ({goals, dietFocus, barriers}) =>
          goals.includes('Modify my diet') && dietFocus.includes('Eat vegan') && barriers.includes('Lack of time'),
        schedule: [
          { day: 'Monday', activity: 'Quick HIIT', duration: '15 min' },
          { day: 'Tuesday', activity: 'Express Strength', duration: '20 min' },
          { day: 'Wednesday', activity: 'Quick HIIT', duration: '15 min' },
          { day: 'Thursday', activity: 'Express Strength', duration: '20 min' },
          { day: 'Friday', activity: 'Quick HIIT', duration: '15 min' },
          { day: 'Saturday', activity: 'Active Recovery', duration: '20 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 9. Feel better + Eat vegetarian + Beginner + Home workouts
      {
        match: ({feelBetter, dietFocus, activityLevel, preferences}) =>
          feelBetter.includes('Feel better') && dietFocus.includes('Eat vegetarian') && activityLevel === 'Beginner' && preferences.includes('home_workouts'),
        schedule: [
          { day: 'Monday', activity: 'Gentle Yoga', duration: '25 min' },
          { day: 'Tuesday', activity: 'Beginner Bodyweight', duration: '20 min' },
          { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
          { day: 'Thursday', activity: 'Gentle Yoga', duration: '25 min' },
          { day: 'Friday', activity: 'Beginner Bodyweight', duration: '20 min' },
          { day: 'Saturday', activity: 'Nature Walk', duration: '30 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 10. Gain muscle + Eat vegan + Advanced + Gym workouts
      {
        match: ({goals, dietFocus, activityLevel, preferences}) =>
          goals.includes('Gain muscle') && dietFocus.includes('Eat vegan') && activityLevel === 'Advanced' && preferences.includes('gym_workouts'),
        schedule: [
          { day: 'Monday', activity: 'Vegan Power Lifting', duration: '75 min' },
          { day: 'Tuesday', activity: 'Plant-Based Strength', duration: '60 min' },
          { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
          { day: 'Thursday', activity: 'Vegan Power Lifting', duration: '75 min' },
          { day: 'Friday', activity: 'Plant-Based Strength', duration: '60 min' },
          { day: 'Saturday', activity: 'Active Recovery', duration: '45 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 11. Lose weight + Less sugar + Intermediate + Outdoor activities
      {
        match: ({goals, dietFocus, activityLevel, preferences}) =>
          goals.includes('Lose weight') && dietFocus.includes('Less sugar') && activityLevel === 'Intermediate' && preferences.includes('outdoor_activities'),
        schedule: [
          { day: 'Monday', activity: 'Trail Running', duration: '45 min' },
          { day: 'Tuesday', activity: 'Outdoor HIIT', duration: '35 min' },
          { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
          { day: 'Thursday', activity: 'Trail Running', duration: '45 min' },
          { day: 'Friday', activity: 'Outdoor HIIT', duration: '35 min' },
          { day: 'Saturday', activity: 'Mountain Biking', duration: '60 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 12. Maintain weight + Track macros + Beginner + Group classes
      {
        match: ({goals, dietFocus, activityLevel, preferences}) =>
          goals.includes('Maintain weight') && dietFocus.includes('Track macros') && activityLevel === 'Beginner' && preferences.includes('group_classes'),
        schedule: [
          { day: 'Monday', activity: 'Beginner Group Fitness', duration: '40 min' },
          { day: 'Tuesday', activity: 'Intro to Yoga', duration: '35 min' },
          { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
          { day: 'Thursday', activity: 'Beginner Group Fitness', duration: '40 min' },
          { day: 'Friday', activity: 'Intro to Yoga', duration: '35 min' },
          { day: 'Saturday', activity: 'Group Walk', duration: '45 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 13. Increase step count + Very active + Outdoor activities
      {
        match: ({goals, activityLevel, preferences}) =>
          goals.includes('Increase step count') && activityLevel === 'Very Active' && preferences.includes('outdoor_activities'),
        schedule: [
          { day: 'Monday', activity: 'Power Walking', duration: '60 min' },
          { day: 'Tuesday', activity: 'Hiking', duration: '90 min' },
          { day: 'Wednesday', activity: 'Power Walking', duration: '60 min' },
          { day: 'Thursday', activity: 'Hiking', duration: '90 min' },
          { day: 'Friday', activity: 'Power Walking', duration: '60 min' },
          { day: 'Saturday', activity: 'Long Hike', duration: '120 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 14. Manage stress + Food cravings + Intermediate + Home workouts
      {
        match: ({goals, barriers, activityLevel, preferences}) =>
          goals.includes('Manage stress') && barriers.includes('Food cravings') && activityLevel === 'Intermediate' && preferences.includes('home_workouts'),
        schedule: [
          { day: 'Monday', activity: 'Stress-Relief Yoga', duration: '45 min' },
          { day: 'Tuesday', activity: 'Mindful Movement', duration: '35 min' },
          { day: 'Wednesday', activity: 'Meditation', duration: '20 min' },
          { day: 'Thursday', activity: 'Stress-Relief Yoga', duration: '45 min' },
          { day: 'Friday', activity: 'Mindful Movement', duration: '35 min' },
          { day: 'Saturday', activity: 'Nature Walk', duration: '40 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 15. Gain muscle + Less dairy + Beginner + Gym workouts
      {
        match: ({goals, dietFocus, activityLevel, preferences}) =>
          goals.includes('Gain muscle') && dietFocus.includes('Less dairy') && activityLevel === 'Beginner' && preferences.includes('gym_workouts'),
        schedule: [
          { day: 'Monday', activity: 'Beginner Strength', duration: '45 min' },
          { day: 'Tuesday', activity: 'Intro to Machines', duration: '40 min' },
          { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
          { day: 'Thursday', activity: 'Beginner Strength', duration: '45 min' },
          { day: 'Friday', activity: 'Intro to Machines', duration: '40 min' },
          { day: 'Saturday', activity: 'Active Recovery', duration: '30 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 16. Lose weight + Less fat + Advanced + Home workouts
      {
        match: ({goals, dietFocus, activityLevel, preferences}) =>
          goals.includes('Lose weight') && dietFocus.includes('Less fat') && activityLevel === 'Advanced' && preferences.includes('home_workouts'),
        schedule: [
          { day: 'Monday', activity: 'Advanced HIIT', duration: '40 min' },
          { day: 'Tuesday', activity: 'Complex Bodyweight', duration: '50 min' },
          { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
          { day: 'Thursday', activity: 'Advanced HIIT', duration: '40 min' },
          { day: 'Friday', activity: 'Complex Bodyweight', duration: '50 min' },
          { day: 'Saturday', activity: 'Active Recovery', duration: '30 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 17. Feel better + Eat vegetarian + Intermediate + Group classes
      {
        match: ({feelBetter, dietFocus, activityLevel, preferences}) =>
          feelBetter.includes('Feel better') && dietFocus.includes('Eat vegetarian') && activityLevel === 'Intermediate' && preferences.includes('group_classes'),
        schedule: [
          { day: 'Monday', activity: 'Group Yoga Flow', duration: '50 min' },
          { day: 'Tuesday', activity: 'Vegetarian Fitness Class', duration: '45 min' },
          { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
          { day: 'Thursday', activity: 'Group Yoga Flow', duration: '50 min' },
          { day: 'Friday', activity: 'Vegetarian Fitness Class', duration: '45 min' },
          { day: 'Saturday', activity: 'Group Meditation', duration: '30 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 18. Gain muscle + Track macros + Advanced + Gym workouts
      {
        match: ({goals, dietFocus, activityLevel, preferences}) =>
          goals.includes('Gain muscle') && dietFocus.includes('Track macros') && activityLevel === 'Advanced' && preferences.includes('gym_workouts'),
        schedule: [
          { day: 'Monday', activity: 'Advanced Power Lifting', duration: '80 min' },
          { day: 'Tuesday', activity: 'Precision Strength', duration: '70 min' },
          { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
          { day: 'Thursday', activity: 'Advanced Power Lifting', duration: '80 min' },
          { day: 'Friday', activity: 'Precision Strength', duration: '70 min' },
          { day: 'Saturday', activity: 'Active Recovery', duration: '45 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 19. Lose weight + Eat vegan + Beginner + Outdoor activities
      {
        match: ({goals, dietFocus, activityLevel, preferences}) =>
          goals.includes('Lose weight') && dietFocus.includes('Eat vegan') && activityLevel === 'Beginner' && preferences.includes('outdoor_activities'),
        schedule: [
          { day: 'Monday', activity: 'Gentle Walking', duration: '30 min' },
          { day: 'Tuesday', activity: 'Beginner Hiking', duration: '45 min' },
          { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
          { day: 'Thursday', activity: 'Gentle Walking', duration: '30 min' },
          { day: 'Friday', activity: 'Beginner Hiking', duration: '45 min' },
          { day: 'Saturday', activity: 'Nature Walk', duration: '40 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 20. Maintain weight + Less sugar + Intermediate + Home workouts
      {
        match: ({goals, dietFocus, activityLevel, preferences}) =>
          goals.includes('Maintain weight') && dietFocus.includes('Less sugar') && activityLevel === 'Intermediate' && preferences.includes('home_workouts'),
        schedule: [
          { day: 'Monday', activity: 'Home Strength Circuit', duration: '45 min' },
          { day: 'Tuesday', activity: 'Sugar-Free Cardio', duration: '40 min' },
          { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
          { day: 'Thursday', activity: 'Home Strength Circuit', duration: '45 min' },
          { day: 'Friday', activity: 'Sugar-Free Cardio', duration: '40 min' },
          { day: 'Saturday', activity: 'Active Recovery', duration: '30 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 21. Increase step count + Eat vegetarian + Advanced + Group classes
      {
        match: ({goals, dietFocus, activityLevel, preferences}) =>
          goals.includes('Increase step count') && dietFocus.includes('Eat vegetarian') && activityLevel === 'Advanced' && preferences.includes('group_classes'),
        schedule: [
          { day: 'Monday', activity: 'Advanced Group Walking', duration: '75 min' },
          { day: 'Tuesday', activity: 'Group Fitness Challenge', duration: '60 min' },
          { day: 'Wednesday', activity: 'Advanced Group Walking', duration: '75 min' },
          { day: 'Thursday', activity: 'Group Fitness Challenge', duration: '60 min' },
          { day: 'Friday', activity: 'Advanced Group Walking', duration: '75 min' },
          { day: 'Saturday', activity: 'Group Hiking', duration: '90 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 22. Manage stress + Less dairy + Beginner + Outdoor activities
      {
        match: ({goals, dietFocus, activityLevel, preferences}) =>
          goals.includes('Manage stress') && dietFocus.includes('Less dairy') && activityLevel === 'Beginner' && preferences.includes('outdoor_activities'),
        schedule: [
          { day: 'Monday', activity: 'Gentle Nature Walk', duration: '25 min' },
          { day: 'Tuesday', activity: 'Beginner Outdoor Yoga', duration: '30 min' },
          { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
          { day: 'Thursday', activity: 'Gentle Nature Walk', duration: '25 min' },
          { day: 'Friday', activity: 'Beginner Outdoor Yoga', duration: '30 min' },
          { day: 'Saturday', activity: 'Meditation Walk', duration: '35 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 23. Gain muscle + Less fat + Intermediate + Gym workouts
      {
        match: ({goals, dietFocus, activityLevel, preferences}) =>
          goals.includes('Gain muscle') && dietFocus.includes('Less fat') && activityLevel === 'Intermediate' && preferences.includes('gym_workouts'),
        schedule: [
          { day: 'Monday', activity: 'Lean Muscle Building', duration: '55 min' },
          { day: 'Tuesday', activity: 'Fat-Burning Strength', duration: '50 min' },
          { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
          { day: 'Thursday', activity: 'Lean Muscle Building', duration: '55 min' },
          { day: 'Friday', activity: 'Fat-Burning Strength', duration: '50 min' },
          { day: 'Saturday', activity: 'Active Recovery', duration: '35 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 24. Lose weight + Track macros + Advanced + Home workouts
      {
        match: ({goals, dietFocus, activityLevel, preferences}) =>
          goals.includes('Lose weight') && dietFocus.includes('Track macros') && activityLevel === 'Advanced' && preferences.includes('home_workouts'),
        schedule: [
          { day: 'Monday', activity: 'Advanced Home HIIT', duration: '45 min' },
          { day: 'Tuesday', activity: 'Precision Bodyweight', duration: '55 min' },
          { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
          { day: 'Thursday', activity: 'Advanced Home HIIT', duration: '45 min' },
          { day: 'Friday', activity: 'Precision Bodyweight', duration: '55 min' },
          { day: 'Saturday', activity: 'Active Recovery', duration: '30 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      },
      // 25. Feel better + Less sugar + Intermediate + Group classes
      {
        match: ({feelBetter, dietFocus, activityLevel, preferences}) =>
          feelBetter.includes('Feel better') && dietFocus.includes('Less sugar') && activityLevel === 'Intermediate' && preferences.includes('group_classes'),
        schedule: [
          { day: 'Monday', activity: 'Wellness Group Class', duration: '50 min' },
          { day: 'Tuesday', activity: 'Sugar-Free Fitness', duration: '45 min' },
          { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
          { day: 'Thursday', activity: 'Wellness Group Class', duration: '50 min' },
          { day: 'Friday', activity: 'Sugar-Free Fitness', duration: '45 min' },
          { day: 'Saturday', activity: 'Group Meditation', duration: '30 min' },
          { day: 'Sunday', activity: 'Rest', duration: '0 min' }
        ]
      }
    ];

    // Find matching schedule
    for (const scheduleCombo of weeklySchedules) {
      if (scheduleCombo.match({goals, dietFocus, barriers, preferences, activityLevel, feelBetter})) {
        return scheduleCombo.schedule;
      }
    }

    // Fallback for unmatched combinations - Dynamic generation based on user preferences
    if (goals.includes('Gain muscle')) {
      const duration = getIntensity(45);
      return [
        { day: 'Monday', activity: 'Strength Training', duration: `${duration} min` },
        { day: 'Tuesday', activity: 'Compound Movements', duration: `${duration - 5} min` },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
        { day: 'Thursday', activity: 'Strength Training', duration: `${duration} min` },
        { day: 'Friday', activity: 'Compound Movements', duration: `${duration - 5} min` },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min' },
        { day: 'Sunday', activity: 'Rest', duration: '0 min' }
      ];
    }

    if (goals.includes('Lose weight')) {
      const duration = getIntensity(35);
      const activity = preferences.includes('outdoor_activities') ? 'Outdoor Cardio' : 
                      preferences.includes('home_workouts') ? 'Home HIIT' : 
                      preferences.includes('gym_workouts') ? 'Gym Cardio' : 'Cardio';
      return [
        { day: 'Monday', activity: activity, duration: `${duration} min` },
        { day: 'Tuesday', activity: 'Strength Training', duration: `${duration - 5} min` },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
        { day: 'Thursday', activity: activity, duration: `${duration} min` },
        { day: 'Friday', activity: 'Strength Training', duration: `${duration - 5} min` },
        { day: 'Saturday', activity: 'Active Recovery', duration: '30 min' },
        { day: 'Sunday', activity: 'Rest', duration: '0 min' }
      ];
    }

    if (goals.includes('Maintain weight')) {
      const duration = getIntensity(40);
      const activities = preferences.includes('yoga') ? ['Yoga Flow', 'Strength Training', 'Cardio', 'Yoga Flow', 'Strength Training', 'Active Recovery'] :
                        preferences.includes('outdoor_activities') ? ['Outdoor Walk', 'Strength Training', 'Hiking', 'Outdoor Walk', 'Strength Training', 'Nature Walk'] :
                        ['Cardio', 'Strength Training', 'Flexibility', 'Cardio', 'Strength Training', 'Active Recovery'];
      return [
        { day: 'Monday', activity: activities[0], duration: `${duration} min` },
        { day: 'Tuesday', activity: activities[1], duration: `${duration - 5} min` },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
        { day: 'Thursday', activity: activities[3], duration: `${duration} min` },
        { day: 'Friday', activity: activities[4], duration: `${duration - 5} min` },
        { day: 'Saturday', activity: activities[5], duration: '35 min' },
        { day: 'Sunday', activity: 'Rest', duration: '0 min' }
      ];
    }

    if (goals.includes('Increase step count')) {
      const duration = getIntensity(45);
      const walkType = activityLevel === 'Beginner' ? 'Gentle Walking' :
                      activityLevel === 'Intermediate' ? 'Power Walking' :
                      activityLevel === 'Advanced' ? 'Brisk Walking' : 'Power Walking';
      return [
        { day: 'Monday', activity: walkType, duration: `${duration} min` },
        { day: 'Tuesday', activity: 'Nature Walk', duration: `${duration + 10} min` },
        { day: 'Wednesday', activity: walkType, duration: `${duration} min` },
        { day: 'Thursday', activity: 'Nature Walk', duration: `${duration + 10} min` },
        { day: 'Friday', activity: walkType, duration: `${duration} min` },
        { day: 'Saturday', activity: 'Long Walk', duration: `${duration + 20} min` },
        { day: 'Sunday', activity: 'Rest', duration: '0 min' }
      ];
    }

    if (goals.includes('Manage stress')) {
      const duration = getIntensity(35);
      const stressActivities = preferences.includes('yoga') ? ['Yoga Flow', 'Meditation', 'Gentle Yoga', 'Yoga Flow', 'Meditation', 'Nature Walk'] :
                              preferences.includes('outdoor_activities') ? ['Nature Walk', 'Outdoor Meditation', 'Gentle Hiking', 'Nature Walk', 'Outdoor Meditation', 'Mindful Walk'] :
                              ['Gentle Yoga', 'Meditation', 'Stretching', 'Gentle Yoga', 'Meditation', 'Active Recovery'];
      return [
        { day: 'Monday', activity: stressActivities[0], duration: `${duration} min` },
        { day: 'Tuesday', activity: stressActivities[1], duration: `${duration - 10} min` },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
        { day: 'Thursday', activity: stressActivities[3], duration: `${duration} min` },
        { day: 'Friday', activity: stressActivities[4], duration: `${duration - 10} min` },
        { day: 'Saturday', activity: stressActivities[5], duration: '30 min' },
        { day: 'Sunday', activity: 'Rest', duration: '0 min' }
      ];
    }

    if (feelBetter.includes('Feel better')) {
      const duration = getIntensity(30);
      const wellnessActivities = preferences.includes('yoga') ? ['Gentle Yoga', 'Mindful Movement', 'Restorative Yoga', 'Gentle Yoga', 'Mindful Movement', 'Nature Walk'] :
                                preferences.includes('outdoor_activities') ? ['Gentle Walk', 'Outdoor Yoga', 'Nature Connection', 'Gentle Walk', 'Outdoor Yoga', 'Mindful Walk'] :
                                ['Light Cardio', 'Gentle Stretching', 'Mindful Movement', 'Light Cardio', 'Gentle Stretching', 'Active Recovery'];
      return [
        { day: 'Monday', activity: wellnessActivities[0], duration: `${duration} min` },
        { day: 'Tuesday', activity: wellnessActivities[1], duration: `${duration - 5} min` },
        { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
        { day: 'Thursday', activity: wellnessActivities[3], duration: `${duration} min` },
        { day: 'Friday', activity: wellnessActivities[4], duration: `${duration - 5} min` },
        { day: 'Saturday', activity: wellnessActivities[5], duration: '30 min' },
        { day: 'Sunday', activity: 'Rest', duration: '0 min' }
      ];
    }

    // Ultimate fallback - completely dynamic based on all user inputs
    const baseDuration = getIntensity(40);
    const userPreferences = {
      hasYoga: preferences.includes('yoga'),
      hasOutdoor: preferences.includes('outdoor_activities'),
      hasHome: preferences.includes('home_workouts'),
      hasGym: preferences.includes('gym_workouts'),
      hasGroup: preferences.includes('group_classes'),
      isVegetarian: dietFocus.includes('Eat vegetarian'),
      isVegan: dietFocus.includes('Eat vegan'),
      hasTimeConstraint: barriers.includes('Lack of time'),
      hasStress: barriers.includes('Stress'),
      hasCravings: barriers.includes('Food cravings')
    };

    // Generate activities based on preferences
    const getActivityForDay = (dayIndex: number) => {
      const activities = [];
      
      if (userPreferences.hasYoga) activities.push('Yoga Flow', 'Gentle Yoga', 'Power Yoga');
      if (userPreferences.hasOutdoor) activities.push('Outdoor Walk', 'Nature Walk', 'Hiking', 'Trail Running');
      if (userPreferences.hasHome) activities.push('Home HIIT', 'Bodyweight Circuit', 'Home Strength');
      if (userPreferences.hasGym) activities.push('Gym Cardio', 'Strength Training', 'Machine Workout');
      if (userPreferences.hasGroup) activities.push('Group Fitness', 'Group Yoga', 'Group Cardio');
      
      // Add general activities if no specific preferences
      if (activities.length === 0) {
        activities.push('Cardio', 'Strength Training', 'Flexibility', 'Active Recovery');
      }

      // Add stress management if needed
      if (userPreferences.hasStress || userPreferences.hasCravings) {
        activities.push('Meditation', 'Mindful Movement', 'Stress-Relief Yoga');
      }

      // Add time-efficient options if time is a constraint
      if (userPreferences.hasTimeConstraint) {
        activities.push('Quick HIIT', 'Express Workout', 'Mini Circuit');
      }

      return activities[dayIndex % activities.length] || 'Cardio';
    };

    const getDurationForDay = (dayIndex: number) => {
      if (dayIndex === 2 || dayIndex === 6) return 0; // Rest days
      if (userPreferences.hasTimeConstraint) return Math.max(15, baseDuration - 15);
      if (activityLevel === 'Beginner') return Math.max(20, baseDuration - 10);
      if (activityLevel === 'Advanced') return baseDuration + 10;
      return baseDuration;
    };

    return [
      { day: 'Monday', activity: getActivityForDay(0), duration: `${getDurationForDay(0)} min` },
      { day: 'Tuesday', activity: getActivityForDay(1), duration: `${getDurationForDay(1)} min` },
      { day: 'Wednesday', activity: 'Rest', duration: '0 min' },
      { day: 'Thursday', activity: getActivityForDay(3), duration: `${getDurationForDay(3)} min` },
      { day: 'Friday', activity: getActivityForDay(4), duration: `${getDurationForDay(4)} min` },
      { day: 'Saturday', activity: getActivityForDay(5), duration: `${getDurationForDay(5)} min` },
      { day: 'Sunday', activity: 'Rest', duration: '0 min' }
    ];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-dark-animated flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-dark-accent-blue mx-auto mb-4"></div>
          <p className="text-dark-medium">Creating your personalized plan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-dark-animated">
      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-dark-accent-blue/20 to-dark-accent-purple/20 rounded-3xl blur-3xl"></div>
          <div className="relative bg-dark-charcoal/80 backdrop-blur-sm rounded-3xl p-8 border border-dark-steel/20 shadow-2xl">
            <div className="text-6xl mb-4">🎉</div>
            <h1 className="text-4xl md:text-5xl font-bold text-gradient-dark-warm mb-4">
              Welcome back, {onboardingData?.firstName || 'Fitness Enthusiast'}!
            </h1>
            <p className="text-xl text-dark-medium max-w-2xl mx-auto">
              Here's your customized workout and nutrition plan based on your goals and preferences.
            </p>
            <div className="mt-6 flex justify-center">
              <div className="flex items-center gap-2 bg-gradient-to-r from-dark-accent-blue/20 to-dark-accent-purple/20 px-4 py-2 rounded-full">
                <span className="text-dark-accent-blue">🏆</span>
                <span className="text-dark-light font-medium">Personalized Plan Ready</span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Overview */}
        <Card className="card-dark border-0 glow-dark mb-8">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-3 text-dark-light text-2xl">
              <Target className="h-8 w-8 text-dark-accent-blue" />
              Your Fitness Journey
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap justify-center gap-3 mb-6">
              {onboardingData?.goals && onboardingData.goals.length > 0 ? (
                onboardingData.goals.map((goal, index) => (
                  <Badge key={index} variant="secondary" className="bg-gradient-to-r from-dark-accent-blue/20 to-dark-accent-purple/20 text-dark-light border-dark-accent-blue/30 px-4 py-2 text-base font-semibold shadow-md">
                    💪 {goal}
                  </Badge>
                ))
              ) : (
                <Badge variant="secondary" className="bg-dark-steel text-dark-light">
                  🎯 General Fitness
                </Badge>
              )}
            </div>
            <div className="space-y-4">
              <div className="flex justify-between text-lg font-semibold">
                <span className="text-dark-light bg-dark-steel px-4 py-2 rounded-lg shadow-sm">
                  Current: {onboardingData?.weight ? `${onboardingData.weight} kg` : 'Not set'}
                </span>
                <span className="text-dark-accent-green bg-dark-accent-green/20 px-4 py-2 rounded-lg shadow-sm">
                  Goal: {onboardingData?.goalWeight ? `${onboardingData.goalWeight} kg` : 'Not set'}
                </span>
              </div>
              <div className="relative">
                <Progress value={calculateProgress()} className="h-4 bg-dark-steel rounded-full overflow-hidden" />
                <div className="absolute inset-0 bg-gradient-to-r from-dark-accent-blue to-dark-accent-purple rounded-full" style={{ width: `${calculateProgress()}%` }}></div>
              </div>
              <div className="flex justify-between text-sm text-dark-medium font-medium">
                <span>🚀 Starting Point</span>
                <span className="text-dark-accent-blue">📈 {Math.round(calculateProgress())}% Progress</span>
                <span>🎯 Your Goal</span>
              </div>
              {!onboardingData?.weight || !onboardingData?.goalWeight ? (
                <div className="text-center p-3 bg-dark-steel/50 rounded-lg">
                  <p className="text-dark-medium text-sm">
                    💡 <strong>Tip:</strong> Complete your profile to see accurate progress tracking!
                  </p>
                </div>
              ) : null}
            </div>
          </CardContent>
        </Card>

        {/* Exercise Recommendations */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <Card className="card-dark border-0 glow-dark-cool">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-3 text-dark-light text-2xl">
                <Dumbbell className="h-8 w-8 text-dark-accent-blue" />
                💪 Your Workout Plan
              </CardTitle>
              <CardDescription className="text-dark-medium text-lg">
                Tailored exercises for your {onboardingData?.activityLevel?.toLowerCase() || 'fitness'} level
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {getExerciseRecommendations().map((rec, index) => (
                <div key={index} className="border border-dark-accent-blue/30 rounded-xl p-6 bg-dark-steel/70 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <h4 className="font-bold text-dark-light text-lg">{rec.type}</h4>
                    {rec.type === 'Strength Training' && <span className="text-2xl">💪</span>}
                    {rec.type === 'Cardio' && <span className="text-2xl">❤️</span>}
                    {rec.type === 'Mixed Training' && <span className="text-2xl">⚡</span>}
                    {rec.type === 'Beginner Friendly' && <span className="text-2xl">🌱</span>}
                    {rec.type === 'Progressive Overload' && <span className="text-2xl">📈</span>}
                  </div>
                  <p className="text-dark-medium mb-4 italic text-base">"{rec.description}"</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {rec.exercises.map((exercise, idx) => (
                      <Badge key={idx} variant="outline" className="text-sm border-dark-accent-blue/30 text-dark-light bg-dark-accent-blue/10 px-3 py-1 font-medium">
                        {exercise}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-sm text-dark-accent-blue bg-gradient-to-r from-dark-accent-blue/20 to-dark-accent-purple/20 px-4 py-3 rounded-lg font-semibold">
                    <span>⏱️ {rec.duration}</span>
                    <span>📅 {rec.frequency}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Diet Recommendations */}
          <Card className="card-dark border-0 glow-dark-warm">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-3 text-dark-light text-2xl">
                <Apple className="h-8 w-8 text-dark-accent-orange" />
                🥗 Your Nutrition Guide
              </CardTitle>
              <CardDescription className="text-dark-medium text-lg">
                {onboardingData?.dietFocus?.includes('Eat vegetarian') ? 'Vegetarian-friendly meal plans' : 'Personalized nutrition recommendations'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {getDietRecommendations().map((rec, index) => (
                <div key={index} className="border border-dark-accent-orange/30 rounded-xl p-6 bg-dark-steel/70 backdrop-blur-sm shadow-lg hover:shadow-xl transition-all duration-300">
                  <div className="flex items-center gap-3 mb-3">
                    <h4 className="font-bold text-dark-light text-lg">{rec.type}</h4>
                    {rec.type === 'Calorie Deficit' && <span className="text-2xl">🔥</span>}
                    {rec.type === 'Muscle Building' && <span className="text-2xl">💪</span>}
                    {rec.type === 'Vegetarian Muscle Building' && <span className="text-2xl">🌱</span>}
                    {rec.type === 'Balanced Nutrition' && <span className="text-2xl">⚖️</span>}
                  </div>
                  <p className="text-dark-medium mb-4 italic text-base">"{rec.description}"</p>
                  <div className="space-y-3 mb-4">
                    <div className="text-base font-bold text-dark-accent-orange bg-gradient-to-r from-dark-accent-orange/20 to-dark-accent-pink/20 px-4 py-3 rounded-lg">
                      🍽️ {rec.dailyCalories}
                    </div>
                    <div className="text-base text-dark-medium bg-dark-steel px-4 py-3 rounded-lg font-medium">
                      📊 {rec.macros}
                    </div>
                  </div>
                  <div className="text-sm text-dark-medium">
                    <div className="font-bold mb-3 text-dark-accent-orange text-base">💡 Pro Tips:</div>
                    <ul className="space-y-2">
                      {rec.tips.map((tip, idx) => (
                        <li key={idx} className="flex items-start gap-3 bg-dark-accent-orange/10 px-3 py-2 rounded-lg">
                          <span className="text-dark-accent-orange text-lg mt-0.5">•</span>
                          <span className="font-medium">{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Weekly Plan */}
        <Card className="card-dark border-0 glow-dark-warm mb-12">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-3 text-dark-light text-2xl">
              <TrendingUp className="h-8 w-8 text-dark-accent-purple" />
              📅 Your Weekly Schedule
            </CardTitle>
            <CardDescription className="text-dark-medium text-lg">
              A balanced weekly schedule to help you stay on track and build healthy habits
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-3 mb-6">
              {getWeeklyPlan().map((day, index) => {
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
                
                const colors = dayColors[index];
                
                return (
                  <div 
                    key={index} 
                    className={`group relative text-center p-4 border-2 ${colors.border} rounded-xl bg-dark-steel/70 backdrop-blur-sm hover:bg-dark-steel/90 transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg ${colors.hover}`}
                  >
                    {/* Main card content */}
                    <div className={`font-bold text-sm text-dark-light mb-2 group-hover:${colors.text} transition-colors duration-300`}>{day.day}</div>
                    <div className="text-xs text-dark-medium mb-2 font-semibold group-hover:text-dark-light transition-colors duration-300">{day.activity}</div>
                    <div className={`text-xs px-3 py-2 rounded-full font-medium ${colors.text} bg-black/20 group-hover:bg-black/30 transition-all duration-300`}>
                      {day.duration}
                    </div>
                    
                    {/* Hover glow effect */}
                    <div className={`absolute inset-0 rounded-xl bg-gradient-to-r ${colors.glow} opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none`}></div>
                  </div>
                );
              })}
            </div>
            <div className="p-4 bg-gradient-to-r from-dark-accent-purple/20 to-dark-accent-pink/20 rounded-xl border border-dark-accent-purple/30">
              <p className="text-center text-dark-light font-semibold text-lg">
                💡 <strong>Pro Tip:</strong> Start with 3-4 days per week and gradually increase as you build consistency!
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-6 justify-center mb-12">
          <Button 
            onClick={() => navigate('/workout-plan')}
            className="bg-gradient-dark text-dark-white px-10 py-6 text-xl font-bold shadow-2xl hover:shadow-3xl transition-all duration-500 transform hover:scale-105 rounded-2xl"
          >
            🚀 Start My Workout Plan
            <ArrowRight className="ml-3 h-6 w-6" />
          </Button>
          <Button 
            variant="outline"
            onClick={() => navigate('/dashboard')}
            className="px-10 py-6 text-xl font-bold border-3 border-dark-steel text-dark-light hover:bg-dark-steel transition-all duration-500 transform hover:scale-105 rounded-2xl shadow-lg"
          >
            📊 Go to Dashboard
          </Button>
        </div>

        {/* Tips Section */}
        <Card className="card-dark border-0 glow-dark-green">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-dark-light flex items-center justify-center gap-3">
              💡 Getting Started Guide
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-8 text-base">
              <div className="space-y-4">
                <h4 className="font-bold text-dark-accent-green text-xl flex items-center gap-3">
                  🏃‍♂️ Exercise Tips:
                </h4>
                <ul className="space-y-3 text-dark-medium">
                  <li className="flex items-start gap-3 bg-dark-steel/60 p-4 rounded-xl shadow-sm">
                    <span className="text-dark-accent-green text-2xl mt-1">🎯</span>
                    <div>
                      <span className="font-bold text-dark-light">Start Slow:</span>
                      <span className="block text-sm mt-1">Begin with 3 workouts per week and gradually increase intensity</span>
                    </div>
                  </li>
                  <li className="flex items-start gap-3 bg-dark-steel/60 p-4 rounded-xl shadow-sm">
                    <span className="text-dark-accent-green text-2xl mt-1">✅</span>
                    <div>
                      <span className="font-bold text-dark-light">Focus on Form:</span>
                      <span className="block text-sm mt-1">Proper technique is more important than heavy weights</span>
                    </div>
                  </li>
                  <li className="flex items-start gap-3 bg-dark-steel/60 p-4 rounded-xl shadow-sm">
                    <span className="text-dark-accent-green text-2xl mt-1">🔥</span>
                    <div>
                      <span className="font-bold text-dark-light">Warm Up:</span>
                      <span className="block text-sm mt-1">Always include 10-15 minutes of warm-up and cool-down</span>
                    </div>
                  </li>
                  <li className="flex items-start gap-3 bg-dark-steel/60 p-4 rounded-xl shadow-sm">
                    <span className="text-dark-accent-green text-2xl mt-1">👂</span>
                    <div>
                      <span className="font-bold text-dark-light">Listen to Your Body:</span>
                      <span className="block text-sm mt-1">Rest when needed and don't push through pain</span>
                    </div>
                  </li>
                </ul>
              </div>
              <div className="space-y-4">
                <h4 className="font-bold text-dark-accent-green text-xl flex items-center gap-3">
                  🥗 Nutrition Tips:
                </h4>
                <ul className="space-y-3 text-dark-medium">
                  <li className="flex items-start gap-3 bg-dark-steel/60 p-4 rounded-xl shadow-sm">
                    <span className="text-dark-accent-green text-2xl mt-1">🍳</span>
                    <div>
                      <span className="font-bold text-dark-light">Protein First:</span>
                      <span className="block text-sm mt-1">Include 20-30g of protein with every meal</span>
                    </div>
                  </li>
                  <li className="flex items-start gap-3 bg-dark-steel/60 p-4 rounded-xl shadow-sm">
                    <span className="text-dark-accent-green text-2xl mt-1">💧</span>
                    <div>
                      <span className="font-bold text-dark-light">Stay Hydrated:</span>
                      <span className="block text-sm mt-1">Drink 8-10 glasses of water throughout the day</span>
                    </div>
                  </li>
                  <li className="flex items-start gap-3 bg-dark-steel/60 p-4 rounded-xl shadow-sm">
                    <span className="text-dark-accent-green text-2xl mt-1">📝</span>
                    <div>
                      <span className="font-bold text-dark-light">Plan Ahead:</span>
                      <span className="block text-sm mt-1">Prepare meals in advance to stay on track</span>
                    </div>
                  </li>
                  <li className="flex items-start gap-3 bg-dark-steel/60 p-4 rounded-xl shadow-sm">
                    <span className="text-dark-accent-green text-2xl mt-1">🌅</span>
                    <div>
                      <span className="font-bold text-dark-light">Breakfast Matters:</span>
                      <span className="block text-sm mt-1">Never skip breakfast - it kickstarts your metabolism</span>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
            <div className="mt-8 p-6 bg-gradient-to-r from-dark-accent-green/20 to-dark-accent-cyan/20 rounded-2xl border border-dark-accent-green/30 shadow-lg">
              <p className="text-center text-dark-light font-bold text-xl">
                🌟 <strong>Remember:</strong> Consistency is key! Small steps every day lead to big changes over time.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
} 