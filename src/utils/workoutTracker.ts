// Workout Tracking Utility
// Handles streaks, calories, progress, and data persistence

export interface WorkoutSession {
  id: string;
  name: string;
  type: string;
  duration: number; // in minutes
  caloriesBurned: number;
  date: string; // ISO date string
  exercises: Exercise[];
  notes?: string;
}

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  weight?: number;
  restTime: number;
}

export interface WorkoutStats {
  workoutsThisWeek: number;
  totalWorkouts: number;
  currentStreak: number;
  longestStreak: number;
  caloriesBurned: number;
  caloriesThisWeek: number;
  goalProgress: number;
  weeklyGoal: number;
  averageWorkoutsPerWeek: number;
}

export interface WeeklyGoal {
  workouts: number;
  calories: number;
  minutes: number;
}

class WorkoutTracker {
  private readonly STORAGE_KEY = 'workout_sessions';
  private readonly GOALS_KEY = 'workout_goals';
  private readonly STATS_KEY = 'workout_stats';

  // Get all workout sessions
  getWorkoutSessions(): WorkoutSession[] {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading workout sessions:', error);
      return [];
    }
  }

  // Save workout session
  saveWorkoutSession(session: WorkoutSession): void {
    try {
      const sessions = this.getWorkoutSessions();
      sessions.push(session);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(sessions));
      this.updateStats();
    } catch (error) {
      console.error('Error saving workout session:', error);
    }
  }

  // Delete workout session
  deleteWorkoutSession(sessionId: string): void {
    try {
      const sessions = this.getWorkoutSessions();
      const filtered = sessions.filter(s => s.id !== sessionId);
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(filtered));
      this.updateStats();
    } catch (error) {
      console.error('Error deleting workout session:', error);
    }
  }

  // Calculate calories burned based on workout type and duration
  calculateCaloriesBurned(workoutType: string, duration: number, exercises: Exercise[]): number {
    const baseCaloriesPerMinute = {
      'Strength Training': 6,
      'Cardio': 10,
      'HIIT': 12,
      'Yoga': 3,
      'Flexibility': 2,
      'Running': 11,
      'Cycling': 8,
      'Swimming': 9,
      'Walking': 4
    };

    const baseRate = baseCaloriesPerMinute[workoutType as keyof typeof baseCaloriesPerMinute] || 6;
    
    // Adjust based on exercise intensity
    let intensityMultiplier = 1;
    if (exercises.length > 0) {
      const totalWeight = exercises.reduce((sum, ex) => sum + (ex.weight || 0), 0);
      const avgWeight = totalWeight / exercises.length;
      
      if (avgWeight > 50) intensityMultiplier = 1.2;
      else if (avgWeight > 30) intensityMultiplier = 1.1;
      else if (avgWeight > 10) intensityMultiplier = 1.05;
    }

    return Math.round(baseRate * duration * intensityMultiplier);
  }

  // Calculate current streak
  calculateStreak(sessions: WorkoutSession[]): number {
    if (sessions.length === 0) return 0;

    const sortedSessions = sessions
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let streak = 0;
    let currentDate = new Date(today);

    for (let i = 0; i < 365; i++) { // Check up to a year back
      const dateStr = currentDate.toISOString().split('T')[0];
      const hasWorkout = sortedSessions.some(session => 
        session.date.startsWith(dateStr)
      );

      if (hasWorkout) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  }

  // Calculate longest streak
  calculateLongestStreak(sessions: WorkoutSession[]): number {
    if (sessions.length === 0) return 0;

    const sortedSessions = sessions
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    let longestStreak = 0;
    let currentStreak = 0;
    let lastDate: Date | null = null;

    for (const session of sortedSessions) {
      const sessionDate = new Date(session.date);
      sessionDate.setHours(0, 0, 0, 0);

      if (lastDate === null) {
        currentStreak = 1;
      } else {
        const daysDiff = Math.floor((sessionDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysDiff === 1) {
          currentStreak++;
        } else if (daysDiff > 1) {
          longestStreak = Math.max(longestStreak, currentStreak);
          currentStreak = 1;
        }
      }

      lastDate = sessionDate;
    }

    longestStreak = Math.max(longestStreak, currentStreak);
    return longestStreak;
  }

  // Get workouts for current week
  getWorkoutsThisWeek(sessions: WorkoutSession[]): WorkoutSession[] {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    return sessions.filter(session => {
      const sessionDate = new Date(session.date);
      return sessionDate >= startOfWeek;
    });
  }

  // Calculate weekly calories
  getCaloriesThisWeek(sessions: WorkoutSession[]): number {
    const weeklySessions = this.getWorkoutsThisWeek(sessions);
    return weeklySessions.reduce((total, session) => total + session.caloriesBurned, 0);
  }

  // Get default weekly goals
  getDefaultGoals(): WeeklyGoal {
    return {
      workouts: 5,
      calories: 2000,
      minutes: 300
    };
  }

  // Get user goals
  getUserGoals(): WeeklyGoal {
    try {
      const stored = localStorage.getItem(this.GOALS_KEY);
      return stored ? JSON.parse(stored) : this.getDefaultGoals();
    } catch (error) {
      console.error('Error loading goals:', error);
      return this.getDefaultGoals();
    }
  }

  // Save user goals
  saveUserGoals(goals: WeeklyGoal): void {
    try {
      localStorage.setItem(this.GOALS_KEY, JSON.stringify(goals));
      this.updateStats();
    } catch (error) {
      console.error('Error saving goals:', error);
    }
  }

  // Calculate goal progress
  calculateGoalProgress(sessions: WorkoutSession[], goals: WeeklyGoal): number {
    const weeklySessions = this.getWorkoutsThisWeek(sessions);
    const weeklyCalories = this.getCaloriesThisWeek(sessions);
    const weeklyMinutes = weeklySessions.reduce((total, session) => total + session.duration, 0);

    const workoutProgress = Math.min(weeklySessions.length / goals.workouts, 1);
    const calorieProgress = Math.min(weeklyCalories / goals.calories, 1);
    const minuteProgress = Math.min(weeklyMinutes / goals.minutes, 1);

    // Average of all three metrics
    return Math.round(((workoutProgress + calorieProgress + minuteProgress) / 3) * 100);
  }

  // Calculate average workouts per week
  calculateAverageWorkoutsPerWeek(sessions: WorkoutSession[]): number {
    if (sessions.length === 0) return 0;

    const sortedSessions = sessions
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const firstSession = new Date(sortedSessions[0].date);
    const lastSession = new Date(sortedSessions[sessions.length - 1].date);
    
    const weeksDiff = Math.ceil((lastSession.getTime() - firstSession.getTime()) / (1000 * 60 * 60 * 24 * 7));
    
    return weeksDiff > 0 ? Math.round((sessions.length / weeksDiff) * 10) / 10 : sessions.length;
  }

  // Update and save stats
  updateStats(): void {
    try {
      const sessions = this.getWorkoutSessions();
      const goals = this.getUserGoals();
      const weeklySessions = this.getWorkoutsThisWeek(sessions);

      const stats: WorkoutStats = {
        workoutsThisWeek: weeklySessions.length,
        totalWorkouts: sessions.length,
        currentStreak: this.calculateStreak(sessions),
        longestStreak: this.calculateLongestStreak(sessions),
        caloriesBurned: sessions.reduce((total, session) => total + session.caloriesBurned, 0),
        caloriesThisWeek: this.getCaloriesThisWeek(sessions),
        goalProgress: this.calculateGoalProgress(sessions, goals),
        weeklyGoal: goals.workouts,
        averageWorkoutsPerWeek: this.calculateAverageWorkoutsPerWeek(sessions)
      };

      localStorage.setItem(this.STATS_KEY, JSON.stringify(stats));
      // Dispatch custom event for instant UI update
      window.dispatchEvent(new Event('workoutStatsUpdated'));
    } catch (error) {
      console.error('Error updating stats:', error);
    }
  }

  // Get current stats
  getStats(): WorkoutStats {
    try {
      const stored = localStorage.getItem(this.STATS_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading stats:', error);
    }

    // Return default stats if none stored
    return {
      workoutsThisWeek: 0,
      totalWorkouts: 0,
      currentStreak: 0,
      longestStreak: 0,
      caloriesBurned: 0,
      caloriesThisWeek: 0,
      goalProgress: 0,
      weeklyGoal: 5,
      averageWorkoutsPerWeek: 0
    };
  }

  // Get recent activities for dashboard
  getRecentActivities(limit: number = 10): any[] {
    const sessions = this.getWorkoutSessions();
    const sortedSessions = sessions
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, limit);

    return sortedSessions.map(session => ({
      id: session.id,
      type: 'workout',
      name: session.name,
      duration: `${session.duration} min`,
      calories: session.caloriesBurned,
      time: this.getTimeAgo(new Date(session.date))
    }));
  }

  // Helper function to get time ago
  private getTimeAgo(date: Date): string {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 60) {
      return `${diffInMinutes} minutes ago`;
    } else if (diffInMinutes < 1440) {
      const hours = Math.floor(diffInMinutes / 60);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else {
      const days = Math.floor(diffInMinutes / 1440);
      return `${days} day${days > 1 ? 's' : ''} ago`;
    }
  }

  // Clear all data (for testing/reset)
  clearAllData(): void {
    localStorage.removeItem(this.STORAGE_KEY);
    localStorage.removeItem(this.GOALS_KEY);
    localStorage.removeItem(this.STATS_KEY);
  }

  // Export data
  exportData(): string {
    const data = {
      sessions: this.getWorkoutSessions(),
      goals: this.getUserGoals(),
      stats: this.getStats(),
      exportDate: new Date().toISOString()
    };
    return JSON.stringify(data, null, 2);
  }

  // Import data
  importData(jsonData: string): boolean {
    try {
      const data = JSON.parse(jsonData);
      if (data.sessions) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data.sessions));
      }
      if (data.goals) {
        localStorage.setItem(this.GOALS_KEY, JSON.stringify(data.goals));
      }
      this.updateStats();
      return true;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  }
}

// Create singleton instance
export const workoutTracker = new WorkoutTracker(); 