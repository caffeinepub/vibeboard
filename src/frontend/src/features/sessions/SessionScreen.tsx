import { useState } from 'react';
import { useParams } from '@tanstack/react-router';
import { useGetGameSession, useAddMove, useUpdateSessionState } from '../../hooks/useQueries';
import { GAMES } from '../games/gameCatalog';
import NoirCard from '../../components/layout/NoirCard';
import SessionChatPanel from './SessionChatPanel';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { RefreshCw } from 'lucide-react';

export default function SessionScreen() {
  const { sessionId } = useParams({ from: '/session/$sessionId' });
  const { data: session, isLoading, refetch } = useGetGameSession(BigInt(sessionId));
  const addMove = useAddMove();
  const updateState = useUpdateSessionState();
  const [moveInput, setMoveInput] = useState('');

  const game = session ? GAMES.find(g => g.id === Number(session.gameId)) : null;

  const handleAddMove = async () => {
    if (!moveInput.trim()) return;

    try {
      await addMove.mutateAsync({
        sessionId: BigInt(sessionId),
        move: moveInput.trim(),
      });
      setMoveInput('');
      toast.success('Move submitted');
    } catch (error) {
      toast.error('Failed to submit move');
    }
  };

  const handleUpdateState = async (newState: string) => {
    try {
      await updateState.mutateAsync({
        sessionId: BigInt(sessionId),
        state: newState,
      });
      toast.success('State updated');
    } catch (error) {
      toast.error('Failed to update state');
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-foreground border-t-transparent" />
          <p className="mt-2 font-bold">Loading session...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="container mx-auto px-4 py-8">
        <NoirCard>
          <p className="font-bold text-center">Session not found</p>
        </NoirCard>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black">{game?.name || 'Game Session'}</h2>
          <p className="text-muted-foreground font-bold">Session #{sessionId}</p>
        </div>
        <Button onClick={() => refetch()} variant="outline" size="icon">
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <NoirCard>
            <h3 className="text-xl font-black mb-3">Game State</h3>
            <p className="font-bold mb-4">Status: {session.state}</p>
            <div className="flex gap-2">
              <Button onClick={() => handleUpdateState('in-progress')} variant="outline" className="font-bold">
                Start Game
              </Button>
              <Button onClick={() => handleUpdateState('completed')} variant="outline" className="font-bold">
                End Game
              </Button>
            </div>
          </NoirCard>

          <NoirCard>
            <h3 className="text-xl font-black mb-3">Players</h3>
            <div className="space-y-2">
              {session.participants.map((p, i) => (
                <div key={i} className="font-bold text-sm border border-border p-2">
                  Player {i + 1}: {p.toString().slice(0, 10)}...
                </div>
              ))}
            </div>
          </NoirCard>

          <NoirCard>
            <h3 className="text-xl font-black mb-3">Move Log</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {session.moves.length === 0 ? (
                <p className="text-muted-foreground font-bold text-sm">No moves yet</p>
              ) : (
                session.moves.map((move, i) => (
                  <div key={i} className="border border-border p-2 text-sm font-bold">
                    Move {i + 1}: {move}
                  </div>
                ))
              )}
            </div>
            <div className="mt-4 flex gap-2">
              <Input
                value={moveInput}
                onChange={(e) => setMoveInput(e.target.value)}
                placeholder="Enter your move"
                className="border-2 border-foreground font-bold"
                onKeyDown={(e) => e.key === 'Enter' && handleAddMove()}
              />
              <Button onClick={handleAddMove} disabled={addMove.isPending} className="font-bold">
                Submit
              </Button>
            </div>
          </NoirCard>
        </div>

        <div className="lg:col-span-1">
          <SessionChatPanel sessionId={BigInt(sessionId)} />
        </div>
      </div>
    </div>
  );
}
