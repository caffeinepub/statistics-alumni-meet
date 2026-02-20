import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useNavigate } from '@tanstack/react-router';
import { Menu, X, BarChart3 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useQueryClient } from '@tanstack/react-query';
import ProfileSetupModal from './ProfileSetupModal';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { identity, login, clear, loginStatus } = useInternetIdentity();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === 'logging-in';

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
      navigate({ to: '/' });
    } else {
      try {
        await login();
      } catch (error: any) {
        console.error('Login error:', error);
        if (error.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  const handleNavigation = (path: string) => {
    navigate({ to: path });
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <ProfileSetupModal />
      
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <BarChart3 className="h-7 w-7 text-chart-1" />
            <div>
              <h1 className="text-lg font-bold tracking-tight">Statistics Alumni Meet</h1>
              <p className="text-xs text-muted-foreground">March 22, 2026</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => handleNavigation('/')}
              className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
            >
              Register
            </button>
            <button
              onClick={() => handleNavigation('/resend-ticket')}
              className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
            >
              Resend Ticket
            </button>
            <button
              onClick={() => handleNavigation('/live-attendance')}
              className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
            >
              Live Attendance
            </button>
            {isAuthenticated && (
              <>
                <button
                  onClick={() => handleNavigation('/admin/dashboard')}
                  className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
                >
                  Dashboard
                </button>
                <button
                  onClick={() => handleNavigation('/scanner')}
                  className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
                >
                  Scanner
                </button>
              </>
            )}
            <Button
              onClick={handleAuth}
              disabled={isLoggingIn}
              variant={isAuthenticated ? 'outline' : 'default'}
              size="sm"
            >
              {isLoggingIn ? 'Logging in...' : isAuthenticated ? 'Logout' : 'Staff Login'}
            </Button>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-foreground"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border/40 bg-background">
            <nav className="container flex flex-col gap-2 py-4 px-4">
              <button
                onClick={() => handleNavigation('/')}
                className="text-left py-2 text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
              >
                Register
              </button>
              <button
                onClick={() => handleNavigation('/resend-ticket')}
                className="text-left py-2 text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
              >
                Resend Ticket
              </button>
              <button
                onClick={() => handleNavigation('/live-attendance')}
                className="text-left py-2 text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
              >
                Live Attendance
              </button>
              {isAuthenticated && (
                <>
                  <button
                    onClick={() => handleNavigation('/admin/dashboard')}
                    className="text-left py-2 text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
                  >
                    Dashboard
                  </button>
                  <button
                    onClick={() => handleNavigation('/scanner')}
                    className="text-left py-2 text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
                  >
                    Scanner
                  </button>
                </>
              )}
              <Button
                onClick={handleAuth}
                disabled={isLoggingIn}
                variant={isAuthenticated ? 'outline' : 'default'}
                size="sm"
                className="mt-2"
              >
                {isLoggingIn ? 'Logging in...' : isAuthenticated ? 'Logout' : 'Staff Login'}
              </Button>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t border-border/40 bg-muted/30 py-6 mt-12">
        <div className="container px-4 text-center text-sm text-muted-foreground">
          <p>
            © {new Date().getFullYear()} Statistics Alumni Meet. Built with love using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                window.location.hostname
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
