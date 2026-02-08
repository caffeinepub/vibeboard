import { useState } from 'react';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useSaveCallerUserProfile } from '../../hooks/useQueries';
import FriendsPanel from '../friends/FriendsPanel';
import NoirCard from '../../components/layout/NoirCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { User } from 'lucide-react';

export default function ProfileScreen() {
  const { identity } = useInternetIdentity();
  const { data: profile } = useGetCallerUserProfile();
  const saveProfile = useSaveCallerUserProfile();
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [isEditing, setIsEditing] = useState(false);

  const isAuthenticated = !!identity;

  const handleSave = async () => {
    if (!displayName.trim()) {
      toast.error('Display name cannot be empty');
      return;
    }

    try {
      await saveProfile.mutateAsync({
        displayName: displayName.trim(),
        status: profile?.status || 'Online',
      });
      toast.success('Profile updated');
      setIsEditing(false);
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8">
        <NoirCard>
          <div className="text-center py-12">
            <User className="h-16 w-16 mx-auto mb-4" strokeWidth={2} />
            <p className="text-xl font-black mb-2">Not Logged In</p>
            <p className="text-muted-foreground font-bold">Please login to view your profile</p>
          </div>
        </NoirCard>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h2 className="text-3xl font-black mb-6">PROFILE</h2>

      <div className="space-y-6">
        <NoirCard>
          <h3 className="text-xl font-black mb-4">Account Information</h3>
          
          <div className="space-y-4">
            <div>
              <Label className="font-bold text-xs text-muted-foreground">Principal ID</Label>
              <p className="font-mono text-sm font-bold break-all mt-1">
                {identity.getPrincipal().toString()}
              </p>
            </div>

            <div>
              <Label htmlFor="displayName" className="font-bold">Display Name</Label>
              {isEditing ? (
                <div className="flex gap-2 mt-1">
                  <Input
                    id="displayName"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="border-2 border-foreground font-bold"
                  />
                  <Button onClick={handleSave} disabled={saveProfile.isPending} className="font-bold">
                    Save
                  </Button>
                  <Button onClick={() => setIsEditing(false)} variant="outline" className="font-bold">
                    Cancel
                  </Button>
                </div>
              ) : (
                <div className="flex items-center gap-2 mt-1">
                  <p className="font-bold">{profile?.displayName || 'Not set'}</p>
                  <Button onClick={() => setIsEditing(true)} variant="outline" size="sm" className="font-bold">
                    Edit
                  </Button>
                </div>
              )}
            </div>

            <div>
              <Label className="font-bold">Status</Label>
              <p className="font-bold mt-1">{profile?.status || 'Online'}</p>
            </div>
          </div>
        </NoirCard>

        <FriendsPanel />
      </div>
    </div>
  );
}
