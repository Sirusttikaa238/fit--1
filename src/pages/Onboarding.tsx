import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowRight, ArrowLeft, Target, Heart, Zap, Users, Calendar, TrendingUp, CheckCircle, Star } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '../contexts/AuthContext';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

interface OnboardingData {
  firstName: string;
  feelBetter: string[];
  goals: string[];
  barriers: string[];
  activityLevel: string;
  sex: string;
  birth: string;
  country: string;
  // legacy fields (kept for compatibility)
  heightFeet: string;
  heightInches: string;
  weight: string;
  goalWeight: string;
  dietFocus: string[];
  preferences: string[];
  healthLevel: string;

  // new BMI-related fields
  heightUnit: 'cm' | 'ft_in';
  weightUnit: 'kg' | 'lbs';
  heightCm: string;   // stored in centimeters
  weightKg: string;   // stored in kilograms
  bmi?: number | null;
}

const FEEL_BETTER_OPTIONS = [
  "Walk",
  "Run",
  "Do a strength workout",
  "Go on a bike ride",
  "Do yoga or other fitness class",
  "Stretch",
  "Watch, read, or listen to something motivational",
  "Meditate/Practice mindfulness",
];

const GOALS_OPTIONS = [
  "Lose weight",
  "Maintain weight",
  "Gain weight",
  "Gain muscle",
  "Modify my diet",
  "Manage stress",
  "Increase step count",
];

const BARRIERS_OPTIONS = [
  "Lack of time",
  "The regimen was too hard to follow",
  "Did not enjoy the food",
  "Difficult to make food choices",
  "Social eating and events",
  "Food cravings",
  "Lack of progress",
];

const ACTIVITY_LEVELS = [
  {
    label: "Not Very Active",
    desc: "Spend most of the day sitting (e.g., bankteller, desk job)",
  },
  {
    label: "Lightly Active",
    desc: "Spend a good part of the day on your feet (e.g., teacher, salesperson)",
  },
  {
    label: "Active",
    desc: "Spend a good part of the day doing some physical activity (e.g., food server, postal carrier)",
  },
  {
    label: "Very Active",
    desc: "Spend a good part of the day doing heavy physical activity (e.g., bike messenger, carpenter)",
  },
];

const SEX_OPTIONS = ["Male", "Female"];

const DIET_FOCUS_OPTIONS = [
  "Track macros",
  "Eat vegan",
  "Eat vegetarian",
  "Eat pescatarian",
  "Less sugar",
  "Less protein",
  "Less dairy",
  "Fewer carbs",
  "Less fat",
];

const COUNTRY_OPTIONS = ["India", "United States", "United Kingdom", "Canada", "Australia", "Other"];

const HEALTH_LEVEL_OPTIONS = ["Excellent", "Good", "Average", "Poor"];

const steps = [
  {
    key: "firstName",
    question: "What's your first name?",
    type: "input",
    placeholder: "First Name",
  },
  {
    key: "feelBetter",
    question: 'Complete this statement: "I feel better after I _______."',
    type: "multi-select",
    options: FEEL_BETTER_OPTIONS,
    helper: "Select all that apply.",
  },
  {
    key: "goals",
    question: "Now for your goals.",
    type: "multi-select",
    options: GOALS_OPTIONS,
    helper: "Select up to 3 that are important to you, including one weight goal.",
    max: 3,
  },
  {
    key: "barriers",
    question: "In the past, what have been your barriers to losing weight?",
    type: "multi-select",
    options: BARRIERS_OPTIONS,
    helper: "Select all that apply.",
  },
  {
    key: "activityLevel",
    question: "What is your baseline activity level?",
    type: "single-select",
    options: ACTIVITY_LEVELS,
    helper: "Not including workouts—we count that separately",
  },
  {
    key: "sexBirthCountry",
    question: "Please select which sex we should use to calculate your calorie needs.",
    type: "sex-birth-country",
  },
  {
    key: "heightWeightGoal",
    question: "How tall are you? How much do you weigh? What's your goal weight?",
    type: "height-weight-goal",
  },
  {
    key: "dietFocus",
    question: "In terms of diet modification, what do you want to focus on?",
    type: "multi-select",
    options: DIET_FOCUS_OPTIONS,
    helper: "Select all that apply.",
  },
];

