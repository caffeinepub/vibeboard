import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type UserId = Principal;
export type Time = bigint;
export type GameId = bigint;
export type RoomId = bigint;
export type SessionId = bigint;
export interface Message {
    content: string;
    sender: UserId;
    timestamp: Time;
    reactions: Array<string>;
}
export interface GameSession {
    moves: Array<string>;
    participants: Array<UserId>;
    chat: Array<Message>;
    gameId: GameId;
    state: string;
}
export interface UserProfile {
    status: string;
    displayName: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_dating_interest_secret_general {
    dating = "dating",
    interest = "interest",
    secret = "secret",
    general = "general"
}
export interface backendInterface {
    acceptFriendRequest(from: UserId): Promise<void>;
    addFriend(friend: UserId): Promise<void>;
    addMove(sessionId: SessionId, move: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    blockUser(user: UserId): Promise<void>;
    createChatRoom(roomType: Variant_dating_interest_secret_general): Promise<RoomId>;
    createGameSession(gameId: GameId, participants: Array<UserId>): Promise<SessionId>;
    deleteRoom(roomId: RoomId): Promise<void>;
    deleteSession(sessionId: SessionId): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getChatRoomMessages(roomId: RoomId, offset: bigint, limit: bigint): Promise<Array<Message>>;
    getFriends(): Promise<Array<UserId>>;
    getGameSession(sessionId: SessionId): Promise<GameSession | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    inviteToSecretRoom(roomId: RoomId, user: UserId): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    joinChatRoom(roomId: RoomId): Promise<void>;
    joinMatchmaking(gameId: GameId): Promise<void>;
    leaveMatchmaking(gameId: GameId): Promise<void>;
    postMessage(roomId: RoomId, content: string): Promise<void>;
    postSessionMessage(sessionId: SessionId, content: string): Promise<void>;
    reactToMessage(roomId: RoomId, messageIndex: bigint, reaction: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchProfiles(searchTerm: string): Promise<Array<UserProfile>>;
    unfollowUser(user: UserId): Promise<void>;
    updateSessionState(sessionId: SessionId, state: string): Promise<void>;
}
