const API_BASE_URL = 'http://localhost:5000/api';

interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Array<{ field: string; message: string }>;
  field?: string;
}

interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  isActive: boolean;
  createdAt: string;
  lastLogin: string;
  profile?: {
    age?: number;
    gender?: string;
    height?: { value: number; unit: string };
    weight?: { value: number; unit: string };
    activityLevel?: string;
    fitnessGoals?: string[];
    targetWeight?: { value: number; unit: string };
    preferences?: {
      units?: {
        weight: string;
        height: string;
        distance: string;
      };
      workoutReminders?: boolean;
      nutritionTracking?: boolean;
    };
  };
  goals?: {
    weeklyWorkouts?: number;
    dailyCalorieTarget?: number;
    weeklyCalorieTarget?: number;
    proteinTarget?: number;
    waterIntakeTarget?: number;
    sleepTarget?: number;
    stepTarget?: number;
  };
  calculatedBMI?: number;
  calculatedTargetCalories?: number;
}

interface Workout {
  _id: string;
  name: string;
  type: string;
  duration: number;
  caloriesBurned: number;
  intensity?: string;
  date: string;
  exercises?: Exercise[];
  notes?: string;
  rating?: number;
  isCompleted?: boolean;
}

interface Exercise {
  name: string;
  sets: number;
  reps?: number;
  weight?: { value: number; unit: string };
  duration?: number;
  distance?: { value: number; unit: string };
  restTime?: number;
  notes?: string;
}

interface NutritionEntry {
  _id: string;
  date: string;
  mealType: string;
  foods: FoodItem[];
  totalCalories: number;
  totalMacros: {
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
  waterIntake?: number;
  notes?: string;
  mood?: string;
  energyLevel?: string;
}

interface FoodItem {
  name: string;
  quantity: { value: number; unit: string };
  calories: number;
  macros: {
    protein: number;
    carbs: number;
    fat: number;
    fiber?: number;
    sugar?: number;
  };
}

interface WorkoutPlan {
  _id: string;
  name: string;
  description?: string;
  category: string;
  difficulty: string;
  duration: {
    weeks: number;
    daysPerWeek: number;
  };
  workoutDays: WorkoutDay[];
  goals?: string[];
  equipment?: string[];
  rating?: {
    average: number;
    count: number;
  };
  createdBy: {
    _id: string;
    username: string;
    fullName: string;
  };
}

interface WorkoutDay {
  name: string;
  description?: string;
  exercises: PlanExercise[];
  estimatedDuration: number;
  targetMuscleGroups?: string[];
  intensity?: string;
  isRestDay?: boolean;
}

interface PlanExercise {
  name: string;
  description?: string;
  targetSets: number;
  targetReps: string;
  targetWeight?: { value: number; unit: string };
  targetDuration?: number;
  restTime?: number;
  instructions?: string;
  muscleGroups?: string[];
  equipment?: string[];
  difficulty?: string;
  order: number;
}

interface ProgressEntry {
  _id: string;
  date: string;
  measurements?: Measurement[];
  photos?: ProgressPhoto[];
  mood?: string;
  energyLevel?: string;
  sleepQuality?: string;
  sleepHours?: number;
  stressLevel?: string;
  fitnessMetrics?: {
    restingHeartRate?: number;
    bloodPressure?: {
      systolic: number;
      diastolic: number;
    };
    vo2Max?: number;
  };
  notes?: string;
}

interface Measurement {
  type: string;
  value: number;
  unit: string;
  notes?: string;
}

interface ProgressPhoto {
  url: string;
  type: string;
  description?: string;
}

interface Reminder {
  _id: string;
  title: string;
  description?: string;
  type: string;
  frequency: string;
  scheduledTime: string;
  recurrence?: {
    interval?: number;
    daysOfWeek?: number[];
    endDate?: string;
    maxOccurrences?: number;
  };
  isActive: boolean;
  isCompleted: boolean;
  completedAt?: string;
  snoozeUntil?: string;
  priority?: string;
  category?: string;
  tags?: string[];
  notifications?: {
    push: boolean;
    email: boolean;
    sms: boolean;
  };
  metadata?: {
    workoutPlanId?: string;
    targetAmount?: number;
    unit?: string;
    notes?: string;
  };
}

interface AuthResponse {
  user: User;
  token: string;
}

interface SignupData {
  username: string;
  email: string;
  password: string;
  fullName: string;
}

interface SigninData {
  email: string;
  password: string;
}

class ApiService {
  private getAuthHeaders(): HeadersInit {
    const token = localStorage.getItem('authToken');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    };
  }

  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    let data;
    try {
      const text = await response.text();
      data = text ? JSON.parse(text) : {};
    } catch (error) {
      // If response is not JSON, create a generic error
      throw {
        status: response.status,
        success: false,
        message: response.statusText || 'An error occurred',
        errors: []
      };
    }
    