const preferences = [
  { id: 'morning_workouts', label: 'Morning Workouts', description: 'Prefer to exercise early' },
  { id: 'evening_workouts', label: 'Evening Workouts', description: 'Prefer to exercise later' },
  { id: 'home_workouts', label: 'Home Workouts', description: 'Work out at home' },
  { id: 'gym_workouts', label: 'Gym Workouts', description: 'Prefer gym environment' },
  { id: 'outdoor_activities', label: 'Outdoor Activities', description: 'Enjoy outdoor exercise' },
  { id: 'group_classes', label: 'Group Classes', description: 'Like group fitness classes' }
];

const Onboarding = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<OnboardingData>({
    firstName: "",
    feelBetter: [],
    goals: [],
    barriers: [],
    activityLevel: "",
    sex: "",
    birth: "",
    country: "",
    // legacy inputs (if user uses ft/in & old weight field)
    heightFeet: "",
    heightInches: "",
    weight: "",
    goalWeight: "",
    dietFocus: [],
    preferences: [],
    healthLevel: "",

    // new BMI-related state
    heightUnit: 'cm',
    weightUnit: 'kg',
    heightCm: "",
    weightKg: "",
    bmi: null,
  });

  const totalSteps = 7;
  const progress = (currentStep / totalSteps) * 100;

  const updateData = (field: keyof OnboardingData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    // Ensure BMI is up to date before saving
    const latestBmi = ((): number | null => {
      const cm = formData.heightCm;
      const kg = formData.weightKg;
      const c = parseFloat(cm);
      const w = parseFloat(kg);
      if (!c || !w) return null;
      const m = c / 100;
      return parseFloat((w / (m * m)).toFixed(1));
    })();

    const toSave = { ...formData, bmi: latestBmi } as OnboardingData;

    // Save onboarding data
    localStorage.setItem('onboardingData', JSON.stringify(toSave));
    toast({
      title: "Profile setup complete!",
      description: "Your personalized fitness plan is ready.",
    });
    navigate('/recommendations');
  };

  const renderStep = () => {
    // helpers for BMI
    const toCmFromFtIn = (feet: string, inches: string) => {
      const f = parseFloat(feet || '0');
      const i = parseFloat(inches || '0');
      if (isNaN(f) && isNaN(i)) return '';
      return (((f * 12) + i) * 2.54).toFixed(1);
    };

    const toKgFromLbs = (lbsStr: string) => {
      const lbs = parseFloat(lbsStr || '0');
      if (isNaN(lbs)) return '';
      return (lbs * 0.45359237).toFixed(1);
    };

    const calcBmi = (cmStr: string, kgStr: string) => {
      const cm = parseFloat(cmStr);
      const kg = parseFloat(kgStr);
      if (!cm || !kg) return null;
      const m = cm / 100;
      const bmi = kg / (m * m);
      return parseFloat(bmi.toFixed(1));
    };

    const bmiCategory = (bmi: number | null) => {
      if (bmi == null) return '';
      if (bmi < 18.5) return 'Underweight';
      if (bmi < 25) return 'Normal';
      if (bmi < 30) return 'Overweight';
      return 'Obese';
    };

    switch (currentStep) {
      case 1:
        return (
          <Card className="card-mild border-0 glow-mild">
            <CardHeader className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-mild rounded-full flex items-center justify-center glow-mild">
                <Target className="w-8 h-8 text-mild-white" />
              </div>
              <CardTitle className="text-3xl font-bold text-mild-dark">
                What's your main goal?
              </CardTitle>
              <CardDescription className="text-mild-medium text-lg">
                This will help us create your personalized fitness plan
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {GOALS_OPTIONS.map((goal) => (
                <button
                  key={goal}
                  onClick={() => updateData('goals', [goal])}
                  className={`w-full p-4 text-left rounded-lg border transition-all duration-200 ${
                    formData.goals.includes(goal)
                      ? 'bg-gradient-mild border-mild-accent-blue text-mild-white glow-mild'
                      : 'bg-white/60 border-mild-accent-blue/30 text-gray-800 hover:bg-white/80 hover:border-mild-accent-blue/50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Target className="w-6 h-6" />
                    <div>
                      <h3 className="font-semibold text-lg">{goal}</h3>
                    </div>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>
        );

      case 2:
        return (
          <Card className="card-mild border-0 glow-mild-cool">
            <CardHeader className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-mild-cool rounded-full flex items-center justify-center glow-mild-cool">
                <Target className="w-8 h-8 text-mild-white" />
              </div>
              <CardTitle className="text-3xl font-bold text-mild-dark">
                What's your activity level?
              </CardTitle>
              <CardDescription className="text-mild-medium text-lg">
                This helps us determine the right intensity for your workouts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {ACTIVITY_LEVELS.map((level) => (
                <button
                  key={level.label}
                  onClick={() => updateData('activityLevel', level.label)}
                  className={`w-full p-4 text-left rounded-lg border transition-all duration-200 ${
                    formData.activityLevel === level.label
                      ? 'bg-gradient-mild-cool border-mild-accent-blue text-mild-white glow-mild-cool'
                      : 'bg-white/60 border-mild-accent-blue/30 text-gray-800 hover:bg-white/80 hover:border-mild-accent-blue/50'
                  }`}
                >
                  <div>
                    <h3 className="font-semibold text-lg">{level.label}</h3>
                    <p className="text-sm opacity-80">{level.desc}</p>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>
        );

      case 3:
        return (
          <Card className="card-mild border-0 glow-mild-warm">
            <CardHeader className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-mild-warm rounded-full flex items-center justify-center glow-mild-warm">
                <Zap className="w-8 h-8 text-mild-white" />
              </div>
              <CardTitle className="text-3xl font-bold text-mild-dark">
                What challenges do you face?
              </CardTitle>
              <CardDescription className="text-mild-medium text-lg">
                Select all that apply - we'll help you overcome these barriers
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {BARRIERS_OPTIONS.map((barrier) => (
                <button
                  key={barrier}
                  onClick={() => {
                    if (formData.barriers.includes(barrier)) {
                      updateData('barriers', formData.barriers.filter(b => b !== barrier));
                    } else {
                      updateData('barriers', [...formData.barriers, barrier]);
                    }
                  }}
                  className={`w-full p-3 text-left rounded-lg border transition-all duration-200 ${
                    formData.barriers.includes(barrier)
                      ? 'bg-gradient-mild-warm border-mild-accent-orange text-mild-white glow-mild-warm'
                      : 'bg-white/60 border-mild-accent-blue/30 text-gray-800 hover:bg-white/80 hover:border-mild-accent-blue/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{barrier}</h3>
                    </div>
                    {formData.barriers.includes(barrier) && (
                      <CheckCircle className="w-5 h-5" />
                    )}
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>
        );

      case 4:
        return (
          <Card className="card-mild border-0 glow-mild-green">
            <CardHeader className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-mild-soft rounded-full flex items-center justify-center glow-mild-green">
                <Target className="w-8 h-8 text-mild-white" />
              </div>
              <CardTitle className="text-3xl font-bold text-mild-dark">
                Height, Weight & BMI
              </CardTitle>
              <CardDescription className="text-mild-medium text-lg">
                Enter your height and weight. Your BMI will be calculated automatically.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Height input with unit toggle */}
              <div className="grid grid-cols-1 gap-3">
                <Label className="text-mild-dark">Height</Label>
                <div className="flex items-center gap-2">
                  <Select value={formData.heightUnit} onValueChange={(v) => {
                    updateData('heightUnit', v as 'cm' | 'ft_in');
                    // convert existing values to selected unit presentation while keeping heightCm
                    if (v === 'cm') {
                      const cm = formData.heightCm || toCmFromFtIn(formData.heightFeet, formData.heightInches);
                      updateData('heightCm', cm || '');
                    }
                  }}>
                    <SelectTrigger className="w-28">
                      <SelectValue placeholder="Unit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cm">cm</SelectItem>
                      <SelectItem value="ft_in">ft + in</SelectItem>
                    </SelectContent>
                  </Select>

                  {formData.heightUnit === 'cm' ? (
                    <Input
                      type="number"
                      placeholder="Height (cm)"
                      value={formData.heightCm}
                      onChange={(e) => {
                        const cm = e.target.value;
                        updateData('heightCm', cm);
                        const bmi = calcBmi(cm, formData.weightKg);
                        updateData('bmi', bmi);
                      }}
                    />
                  ) : (
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="ft"
                        value={formData.heightFeet}
                        onChange={(e) => {
                          const feet = e.target.value;
                          updateData('heightFeet', feet);
                          const cm = toCmFromFtIn(feet, formData.heightInches);
                          updateData('heightCm', cm || '');
                          const bmi = calcBmi(cm || '', formData.weightKg);
                          updateData('bmi', bmi);
                        }}
                        className="w-24"
                      />
                      <Input
                        type="number"
                        placeholder="in"
                        value={formData.heightInches}
                        onChange={(e) => {
                          const inches = e.target.value;
                          updateData('heightInches', inches);
                          const cm = toCmFromFtIn(formData.heightFeet, inches);
                          updateData('heightCm', cm || '');
                          const bmi = calcBmi(cm || '', formData.weightKg);
                          updateData('bmi', bmi);
                        }}
                        className="w-24"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Weight input with unit toggle */}
              <div className="grid grid-cols-1 gap-3">
                <Label className="text-mild-dark">Weight</Label>
                <div className="flex items-center gap-2">
                  <Select value={formData.weightUnit} onValueChange={(v) => {
                    updateData('weightUnit', v as 'kg' | 'lbs');
                    if (v === 'kg') {
                      // if legacy weight was used, keep kg as is
                      const kg = formData.weightKg || (formData.weight ? parseFloat(formData.weight).toString() : '');
                      updateData('weightKg', kg);
                    }
                  }}>
                    <SelectTrigger className="w-28">
                      <SelectValue placeholder="Unit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="kg">kg</SelectItem>
                      <SelectItem value="lbs">lbs</SelectItem>
                    </SelectContent>
                  </Select>

                  {formData.weightUnit === 'kg' ? (
                    <Input
                      type="number"
                      placeholder="Weight (kg)"
                      value={formData.weightKg}
                      onChange={(e) => {
                        const kg = e.target.value;
                        updateData('weightKg', kg);
                        const bmi = calcBmi(formData.heightCm, kg);
                        updateData('bmi', bmi);
                      }}
                    />
                  ) : (
                    <Input
                      type="number"
                      placeholder="Weight (lbs)"
                      value={formData.weight}
                      onChange={(e) => {
                        const lbs = e.target.value;
                        updateData('weight', lbs);
                        const kg = toKgFromLbs(lbs);
                        updateData('weightKg', kg || '');
                        const bmi = calcBmi(formData.heightCm, kg || '');
                        updateData('bmi', bmi);
                      }}
                    />
                  )}
                </div>
              </div>

              {/* BMI display */}
              <div className="p-4 rounded-lg bg-white/60 border border-mild-accent-blue/30">
                <p className="text-mild-dark text-lg font-semibold">
                  Your BMI: {formData.bmi ?? '-'} {formData.bmi != null && (
                    <span className="ml-2 text-sm font-normal">({bmiCategory(formData.bmi)})</span>
                  )}
                </p>
              </div>
            </CardContent>
          </Card>
        );

      case 5:
        return (
          <Card className="card-mild border-0 glow-mild">
            <CardHeader className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-mild rounded-full flex items-center justify-center glow-mild">
                <Star className="w-8 h-8 text-mild-white" />
              </div>
              <CardTitle className="text-3xl font-bold text-mild-dark">
                What are your preferences?
              </CardTitle>
              <CardDescription className="text-mild-medium text-lg">
                Select all that apply to customize your experience
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {preferences.map((preference) => (
                <button
                  key={preference.id}
                  onClick={() => {
                    if (formData.preferences.includes(preference.id)) {
                      updateData('preferences', formData.preferences.filter(p => p !== preference.id));
                    } else {
                      updateData('preferences', [...formData.preferences, preference.id]);
                    }
                  }}
                  className={`w-full p-3 text-left rounded-lg border transition-all duration-200 ${
                    formData.preferences.includes(preference.id)
                      ? 'bg-gradient-mild border-mild-accent-blue text-mild-white glow-mild'
                      : 'bg-white/60 border-mild-accent-blue/30 text-gray-800 hover:bg-white/80 hover:border-mild-accent-blue/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{preference.label}</h3>
                      <p className="text-sm opacity-80">{preference.description}</p>
                    </div>
                    {formData.preferences.includes(preference.id) && (
                      <CheckCircle className="w-5 h-5" />
                    )}
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>
        );


        
      case 6:
        return (
          <Card className="card-mild border-0 glow-mild-cool">
            <CardHeader className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-mild-cool rounded-full flex items-center justify-center glow-mild-cool">
                <Heart className="w-8 h-8 text-mild-white" />
              </div>
              <CardTitle className="text-3xl font-bold text-mild-dark">
                How would you rate your current health?
              </CardTitle>
              <CardDescription className="text-mild-medium text-lg">
                Choose the option that best describes your overall health
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {HEALTH_LEVEL_OPTIONS.map((level) => (
                <button
                  key={level}
                  onClick={() => updateData('healthLevel', level)}
                  className={`w-full p-3 text-left rounded-lg border transition-all duration-200 ${
                    formData.healthLevel === level
                      ? 'bg-gradient-mild-cool border-mild-accent-blue text-mild-white glow-mild-cool'
                      : 'bg-white/60 border-mild-accent-blue/30 text-gray-800 hover:bg-white/80 hover:border-mild-accent-blue/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">{level}</h3>
                    {formData.healthLevel === level && (
                      <CheckCircle className="w-5 h-5" />
                    )}
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>
        );

    
case 7:
        return (
          <Card className="card-mild border-0 glow-mild-green">
            <CardHeader className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-mild-soft rounded-full flex items-center justify-center glow-mild-green">
                <Target className="w-8 h-8 text-mild-white" />
              </div>
              <CardTitle className="text-3xl font-bold text-mild-dark">
                What's your nutrition focus?
              </CardTitle>
              <CardDescription className="text-mild-medium text-lg">
                This helps us create a personalized meal plan
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {DIET_FOCUS_OPTIONS.map((focus) => (
                <button
                  key={focus}
                  onClick={() => updateData('dietFocus', [focus])}
                  className={`w-full p-4 text-left rounded-lg border transition-all duration-200 ${
                    formData.dietFocus.includes(focus)
                      ? 'bg-gradient-mild-soft border-mild-accent-green text-mild-white glow-mild-green'
                      : 'bg-white/60 border-mild-accent-blue/30 text-gray-800 hover:bg-white/80 hover:border-mild-accent-blue/50'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Target className="w-6 h-6" />
                    <div>
                      <h3 className="font-semibold text-lg">{focus}</h3>
                    </div>
                  </div>
                </button>
              ))}
            </CardContent>
          </Card>
        );

    default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-mild-animated p-4">
      <div className="container mx-auto max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 text-gradient-mild-warm">
            Welcome, {user?.name || 'Fitness Enthusiast'}!
          </h1>
          <p className="text-mild-dark text-lg">
            Let's personalize your fitness journey
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-mild-medium text-sm">Step {currentStep} of {totalSteps}</span>
            <span className="text-mild-medium text-sm">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2 bg-white/60">
            <div className="h-full bg-gradient-mild rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
          </Progress>
        </div>

        {/* Step Content */}
        {renderStep()}

        {/* Navigation */}
        <div className="mt-8 flex justify-between">
          <Button
            onClick={handleBack}
            disabled={currentStep === 1}
            variant="outline"
            className="border-mild-accent-blue/30 text-mild-dark hover:bg-mild-accent-blue/10 disabled:opacity-50"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>

          {currentStep < totalSteps ? (
            <Button
              onClick={handleNext}
              className="btn-mild-warm glow-mild-warm"
            >
              Next
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleComplete}
              className="btn-mild-warm glow-mild-warm"
            >
              Complete Setup
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>

        {/* Step Indicators */}
        <div className="mt-8 flex justify-center space-x-2">
          {Array.from({ length: totalSteps }, (_, i) => (
            <div
              key={i}
              className={`w-3 h-3 rounded-full transition-all duration-200 ${
                i + 1 === currentStep
                  ? 'bg-gradient-mild-warm glow-mild-warm'
                  : i + 1 < currentStep
                  ? 'bg-mild-accent-blue'
                  : 'bg-mild-accent-blue/30'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Onboarding; 