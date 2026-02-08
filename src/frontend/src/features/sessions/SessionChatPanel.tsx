import { useState } from 'react';
import { useGetGameSession, usePostSessionMessage } from '../../hooks/useQueries';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import NoirCard from '../../components/layout/NoirCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';
import type { SessionId } from '../../backend';

interface SessionChatPanelProps {
  sessionId: SessionId;
}

export default function SessionChatPanel({ sessionId }: SessionChatPanelProps) {
  const { identity } = useInternetIdentity();
  const { data: session } = useGetGameSession(sessionId);
  const postMessage = usePostSessionMessage();
  const [message, setMessage] = useState('');

  const isAuthenticated = !!identity;

  const handleSend = async () => {
    if (!message.trim() || !isAuthenticated) return;

    try {
      await postMessage.mutateAsync({
        sessionId,
        content: message.trim(),
      });
      setMessage('');
    } catch (error) {
      toast.error('Failed to send message');
    }
  };

  return (
    <NoirCard className="h-full flex flex-col">
      <h3 className="text-xl font-black mb-3">Session Chat</h3>
      
      <ScrollArea className="flex-1 mb-4 h-96 border border-border p-2">
        {!session?.chat || session.chat.length === 0 ? (
          <p className="text-muted-foreground font-bold text-sm">No messages yet</p>
        ) : (
          <div className="space-y-2">
            {session.chat.map((msg, i) => (
              <div key={i} className="border border-border p-2">
                <p className="text-xs font-bold text-muted-foreground mb-1">
                  {msg.sender.toString().slice(0, 8)}...
                </p>
                <p className="font-bold text-sm">{msg.content}</p>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      {isAuthenticated ? (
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
      ) : (
        <p className="text-sm font-bold text-muted-foreground text-center">Login to chat</p>
      )}
    </NoirCard>
  );
}