    if (!response.ok) {
      throw {
        status: response.status,
        ...data
      };
    }
    
    return data;
  }

  async signup(userData: SignupData): Promise<ApiResponse<AuthResponse>> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(userData)
      });

      return this.handleResponse<AuthResponse>(response);
    } catch (error: any) {
      // Handle network errors
      if (error.name === 'TypeError' || error.message?.includes('fetch')) {
        throw {
          status: 0,
          success: false,
          message: 'Unable to connect to server. Please make sure the backend is running on http://localhost:5000',
          errors: []
        };
      }
      throw error;
    }
  }

  async signin(credentials: SigninData): Promise<ApiResponse<AuthResponse>> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/signin`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify(credentials)
      });

      return this.handleResponse<AuthResponse>(response);
    } catch (error: any) {
      // Handle network errors
      if (error.name === 'TypeError' || error.message?.includes('fetch')) {
        throw {
          status: 0,
          success: false,
          message: 'Unable to connect to server. Please make sure the backend is running on http://localhost:5000',
          errors: []
        };
      }
      throw error;
    }
  }

  async getCurrentUser(): Promise<ApiResponse<{ user: User }>> {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });

    return this.handleResponse<{ user: User }>(response);
  }

  async logout(): Promise<ApiResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });

    return this.handleResponse(response);
  }

  async checkServerHealth(): Promise<ApiResponse> {
    try {
      const response = await fetch(`http://localhost:5000/health`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });

      return this.handleResponse(response);
    } catch (error) {
      throw {
        status: 0,
        success: false,
        message: 'Unable to connect to server. Please make sure the backend is running.'
      };
    }
  }

  // Profile API methods
  async getProfile(): Promise<ApiResponse<{ user: User }>> {
    const response = await fetch(`${API_BASE_URL}/profile`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ user: User }>(response);
  }

  async updateProfile(profileData: Partial<User>): Promise<ApiResponse<{ user: User }>> {
    const response = await fetch(`${API_BASE_URL}/profile`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(profileData)
    });
    return this.handleResponse<{ user: User }>(response);
  }

  async getMetrics(): Promise<ApiResponse<{ metrics: any }>> {
    const response = await fetch(`${API_BASE_URL}/profile/metrics`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ metrics: any }>(response);
  }

  async updatePreferences(preferences: any): Promise<ApiResponse<{ preferences: any }>> {
    const response = await fetch(`${API_BASE_URL}/profile/preferences`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ preferences })
    });
    return this.handleResponse<{ preferences: any }>(response);
  }

  // Workout API methods
  async getWorkouts(params?: {
    page?: number;
    limit?: number;
    type?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<{ workouts: Workout[]; pagination: any }>> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, value.toString());
      });
    }
    
    const response = await fetch(`${API_BASE_URL}/workouts?${queryParams}`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ workouts: Workout[]; pagination: any }>(response);
  }

  async getRecentWorkouts(limit?: number): Promise<ApiResponse<{ workouts: Workout[] }>> {
    const queryParams = limit ? `?limit=${limit}` : '';
    const response = await fetch(`${API_BASE_URL}/workouts/recent${queryParams}`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ workouts: Workout[] }>(response);
  }

  async getWorkoutStats(period?: string): Promise<ApiResponse<{ stats: any }>> {
    const queryParams = period ? `?period=${period}` : '';
    const response = await fetch(`${API_BASE_URL}/workouts/stats${queryParams}`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ stats: any }>(response);
  }

  async getWorkout(id: string): Promise<ApiResponse<{ workout: Workout }>> {
    const response = await fetch(`${API_BASE_URL}/workouts/${id}`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ workout: Workout }>(response);
  }

  async createWorkout(workoutData: Partial<Workout>): Promise<ApiResponse<{ workout: Workout }>> {
    const response = await fetch(`${API_BASE_URL}/workouts`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(workoutData)
    });
    return this.handleResponse<{ workout: Workout }>(response);
  }

  async updateWorkout(id: string, workoutData: Partial<Workout>): Promise<ApiResponse<{ workout: Workout }>> {
    const response = await fetch(`${API_BASE_URL}/workouts/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(workoutData)
    });
    return this.handleResponse<{ workout: Workout }>(response);
  }

  async deleteWorkout(id: string): Promise<ApiResponse> {
    const response = await fetch(`${API_BASE_URL}/workouts/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  // Nutrition API methods
  async getNutritionEntries(params?: {
    page?: number;
    limit?: number;
    mealType?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<{ nutritionEntries: NutritionEntry[]; pagination: any }>> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, value.toString());
      });
    }
    
    const response = await fetch(`${API_BASE_URL}/nutrition?${queryParams}`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ nutritionEntries: NutritionEntry[]; pagination: any }>(response);
  }

  async getDailyNutritionSummary(date: string): Promise<ApiResponse<{ summary: any }>> {
    const response = await fetch(`${API_BASE_URL}/nutrition/daily/${date}`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ summary: any }>(response);
  }

  async getNutritionStats(period?: string): Promise<ApiResponse<{ stats: any }>> {
    const queryParams = period ? `?period=${period}` : '';
    const response = await fetch(`${API_BASE_URL}/nutrition/stats${queryParams}`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ stats: any }>(response);
  }

  async createNutritionEntry(nutritionData: Partial<NutritionEntry>): Promise<ApiResponse<{ nutritionEntry: NutritionEntry }>> {
    const response = await fetch(`${API_BASE_URL}/nutrition`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(nutritionData)
    });
    return this.handleResponse<{ nutritionEntry: NutritionEntry }>(response);
  }

  async updateNutritionEntry(id: string, nutritionData: Partial<NutritionEntry>): Promise<ApiResponse<{ nutritionEntry: NutritionEntry }>> {
    const response = await fetch(`${API_BASE_URL}/nutrition/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(nutritionData)
    });
    return this.handleResponse<{ nutritionEntry: NutritionEntry }>(response);
  }

  async deleteNutritionEntry(id: string): Promise<ApiResponse> {
    const response = await fetch(`${API_BASE_URL}/nutrition/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  // Workout Plans API methods
  async getWorkoutPlans(params?: {
    page?: number;
    limit?: number;
    category?: string;
    difficulty?: string;
    isPublic?: boolean;
    daysPerWeek?: number;
  }): Promise<ApiResponse<{ workoutPlans: WorkoutPlan[]; pagination: any }>> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, value.toString());
      });
    }
    
    const response = await fetch(`${API_BASE_URL}/workout-plans?${queryParams}`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ workoutPlans: WorkoutPlan[]; pagination: any }>(response);
  }

  async getMyWorkoutPlans(): Promise<ApiResponse<{ workoutPlans: WorkoutPlan[] }>> {
    const response = await fetch(`${API_BASE_URL}/workout-plans/my-plans`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ workoutPlans: WorkoutPlan[] }>(response);
  }

  async getFeaturedWorkoutPlans(limit?: number): Promise<ApiResponse<{ workoutPlans: WorkoutPlan[] }>> {
    const queryParams = limit ? `?limit=${limit}` : '';
    const response = await fetch(`${API_BASE_URL}/workout-plans/featured${queryParams}`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ workoutPlans: WorkoutPlan[] }>(response);
  }

  async getWorkoutPlan(id: string): Promise<ApiResponse<{ workoutPlan: WorkoutPlan; summary: any }>> {
    const response = await fetch(`${API_BASE_URL}/workout-plans/${id}`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ workoutPlan: WorkoutPlan; summary: any }>(response);
  }

  async createWorkoutPlan(planData: Partial<WorkoutPlan>): Promise<ApiResponse<{ workoutPlan: WorkoutPlan }>> {
    const response = await fetch(`${API_BASE_URL}/workout-plans`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(planData)
    });
    return this.handleResponse<{ workoutPlan: WorkoutPlan }>(response);
  }

  async updateWorkoutPlan(id: string, planData: Partial<WorkoutPlan>): Promise<ApiResponse<{ workoutPlan: WorkoutPlan }>> {
    const response = await fetch(`${API_BASE_URL}/workout-plans/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(planData)
    });
    return this.handleResponse<{ workoutPlan: WorkoutPlan }>(response);
  }

  async deleteWorkoutPlan(id: string): Promise<ApiResponse> {
    const response = await fetch(`${API_BASE_URL}/workout-plans/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async rateWorkoutPlan(id: string, rating: number): Promise<ApiResponse<{ rating: any }>> {
    const response = await fetch(`${API_BASE_URL}/workout-plans/${id}/rate`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ rating })
    });
    return this.handleResponse<{ rating: any }>(response);
  }

  // Progress API methods
  async getProgressEntries(params?: {
    page?: number;
    limit?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<{ progressEntries: ProgressEntry[]; pagination: any }>> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, value.toString());
      });
    }
    
    const response = await fetch(`${API_BASE_URL}/progress?${queryParams}`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ progressEntries: ProgressEntry[]; pagination: any }>(response);
  }

  async getProgressSummary(days?: number): Promise<ApiResponse<{ summary: any }>> {
    const queryParams = days ? `?days=${days}` : '';
    const response = await fetch(`${API_BASE_URL}/progress/summary${queryParams}`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ summary: any }>(response);
  }

  async getLatestMeasurements(): Promise<ApiResponse<{ measurements: any }>> {
    const response = await fetch(`${API_BASE_URL}/progress/latest-measurements`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ measurements: any }>(response);
  }

  async getProgressTrend(measurementType: string, days?: number): Promise<ApiResponse<{ trend: any }>> {
    const queryParams = days ? `?days=${days}` : '';
    const response = await fetch(`${API_BASE_URL}/progress/trend/${measurementType}${queryParams}`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ trend: any }>(response);
  }

  async createProgressEntry(progressData: Partial<ProgressEntry>): Promise<ApiResponse<{ progressEntry: ProgressEntry }>> {
    const response = await fetch(`${API_BASE_URL}/progress`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(progressData)
    });
    return this.handleResponse<{ progressEntry: ProgressEntry }>(response);
  }

  async updateProgressEntry(id: string, progressData: Partial<ProgressEntry>): Promise<ApiResponse<{ progressEntry: ProgressEntry }>> {
    const response = await fetch(`${API_BASE_URL}/progress/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(progressData)
    });
    return this.handleResponse<{ progressEntry: ProgressEntry }>(response);
  }

  async deleteProgressEntry(id: string): Promise<ApiResponse> {
    const response = await fetch(`${API_BASE_URL}/progress/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  // Reminders API methods
  async getReminders(params?: {
    page?: number;
    limit?: number;
    type?: string;
    isActive?: boolean;
    isCompleted?: boolean;
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse<{ reminders: Reminder[]; pagination: any }>> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, value.toString());
      });
    }
    
    const response = await fetch(`${API_BASE_URL}/reminders?${queryParams}`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ reminders: Reminder[]; pagination: any }>(response);
  }

  async getActiveReminders(days?: number): Promise<ApiResponse<{ reminders: Reminder[] }>> {
    const queryParams = days ? `?days=${days}` : '';
    const response = await fetch(`${API_BASE_URL}/reminders/active${queryParams}`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ reminders: Reminder[] }>(response);
  }

  async getOverdueReminders(): Promise<ApiResponse<{ reminders: Reminder[] }>> {
    const response = await fetch(`${API_BASE_URL}/reminders/overdue`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ reminders: Reminder[] }>(response);
  }

  async createReminder(reminderData: Partial<Reminder>): Promise<ApiResponse<{ reminder: Reminder }>> {
    const response = await fetch(`${API_BASE_URL}/reminders`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(reminderData)
    });
    return this.handleResponse<{ reminder: Reminder }>(response);
  }

  async updateReminder(id: string, reminderData: Partial<Reminder>): Promise<ApiResponse<{ reminder: Reminder }>> {
    const response = await fetch(`${API_BASE_URL}/reminders/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(reminderData)
    });
    return this.handleResponse<{ reminder: Reminder }>(response);
  }

  async completeReminder(id: string): Promise<ApiResponse<{ reminder: Reminder }>> {
    const response = await fetch(`${API_BASE_URL}/reminders/${id}/complete`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ reminder: Reminder }>(response);
  }

  async snoozeReminder(id: string, minutes?: number): Promise<ApiResponse<{ reminder: Reminder }>> {
    const response = await fetch(`${API_BASE_URL}/reminders/${id}/snooze`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ minutes })
    });
    return this.handleResponse<{ reminder: Reminder }>(response);
  }

  async deleteReminder(id: string): Promise<ApiResponse> {
    const response = await fetch(`${API_BASE_URL}/reminders/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  // Dashboard API methods
  async getDashboardData(): Promise<ApiResponse<any>> {
    const response = await fetch(`${API_BASE_URL}/dashboard`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<any>(response);
  }

  async getWorkoutStatsChart(params?: {
    period?: string;
    groupBy?: string;
  }): Promise<ApiResponse<{ chartData: any[]; summary: any }>> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) queryParams.append(key, value.toString());
      });
    }
    
    const response = await fetch(`${API_BASE_URL}/dashboard/workout-stats?${queryParams}`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ chartData: any[]; summary: any }>(response);
  }

  async getNutritionStatsChart(period?: string): Promise<ApiResponse<{ chartData: any[]; summary: any }>> {
    const queryParams = period ? `?period=${period}` : '';
    const response = await fetch(`${API_BASE_URL}/dashboard/nutrition-stats${queryParams}`, {
      method: 'GET',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse<{ chartData: any[]; summary: any }>(response);
  }
}

export const apiService = new ApiService();
export type { User, SignupData, SigninData, ApiResponse, AuthResponse };