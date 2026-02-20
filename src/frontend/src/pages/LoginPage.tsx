import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LogIn, Shield } from 'lucide-react';

export default function LoginPage() {
  const { identity, login, loginStatus } = useInternetIdentity();
  const navigate = useNavigate();

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === 'logging-in';

  useEffect(() => {
    if (isAuthenticated) {
      navigate({ to: '/admin/dashboard' });
    }
  }, [isAuthenticated, navigate]);

  const handleLogin = async () => {
    try {
      await login();
    } catch (error: any) {
      console.error('Login error:', error);
    }
  };

  return (
    <div className="container max-w-md py-16 px-4">
      <Card className="shadow-xl">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 w-16 h-16 rounded-full bg-chart-1/10 flex items-center justify-center">
            <Shield className="h-8 w-8 text-chart-1" />
          </div>
          <CardTitle className="text-2xl">Staff Login</CardTitle>
          <CardDescription>Login to access admin dashboard and scanner</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleLogin} disabled={isLoggingIn} className="w-full" size="lg">
            <LogIn className="h-5 w-5 mr-2" />
            {isLoggingIn ? 'Logging in...' : 'Login with Internet Identity'}
          </Button>
          <p className="text-xs text-muted-foreground text-center mt-4">
            Secure authentication for staff and administrators
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
