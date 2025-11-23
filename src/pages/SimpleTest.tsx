import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const SimpleTest = () => {
  return (
    <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-glow">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            ✅ Application is Working!
          </CardTitle>
          <p className="text-muted-foreground">
            The basic React application is loading correctly
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center">
            <p className="text-green-600 font-semibold mb-2">
              ✅ React is working
            </p>
            <p className="text-green-600 font-semibold mb-2">
              ✅ TypeScript is working
            </p>
            <p className="text-green-600 font-semibold mb-2">
              ✅ Tailwind CSS is working
            </p>
            <p className="text-green-600 font-semibold mb-2">
              ✅ Shadcn/ui components are working
            </p>
          </div>
          
          <Button 
            className="w-full" 
            variant="hero"
            onClick={() => {
              alert('Button click is working!');
            }}
          >
            Test Button Click
          </Button>
          
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              If you can see this page, the application is working correctly.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SimpleTest; 