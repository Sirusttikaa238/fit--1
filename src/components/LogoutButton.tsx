import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface LogoutButtonProps {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  className?: string;
  showIcon?: boolean;
  showText?: boolean;
}

const LogoutButton: React.FC<LogoutButtonProps> = ({ 
  variant = 'outline', 
  className = '',
  showIcon = true,
  showText = true
}) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      await logout();
      toast({
        title: "Logged Out Successfully",
        description: "You have been logged out. See you next time!",
      });
      navigate('/');
    } catch (error) {
      toast({
        title: "Logout Error",
        description: "There was an issue logging out. Please try again.",
        variant: "destructive",
      });
    }
  };

  const defaultClassName = variant === 'outline' 
    ? "border-red-400/30 text-red-400 hover:bg-red-500/10 hover:border-red-400/50 transition-all duration-200"
    : "";

  return (
    <Button
      onClick={handleLogout}
      variant={variant}
      className={`${defaultClassName} ${className}`}
    >
      {showIcon && <LogOut className="w-4 h-4 mr-2" />}
      {showText && "Logout"}
    </Button>
  );
};

export default LogoutButton;