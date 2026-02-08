import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useCreateChatRoom } from '../../hooks/useQueries';
import { PUBLIC_ROOMS, ROOM_CATEGORIES } from './roomCatalog';
import NoirCard from '../../components/layout/NoirCard';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { Variant_dating_interest_secret_general } from '../../backend';

export default function SpaceScreen() {
  const { identity } = useInternetIdentity();
  const navigate = useNavigate();
  const createRoom = useCreateChatRoom();
  const [activeCategory, setActiveCategory] = useState('general');

  const isAuthenticated = !!identity;

  const handleRoomClick = (roomId: number) => {
    navigate({ to: '/space/room/$roomId', params: { roomId: roomId.toString() } });
  };

  const handleCreateSecretSpace = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to create a Secret Space');
      return;
    }

    try {
      const roomId = await createRoom.mutateAsync(Variant_dating_interest_secret_general.secret);
      toast.success('Secret Space created!');
      navigate({ to: '/space/room/$roomId', params: { roomId: roomId.toString() } });
    } catch (error) {
      toast.error('Failed to create Secret Space');
    }
  };

  const filteredRooms = PUBLIC_ROOMS.filter(room => room.category === activeCategory);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h2 className="text-3xl font-black mb-2">THE SPACE</h2>
        <p className="text-muted-foreground font-bold">Connect, chat, and vibe with the community</p>
      </div>

      <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full">
        <TabsList className="grid w-full grid-cols-4 border-2 border-foreground mb-6">
          {ROOM_CATEGORIES.map((cat) => (
            <TabsTrigger
              key={cat.id}
              value={cat.id}
              className="font-bold data-[state=active]:bg-foreground data-[state=active]:text-background"
            >
              <span className="mr-2">{cat.icon}</span>
              {cat.name}
            </TabsTrigger>
          ))}
        </TabsList>

        {ROOM_CATEGORIES.map((cat) => (
          <TabsContent key={cat.id} value={cat.id} className="space-y-4">
            {cat.id === 'secret' ? (
              <div className="space-y-4">
                <NoirCard>
                  <div className="text-center py-8">
                    <p className="text-xl font-black mb-4">🔒 Secret Spaces</p>
                    <p className="text-muted-foreground font-bold mb-6">
                      Create private rooms and invite your friends
                    </p>
                    <Button
                      onClick={handleCreateSecretSpace}
                      disabled={!isAuthenticated || createRoom.isPending}
                      className="font-bold"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Create Secret Space
                    </Button>
                  </div>
                </NoirCard>
                {!isAuthenticated && (
                  <NoirCard>
                    <p className="text-center font-bold">Login to create Secret Spaces</p>
                  </NoirCard>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredRooms.map((room) => (
                  <NoirCard key={room.id} onClick={() => handleRoomClick(room.id)}>
                    <h3 className="text-xl font-black mb-2">{room.name}</h3>
                    <p className="text-sm text-muted-foreground font-bold mb-3">{room.description}</p>
                    {room.requiresAgeVerification && (
                      <div className="text-xs font-bold text-muted-foreground">⚠️ Age verification required</div>
                    )}
                  </NoirCard>
                ))}
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
