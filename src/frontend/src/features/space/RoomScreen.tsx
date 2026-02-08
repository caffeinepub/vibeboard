import { useState, useEffect } from 'react';
import { useParams } from '@tanstack/react-router';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useGetChatRoomMessages, usePostMessage, useJoinChatRoom } from '../../hooks/useQueries';
import { PUBLIC_ROOMS } from './roomCatalog';
import AgeVerificationDialog from './AgeVerificationDialog';
import NoirCard from '../../components/layout/NoirCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import { RefreshCw } from 'lucide-react';

export default function RoomScreen() {
  const { roomId } = useParams({ from: '/space/room/$roomId' });
  const { identity } = useInternetIdentity();
  const { data: messages, refetch } = useGetChatRoomMessages(BigInt(roomId), 0, 50);
  const postMessage = usePostMessage();
  const joinRoom = useJoinChatRoom();
  const [message, setMessage] = useState('');
  const [hasJoined, setHasJoined] = useState(false);
  const [showAgeVerification, setShowAgeVerification] = useState(false);
  const [ageVerified, setAgeVerified] = useState(false);

  const isAuthenticated = !!identity;
  const room = PUBLIC_ROOMS.find(r => r.id === Number(roomId));
  const requiresVerification = room?.requiresAgeVerification && !ageVerified;

  useEffect(() => {
    if (isAuthenticated && !hasJoined) {
      joinRoom.mutate(BigInt(roomId), {
        onSuccess: () => setHasJoined(true),
        onError: () => toast.error('Failed to join room'),
      });
    }
  }, [isAuthenticated, hasJoined, roomId]);

  useEffect(() => {
    if (room?.requiresAgeVerification && isAuthenticated && !ageVerified) {
      setShowAgeVerification(true);
    }
  }, [room, isAuthenticated, ageVerified]);

  const handleSend = async () => {
    if (!message.trim() || !isAuthenticated) return;

    if (requiresVerification) {
      toast.error('Please verify your age first');
      return;
    }

    try {
      await postMessage.mutateAsync({
        roomId: BigInt(roomId),
        content: message.trim(),
      });
      setMessage('');
    } catch (error) {
      toast.error('Failed to send message');
    }
  };

  const handleAgeVerified = () => {
    setAgeVerified(true);
    setShowAgeVerification(false);
    toast.success('Age verified. You can now participate.');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black">{room?.name || 'Chat Room'}</h2>
          <p className="text-muted-foreground font-bold">{room?.description}</p>
        </div>
        <Button onClick={() => refetch()} variant="outline" size="icon">
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      <NoirCard className="h-[calc(100vh-300px)] flex flex-col">
        <ScrollArea className="flex-1 mb-4 p-4 border border-border">
          {!messages || messages.length === 0 ? (
            <p className="text-muted-foreground font-bold text-center">No messages yet. Start the conversation!</p>
          ) : (
            <div className="space-y-3">
              {messages.map((msg, i) => (
                <div key={i} className="border border-border p-3">
                  <p className="text-xs font-bold text-muted-foreground mb-1">
                    {msg.sender.toString().slice(0, 10)}...
                  </p>
                  <p className="font-bold">{msg.content}</p>
                  {msg.reactions.length > 0 && (
                    <div className="mt-2 flex gap-1">
                      {msg.reactions.map((r, ri) => (
                        <span key={ri} className="text-sm">{r}</span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {isAuthenticated ? (
          requiresVerification ? (
            <div className="text-center py-4 border border-border">
              <p className="font-bold text-muted-foreground">Age verification required to post</p>
              <Button onClick={() => setShowAgeVerification(true)} className="mt-2 font-bold">
                Verify Age
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type a message..."
                className="border-2 border-foreground font-bold"
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              />
              <Button onClick={handleSend} disabled={postMessage.isPending} className="font-bold">
                Send
              </Button>
            </div>
          )
        ) : (
          <div className="text-center py-4 border border-border">
            <p className="font-bold text-muted-foreground">Login to participate in the conversation</p>
          </div>
        )}
      </NoirCard>

      {showAgeVerification && (
        <AgeVerificationDialog
          onVerified={handleAgeVerified}
          onCancel={() => setShowAgeVerification(false)}
        />
      )}
    </div>
  );
}
