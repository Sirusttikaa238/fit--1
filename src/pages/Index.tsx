import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Dumbbell, Target, TrendingUp, Users, Zap, Star, Heart, Award } from 'lucide-react';

const Index = () => {
  return (
    <div className="fitness-hero-bg flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="fitness-hero-content relative z-10 container mx-auto px-4 py-20">
          <div className="text-center max-w-4xl mx-auto">
            <Badge className="mb-6 bg-gradient-to-r from-dark-accent-blue to-dark-accent-teal text-white border-0 glow-dark">
              <Zap className="w-4 h-4 mr-2" />
              Transform Your Life Today
            </Badge>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6 text-gradient-dark-warm">
              Active Life
              <span className="block text-gradient-dark-cool">Start</span>
            </h1>
            
            <p className="text-xl md:text-2xl mb-8 text-dark-light leading-relaxed">
              Your personal fitness companion for achieving goals, tracking progress, 
              and building a healthier lifestyle with AI-powered recommendations.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button asChild size="lg" className="btn-dark-warm text-lg px-8 py-6 glow-dark-warm">
                <Link to="/signup">
                  Start Your Journey
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              <Button asChild size="lg" className="btn-dark text-lg px-8 py-6 glow-dark">
                <Link to="/login">
                  Sign In
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-dark-soft">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-gradient-dark">
              Why Choose Active Life Start?
            </h2>
            <p className="text-xl text-dark-medium max-w-3xl mx-auto">
              Experience the future of fitness with our comprehensive platform designed 
              to motivate, track, and transform your health journey.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="card-dark border-0 glow-dark">
              <CardHeader className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-dark rounded-full flex items-center justify-center glow-dark">
                  <Target className="w-8 h-8 text-dark-white" />
                </div>
                <CardTitle className="text-dark-light text-2xl">Smart Goal Setting</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-dark-medium text-lg">
                  Set personalized fitness goals with AI-powered recommendations 
                  tailored to your lifestyle and preferences.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="card-dark border-0 glow-dark-cool">
              <CardHeader className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-dark-cool rounded-full flex items-center justify-center glow-dark-cool">
                  <Dumbbell className="w-8 h-8 text-dark-white" />
                </div>
                <CardTitle className="text-dark-light text-2xl">Workout Tracking</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-dark-medium text-lg">
                  Log your workouts, track exercises, and monitor your progress 
                  with detailed analytics and insights.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="card-dark border-0 glow-dark-green">
              <CardHeader className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-dark-soft rounded-full flex items-center justify-center glow-dark-green">
                  <TrendingUp className="w-8 h-8 text-dark-white" />
                </div>
                <CardTitle className="text-dark-light text-2xl">Progress Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-dark-medium text-lg">
                  Visualize your fitness journey with comprehensive charts, 
                  progress tracking, and performance insights.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="card-dark border-0 glow-dark-warm">
              <CardHeader className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-dark-warm rounded-full flex items-center justify-center glow-dark-warm">
                  <Heart className="w-8 h-8 text-dark-white" />
                </div>
                <CardTitle className="text-dark-light text-2xl">Nutrition Planning</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-dark-medium text-lg">
                  Get personalized meal plans and nutrition advice to complement 
                  your fitness routine and achieve your goals faster.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="card-dark border-0 glow-dark">
              <CardHeader className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-dark rounded-full flex items-center justify-center glow-dark">
                  <Star className="w-8 h-8 text-dark-white" />
                </div>
                <CardTitle className="text-dark-light text-2xl">AI Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-dark-medium text-lg">
                  Receive intelligent workout and nutrition suggestions based on 
                  your progress, preferences, and fitness level.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="card-dark border-0 glow-dark-cool">
              <CardHeader className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-gradient-dark-cool rounded-full flex items-center justify-center glow-dark-cool">
                  <Award className="w-8 h-8 text-dark-white" />
                </div>
                <CardTitle className="text-dark-light text-2xl">Achievement System</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-dark-medium text-lg">
                  Stay motivated with badges, milestones, and rewards as you 
                  progress through your fitness journey.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-gradient-dark">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            <div className="card-dark border-0 glow-dark p-8 flex flex-col justify-center items-center">
              <div className="text-2xl font-semibold text-gradient-dark-warm mb-4">“The only bad workout is the one that didn't happen.”</div>
            </div>
            <div className="card-dark border-0 glow-dark-cool p-8 flex flex-col justify-center items-center">
              <div className="text-2xl font-semibold text-gradient-dark-cool mb-4">“Push yourself, because no one else is going to do it for you.”</div>
            </div>
            <div className="card-dark border-0 glow-dark-green p-8 flex flex-col justify-center items-center">
              <div className="text-2xl font-semibold text-gradient-dark mb-4">“Success starts with self-discipline.”</div>
            </div>
            <div className="card-dark border-0 glow-dark-warm p-8 flex flex-col justify-center items-center">
              <div className="text-2xl font-semibold text-gradient-dark-warm mb-4">“Don't limit your challenges. Challenge your limits.”</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-dark-warm">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-dark-light">
            Ready to Transform Your Life?
          </h2>
          <p className="text-xl text-dark-medium mb-8 max-w-2xl mx-auto">
            Join thousands of users who have already started their fitness journey 
            and achieved their goals with Active Life Start.
          </p>
          <Button asChild size="lg" className="btn-dark text-lg px-8 py-6 glow-dark">
            <Link to="/signup">
              Get Started Now
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gradient-mild py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="text-mild-dark mb-4">
            <h3 className="text-2xl font-bold text-gradient-mild mb-2">Active Life Start</h3>
            <p className="text-mild-medium">Your journey to a healthier life starts here.</p>
          </div>
          <div className="flex justify-center space-x-6 text-mild-medium">
            <Link to="/login" className="hover:text-mild-dark transition-colors">Login</Link>
            <Link to="/signup" className="hover:text-mild-dark transition-colors">Sign Up</Link>
            <span className="text-mild-light">•</span>
            <span className="text-mild-light">© Active Life Start</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;