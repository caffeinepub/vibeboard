import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useJoinMatchmaking, useCreateGameSession } from '../../hooks/useQueries';
import { GAMES } from './gameCatalog';
import NoirCard from '../../components/layout/NoirCard';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export default function GamesScreen() {
  const { identity } = useInternetIdentity();
  const navigate = useNavigate();
  const joinMatchmaking = useJoinMatchmaking();
  const createSession = useCreateGameSession();
  const [searchingGame, setSearchingGame] = useState<number | null>(null);

  const isAuthenticated = !!identity;

  const handleMatchmaking = async (gameId: number) => {
    if (!isAuthenticated) {
      toast.error('Please login to play');
      return;
    }

    try {
      setSearchingGame(gameId);
      await joinMatchmaking.mutateAsync(BigInt(gameId));
      toast.success('Searching for opponent...');
      
      setTimeout(async () => {
        try {
          const sessionId = await createSession.mutateAsync({
            gameId: BigInt(gameId),
            participants: [identity!.getPrincipal()],
          });
          toast.success('Match found!');
          navigate({ to: '/session/$sessionId', params: { sessionId: sessionId.toString() } });
        } catch (error) {
          toast.error('Failed to create session');
        } finally {
          setSearchingGame(null);
        }
      }, 2000);
    } catch (error) {
      toast.error('Failed to join matchmaking');
      setSearchingGame(null);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h2 className="text-3xl font-black mb-2">GAME VAULT</h2>
        <p className="text-muted-foreground font-bold">Choose your game and find an opponent</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {GAMES.map((game) => (
          <NoirCard key={game.id}>
            <div className="flex flex-col gap-3">
              <div className="text-4xl">{game.icon}</div>
              <div>
                <h3 className="text-xl font-black">{game.name}</h3>
                <p className="text-sm text-muted-foreground font-bold">{game.description}</p>
              </div>
              <Button
                onClick={() => handleMatchmaking(game.id)}
                disabled={!isAuthenticated || searchingGame === game.id}
                className="w-full font-bold"
              >
                {searchingGame === game.id ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Searching...
                  </>
                ) : (
                  'Find Match'
                )}
              </Button>
            </div>
          </NoirCard>
        ))}
      </div>

      {!isAuthenticated && (
        <div className="mt-8 text-center">
          <NoirCard className="inline-block">
            <p className="font-bold">🔒 Login to start playing games</p>
          </NoirCard>
        </div>
      )}
    </div>
  );
}
