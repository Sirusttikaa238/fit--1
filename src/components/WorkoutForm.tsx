import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { apiService } from '@/services/api';
import { Dumbbell, Plus, Loader2 } from 'lucide-react';

interface WorkoutFormProps {
  onWorkoutCreated?: () => void;
}

const WorkoutForm: React.FC<WorkoutFormProps> = ({ onWorkoutCreated }) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [useCustomName, setUseCustomName] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    duration: '',
    caloriesBurned: '',
    intensity: '',
    date: new Date().toISOString().split('T')[0],
    notes: ''
  });

  const workoutTypes = [
    'strength-training',
    'cardio',
    'hiit',
    'yoga',
    'pilates',
    'crossfit',
    'running',
    'cycling',
    'swimming',
    'sports',
    'flexibility',
    'other'
  ];

  // Suggestions by type (simple set)
  const nameSuggestions: Record<string, string[]> = {
    'strength-training': [
      'Upper Body Power',
      'Lower Body Strength',
      'Full Body Workout',
      'Push Day',
      'Pull Day',
      'Leg Day'
    ],
    'cardio': [
      'Morning Run',
      'Evening Cardio',
      'HIIT Cardio',
      'Steady State Cardio',
      'Interval Training',
      'Cycling Session'
    ],
    'hiit': [
      'High Intensity Blast',
      'Tabata Training',
      'Circuit Training'
    ],
    'yoga': [
      'Morning Flow',
      'Power Yoga',
      'Restorative Session'
    ],
    'flexibility': [
      'Mobility Work',
      'Recovery Stretch'
    ],
    'other': []
  };

  const allNameOptions = Array.from(new Set(Object.values(nameSuggestions).flat()));

  const intensityLevels = [
    'low',
    'moderate',
    'high',
    'very-high'
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.type || !formData.duration) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const workoutData = {
        name: formData.name,
        type: formData.type,
        duration: parseInt(formData.duration),
        caloriesBurned: formData.caloriesBurned ? parseInt(formData.caloriesBurned) : undefined,
        intensity: formData.intensity || undefined,
        date: new Date(formData.date).toISOString(),
        notes: formData.notes || undefined
      };

      const response = await apiService.createWorkout(workoutData);

      if (response.success) {
        toast({
          title: "Workout Created!",
          description: `Successfully logged "${formData.name}"`,
        });

        // Reset form
        setFormData({
          name: '',
          type: '',
          duration: '',
          caloriesBurned: '',
          intensity: '',
          date: new Date().toISOString().split('T')[0],
          notes: ''
        });

        // Notify parent component
        if (onWorkoutCreated) {
          onWorkoutCreated();
        }
      } else {
        throw new Error(response.message || 'Failed to create workout');
      }
    } catch (error: any) {
      console.error('Create workout error:', error);
      toast({
        title: "Error Creating Workout",
        description: error.message || "Failed to save workout. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="card-dark border-0 glow-dark">
      <CardHeader>
        <CardTitle className="text-white text-2xl flex items-center">
          <Dumbbell className="w-6 h-6 mr-2" />
          Log New Workout
        </CardTitle>
        <CardDescription className="text-gray-300">
          Record your workout session
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-white">
                Workout Name *
              </Label>
              {useCustomName ? (
                <div className="relative">
                  <Input
                    id="name"
                    type="text"
                    placeholder="e.g., Morning Run"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="bg-white border-gray-300 text-black placeholder:text-gray-600"
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-700"
                    onClick={() => setUseCustomName(false)}
                  >
                    Use suggestions
                  </Button>
                </div>
              ) : (
                <Select
                  value={formData.name}
                  onValueChange={(value) => {
                    if (value === '__custom__') {
                      setUseCustomName(true);
                      handleInputChange('name', '');
                      return;
                    }
                    handleInputChange('name', value);
                  }}
                >
                  <SelectTrigger className="bg-white border-gray-300 text-black focus:border-gray-400 focus:ring-gray-400">
                    <SelectValue placeholder="Select workout name" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-gray-300">
                    {(formData.type && nameSuggestions[formData.type])
                      ? nameSuggestions[formData.type].map((n) => (
                          <SelectItem key={n} value={n} className="text-black hover:bg-gray-100">{n}</SelectItem>
                        ))
                      : allNameOptions.map((n) => (
                          <SelectItem key={n} value={n} className="text-black hover:bg-gray-100">{n}</SelectItem>
                        ))}
                    <SelectItem value="__custom__" className="text-black hover:bg-gray-100">Custom name…</SelectItem>
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="type" className="text-white">
                Workout Type *
              </Label>
              <Select
  value={formData.type}
  onValueChange={(value) => handleInputChange('type', value)}
>
  <SelectTrigger className="bg-white border-gray-300 text-black focus:border-gray-400 focus:ring-gray-400">
    <SelectValue placeholder="Select workout type" />
  </SelectTrigger>

  <SelectContent className="bg-white border-gray-300">
    {workoutTypes.map((type) => (
      <SelectItem
        key={type}
        value={type}
        className="text-black hover:bg-gray-100"
      >
        {type
          .split('-')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ')}
      </SelectItem>
    ))}
  </SelectContent>
</Select>

            </div>

            <div className="space-y-2">
              <Label htmlFor="duration" className="text-white">
                Duration (minutes) *
              </Label>
              <Input
                id="duration"
                type="number"
                min="1"
                placeholder="30"
                value={formData.duration}
                onChange={(e) => handleInputChange('duration', e.target.value)}
                className="bg-dark-steel/60 border-dark-accent-blue/30 text-black placeholder:text-gray-600"


                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="calories" className="text-white">
                Calories Burned
              </Label>
              <Input
                id="calories"
                type="number"
                min="0"
                placeholder="300"
                value={formData.caloriesBurned}
                onChange={(e) => handleInputChange('caloriesBurned', e.target.value)}
                className="bg-dark-steel/60 border-dark-accent-blue/30 text-black placeholder:text-gray-600"


              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="intensity" className="text-white">
                Intensity Level
              </Label>
              <Select
  value={formData.intensity}
  onValueChange={(value) => handleInputChange('intensity', value)}
>
  <SelectTrigger className="bg-white border-gray-300 text-black focus:border-gray-400 focus:ring-gray-400">
    <SelectValue placeholder="Select intensity" />
  </SelectTrigger>

  <SelectContent className="bg-white border-gray-300">
    {intensityLevels.map((level) => (
      <SelectItem
        key={level}
        value={level}
        className="text-black hover:bg-gray-100"
      >
        {level
          .split('-')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ')}
      </SelectItem>
    ))}
  </SelectContent>
</Select>

            </div>

            <div className="space-y-2">
              <Label htmlFor="date" className="text-white">
                Date
              </Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => handleInputChange('date', e.target.value)}
                className="bg-dark-steel/60 border-dark-accent-blue/30 text-black placeholder:text-gray-600"

              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes" className="text-white">
              Notes
            </Label>
            <Textarea
              id="notes"
              placeholder="How did the workout feel? Any observations..."
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
             className="bg-dark-steel/60 border-dark-accent-blue/30 text-black placeholder:text-gray-600"

            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-dark-warm text-dark-white border-0 hover:bg-gradient-dark-warm/80"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating Workout...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 mr-2" />
                Log Workout
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default WorkoutForm;