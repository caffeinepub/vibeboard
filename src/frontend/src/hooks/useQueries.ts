import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, GameId, SessionId, RoomId, UserId, GameSession, Message, Variant_dating_interest_secret_general } from '../backend';
import { Principal } from '@dfinity/principal';

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useSearchProfiles() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (searchTerm: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.searchProfiles(searchTerm);
    },
  });
}

export function useGetFriends() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<UserId[]>({
    queryKey: ['friends'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getFriends();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useAddFriend() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (friend: UserId) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addFriend(friend);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friends'] });
    },
  });
}

export function useUnfollowUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (user: UserId) => {
      if (!actor) throw new Error('Actor not available');
      return actor.unfollowUser(user);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friends'] });
    },
  });
}

export function useBlockUser() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (user: UserId) => {
      if (!actor) throw new Error('Actor not available');
      return actor.blockUser(user);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friends'] });
    },
  });
}

export function useJoinMatchmaking() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (gameId: GameId) => {
      if (!actor) throw new Error('Actor not available');
      return actor.joinMatchmaking(gameId);
    },
  });
}

export function useLeaveMatchmaking() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (gameId: GameId) => {
      if (!actor) throw new Error('Actor not available');
      return actor.leaveMatchmaking(gameId);
    },
  });
}

export function useCreateGameSession() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({ gameId, participants }: { gameId: GameId; participants: UserId[] }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createGameSession(gameId, participants);
    },
  });
}

export function useGetGameSession(sessionId: SessionId | undefined) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<GameSession | null>({
    queryKey: ['gameSession', sessionId?.toString()],
    queryFn: async () => {
      if (!actor || !sessionId) return null;
      return actor.getGameSession(sessionId);
    },
    enabled: !!actor && !actorFetching && !!sessionId,
    refetchInterval: 3000,
  });
}

export function useUpdateSessionState() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ sessionId, state }: { sessionId: SessionId; state: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateSessionState(sessionId, state);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['gameSession', variables.sessionId.toString()] });
    },
  });
}

export function useAddMove() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ sessionId, move }: { sessionId: SessionId; move: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addMove(sessionId, move);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['gameSession', variables.sessionId.toString()] });
    },
  });
}

export function usePostSessionMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ sessionId, content }: { sessionId: SessionId; content: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.postSessionMessage(sessionId, content);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['gameSession', variables.sessionId.toString()] });
    },
  });
}

export function useCreateChatRoom() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (roomType: Variant_dating_interest_secret_general) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createChatRoom(roomType);
    },
  });
}

export function useJoinChatRoom() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (roomId: RoomId) => {
      if (!actor) throw new Error('Actor not available');
      return actor.joinChatRoom(roomId);
    },
  });
}

export function useGetChatRoomMessages(roomId: RoomId | undefined, offset: number, limit: number) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Message[]>({
    queryKey: ['roomMessages', roomId?.toString(), offset, limit],
    queryFn: async () => {
      if (!actor || !roomId) return [];
      return actor.getChatRoomMessages(roomId, BigInt(offset), BigInt(limit));
    },
    enabled: !!actor && !actorFetching && !!roomId,
    refetchInterval: 5000,
  });
}

export function usePostMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ roomId, content }: { roomId: RoomId; content: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.postMessage(roomId, content);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['roomMessages', variables.roomId.toString()] });
    },
  });
}

export function useReactToMessage() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ roomId, messageIndex, reaction }: { roomId: RoomId; messageIndex: number; reaction: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.reactToMessage(roomId, BigInt(messageIndex), reaction);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['roomMessages', variables.roomId.toString()] });
    },
  });
}

export function useInviteToSecretRoom() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({ roomId, user }: { roomId: RoomId; user: UserId }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.inviteToSecretRoom(roomId, user);
    },
  });
}
