import { useState } from 'react';
import { useGetFriends, useUnfollowUser, useBlockUser, useAddFriend } from '../../hooks/useQueries';
import NoirCard from '../../components/layout/NoirCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { UserPlus } from 'lucide-react';
import { Principal } from '@dfinity/principal';

export default function FriendsPanel() {
  const { data: friends } = useGetFriends();
  const unfollowUser = useUnfollowUser();
  const blockUser = useBlockUser();
  const addFriend = useAddFriend();
  const [principalInput, setPrincipalInput] = useState('');

  const handleAddFriend = async () => {
    if (!principalInput.trim()) {
      toast.error('Please enter a Principal ID');
      return;
    }

    try {
      const principal = Principal.fromText(principalInput.trim());
      await addFriend.mutateAsync(principal);
      toast.success('Friend request sent');
      setPrincipalInput('');
    } catch (error) {
      toast.error('Invalid Principal ID or failed to add friend');
    }
  };

  const handleUnfollow = async (userId: Principal) => {
    try {
      await unfollowUser.mutateAsync(userId);
      toast.success('Unfollowed user');
    } catch (error) {
      toast.error('Failed to unfollow');
    }
  };

  const handleBlock = async (userId: Principal) => {
    try {
      await blockUser.mutateAsync(userId);
      toast.success('User blocked');
    } catch (error) {
      toast.error('Failed to block user');
    }
  };

  return (
    <NoirCard>
      <h3 className="text-xl font-black mb-4">Friends & Connections</h3>

      <div className="mb-4">
        <div className="flex gap-2">
          <Input
            value={principalInput}
            onChange={(e) => setPrincipalInput(e.target.value)}
            placeholder="Enter Principal ID to add friend"
            className="border-2 border-foreground font-bold"
          />
          <Button onClick={handleAddFriend} disabled={addFriend.isPending} className="font-bold">
            <UserPlus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Tabs defaultValue="friends" className="w-full">
        <TabsList className="grid w-full grid-cols-2 border-2 border-foreground">
          <TabsTrigger value="friends" className="font-bold data-[state=active]:bg-foreground data-[state=active]:text-background">
            Friends ({friends?.length || 0})
          </TabsTrigger>
          <TabsTrigger value="blocked" className="font-bold data-[state=active]:bg-foreground data-[state=active]:text-background">
            Blocked
          </TabsTrigger>
        </TabsList>

        <TabsContent value="friends" className="space-y-2 mt-4">
          {!friends || friends.length === 0 ? (
            <p className="text-muted-foreground font-bold text-center py-4">No friends yet</p>
          ) : (
            friends.map((friend, i) => (
              <div key={i} className="border border-border p-3 flex items-center justify-between">
                <div>
                  <p className="font-mono text-sm font-bold">{friend.toString().slice(0, 20)}...</p>
                  <p className="text-xs text-muted-foreground font-bold">Online</p>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => handleUnfollow(friend)} variant="outline" size="sm" className="font-bold">
                    Unfollow
                  </Button>
                  <Button onClick={() => handleBlock(friend)} variant="destructive" size="sm" className="font-bold">
                    Block
                  </Button>
                </div>
              </div>
            ))
          )}
        </TabsContent>

        <TabsContent value="blocked" className="mt-4">
          <p className="text-muted-foreground font-bold text-center py-4">No blocked users</p>
        </TabsContent>
      </Tabs>
    </NoirCard>
  );
}
