import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { useReducedMotion } from './useReducedMotion';
import NoirCard from '../../components/layout/NoirCard';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { LogOut, Settings as SettingsIcon } from 'lucide-react';

export default function SettingsScreen() {
  const { clear, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { reducedMotion, toggleReducedMotion } = useReducedMotion();

  const isAuthenticated = !!identity;

  const handleLogout = async () => {
    try {
      await clear();
      queryClient.clear();
      toast.success('Logged out successfully');
    } catch (error) {
      toast.error('Failed to logout');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h2 className="text-3xl font-black mb-2">SETTINGS</h2>
        <p className="text-muted-foreground font-bold">Manage your preferences</p>
      </div>

      <div className="space-y-6 max-w-2xl">
        <NoirCard>
          <div className="flex items-center gap-3 mb-4">
            <SettingsIcon className="h-6 w-6" strokeWidth={3} />
            <h3 className="text-xl font-black">Preferences</h3>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="reduced-motion" className="font-bold">Reduced Motion</Label>
                <p className="text-sm text-muted-foreground font-bold">Minimize animations</p>
              </div>
              <Switch
                id="reduced-motion"
                checked={reducedMotion}
                onCheckedChange={toggleReducedMotion}
              />
            </div>
          </div>
        </NoirCard>

        {isAuthenticated && (
          <NoirCard>
            <div className="flex items-center gap-3 mb-4">
              <LogOut className="h-6 w-6" strokeWidth={3} />
              <h3 className="text-xl font-black">Account</h3>
            </div>

            <Separator className="my-4" />

            <div className="space-y-4">
              <div>
                <p className="font-bold mb-2">Sign out of your account</p>
                <Button onClick={handleLogout} variant="destructive" className="font-bold">
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </Button>
              </div>
            </div>
          </NoirCard>
        )}

        <NoirCard>
          <h3 className="text-xl font-black mb-3">About VIBEBOARD</h3>
          <div className="space-y-2 text-sm font-bold">
            <p>Version: 1.0.0</p>
            <p className="text-muted-foreground">Play. Connect. Exist.</p>
          </div>
        </NoirCard>
      </div>
    </div>
  );
}
