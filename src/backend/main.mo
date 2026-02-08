import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  type UserId = Principal;
  type GameId = Nat;
  type SessionId = Nat;
  type RoomId = Nat;

  public type FriendshipStatus = {
    #pending : UserId;
    #accepted;
    #blocked;
  };

  public type UserProfile = {
    displayName : Text;
    status : Text;
  };

  public type Message = {
    sender : UserId;
    content : Text;
    timestamp : Time.Time;
    reactions : [Text];
  };

  public type GameSession = {
    gameId : GameId;
    participants : [UserId];
    state : Text;
    moves : [Text];
    chat : [Message];
  };

  public type ChatRoom = {
    roomId : RoomId;
    roomType : { #general; #dating; #interest; #secret };
    messages : [Message];
    members : [UserId];
  };

  var nextIdCounter : Nat = 1;

  func newId() : Nat {
    let id = nextIdCounter;
    nextIdCounter += 1;
    id;
  };

  let profiles = Map.empty<UserId, UserProfile>();
  let friendships = Map.empty<UserId, Map.Map<UserId, FriendshipStatus>>();
  let gameSessions = Map.empty<SessionId, GameSession>();
  let chatRooms = Map.empty<RoomId, ChatRoom>();
  var matchmakingQueue = Map.empty<GameId, [UserId]>();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    profiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    profiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    profiles.add(caller, profile);
  };

  public query ({ caller }) func searchProfiles(searchTerm : Text) : async [UserProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can search profiles");
    };

    let results = profiles.values().toArray().filter(
      func(profile : UserProfile) : Bool {
        profile.displayName.contains(#text searchTerm);
      }
    );
    results;
  };

  public query ({ caller }) func getFriends() : async [UserId] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view friends");
    };

    switch (friendships.get(caller)) {
      case (null) { [] };
      case (?friends) {
        let accepted = friends.entries().toArray().filter(
          func((_, status) : (UserId, FriendshipStatus)) : Bool {
            switch (status) {
              case (#accepted) { true };
              case (_) { false };
            };
          }
        );
        accepted.map<(UserId, FriendshipStatus), UserId>(func((id, _)) { id });
      };
    };
  };

  public shared ({ caller }) func addFriend(friend : UserId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add friends");
    };
    if (Principal.equal(caller, friend)) {
      Runtime.trap("Cannot be friends with yourself");
    };

    switch (friendships.get(caller)) {
      case (null) {
        let newFriends = Map.empty<UserId, FriendshipStatus>();
        newFriends.add(friend, #pending(friend));
        friendships.add(caller, newFriends);
      };
      case (?friends) {
        friends.add(friend, #pending(friend));
      };
    };
  };

  public shared ({ caller }) func acceptFriendRequest(from : UserId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can accept friend requests");
    };

    switch (friendships.get(caller)) {
      case (null) { Runtime.trap("No friend requests found") };
      case (?friends) {
        switch (friends.get(from)) {
          case (?status) {
            switch (status) {
              case (#pending(target)) {
                if (Principal.equal(target, caller)) {
                  friends.add(from, #accepted);
                } else {
                  Runtime.trap("Not a valid friend request");
                };
              };
              case (_) { Runtime.trap("Not a pending friend request") };
            };
          };
          case (null) { Runtime.trap("No friend request from this user") };
        };
      };
    };
  };

  public shared ({ caller }) func blockUser(user : UserId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can block users");
    };

    switch (friendships.get(caller)) {
      case (null) {
        let newFriends = Map.empty<UserId, FriendshipStatus>();
        newFriends.add(user, #blocked);
        friendships.add(caller, newFriends);
      };
      case (?friends) {
        friends.add(user, #blocked);
      };
    };
  };

  public shared ({ caller }) func unfollowUser(user : UserId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can unfollow users");
    };

    switch (friendships.get(caller)) {
      case (null) { Runtime.trap("No friendship record found") };
      case (?friends) {
        friends.remove(user);
      };
    };
  };

  public shared ({ caller }) func joinMatchmaking(gameId : GameId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can join matchmaking");
    };

    let queue = switch (matchmakingQueue.get(gameId)) {
      case (null) { [] };
      case (?q) { q };
    };

    let updatedQueue = queue.concat([caller]);
    matchmakingQueue.add(gameId, updatedQueue);
  };

  public shared ({ caller }) func leaveMatchmaking(gameId : GameId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can leave matchmaking");
    };

    switch (matchmakingQueue.get(gameId)) {
      case (null) { };
      case (?queue) {
        let updatedQueue = queue.filter(func(u) { not Principal.equal(u, caller) });
        matchmakingQueue.add(gameId, updatedQueue);
      };
    };
  };

  public shared ({ caller }) func createGameSession(gameId : GameId, participants : [UserId]) : async SessionId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create game sessions");
    };

    let isParticipant = participants.find(func(p) { Principal.equal(p, caller) });
    switch (isParticipant) {
      case (null) { Runtime.trap("Creator must be a participant") };
      case (_) { };
    };

    let sessionId = newId();
    let newSession : GameSession = {
      gameId;
      participants;
      state = "initialized";
      moves = [];
      chat = [];
    };
    gameSessions.add(sessionId, newSession);
    sessionId;
  };

  public query ({ caller }) func getGameSession(sessionId : SessionId) : async ?GameSession {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view game sessions");
    };

    switch (gameSessions.get(sessionId)) {
      case (null) { null };
      case (?session) {
        if (not isParticipant(session, caller)) {
          Runtime.trap("Unauthorized: Not a participant in this session");
        };
        ?session;
      };
    };
  };

  public shared ({ caller }) func updateSessionState(sessionId : SessionId, state : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update session state");
    };

    switch (gameSessions.get(sessionId)) {
      case (null) { Runtime.trap("Session does not exist") };
      case (?session) {
        if (not isParticipant(session, caller)) {
          Runtime.trap("Unauthorized: Not a participant in this session");
        };
        let updatedSession = { session with state };
        gameSessions.add(sessionId, updatedSession);
      };
    };
  };

  public shared ({ caller }) func addMove(sessionId : SessionId, move : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add moves");
    };

    switch (gameSessions.get(sessionId)) {
      case (null) { Runtime.trap("Session does not exist") };
      case (?session) {
        if (not isParticipant(session, caller)) {
          Runtime.trap("Unauthorized: Not a participant in this session");
        };
        let updatedMoves = session.moves.concat([move]);
        let updatedSession = { session with moves = updatedMoves };
        gameSessions.add(sessionId, updatedSession);
      };
    };
  };

  public shared ({ caller }) func postSessionMessage(sessionId : SessionId, content : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can post session messages");
    };

    switch (gameSessions.get(sessionId)) {
      case (null) { Runtime.trap("Session does not exist") };
      case (?session) {
        if (not isParticipant(session, caller)) {
          Runtime.trap("Unauthorized: Not a participant in this session");
        };

        if (isBlockedInSession(session, caller)) {
          Runtime.trap("Cannot post message: blocking rules violated");
        };

        let newMessage : Message = {
          sender = caller;
          content;
          timestamp = Time.now();
          reactions = [];
        };
        let updatedChat = session.chat.concat([newMessage]);
        let updatedSession = { session with chat = updatedChat };
        gameSessions.add(sessionId, updatedSession);
      };
    };
  };

  public shared ({ caller }) func createChatRoom(roomType : { #general; #dating; #interest; #secret }) : async RoomId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create chat rooms");
    };

    let roomId = newId();
    let newRoom : ChatRoom = {
      roomId;
      roomType;
      messages = [];
      members = [caller];
    };
    chatRooms.add(roomId, newRoom);
    roomId;
  };

  public shared ({ caller }) func joinChatRoom(roomId : RoomId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can join chat rooms");
    };

    switch (chatRooms.get(roomId)) {
      case (null) { Runtime.trap("Room does not exist") };
      case (?room) {
        switch (room.roomType) {
          case (#secret) {
            if (not isRoomMember(room, caller)) {
              Runtime.trap("Unauthorized: Secret room requires invitation");
            };
          };
          case (_) {
            if (not isRoomMember(room, caller)) {
              let updatedMembers = room.members.concat([caller]);
              let updatedRoom = { room with members = updatedMembers };
              chatRooms.add(roomId, updatedRoom);
            };
          };
        };
      };
    };
  };

  public query ({ caller }) func getChatRoomMessages(roomId : RoomId, offset : Nat, limit : Nat) : async [Message] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view messages");
    };

    switch (chatRooms.get(roomId)) {
      case (null) { Runtime.trap("Room does not exist") };
      case (?room) {
        if (not isRoomMember(room, caller)) {
          Runtime.trap("Unauthorized: Not a member of this room");
        };

        let messages = room.messages;
        let start = Nat.min(offset, messages.size());
        let end = Nat.min(start + limit, messages.size());

        if (start >= messages.size()) {
          return [];
        };

        Array.tabulate<Message>(end - start, func(i) { messages[start + i] });
      };
    };
  };

  public shared ({ caller }) func postMessage(roomId : RoomId, content : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can post messages");
    };

    switch (chatRooms.get(roomId)) {
      case (null) { Runtime.trap("Room does not exist") };
      case (?room) {
        if (not isRoomMember(room, caller)) {
          Runtime.trap("Unauthorized: Not a member of this room");
        };

        let newMessage : Message = {
          sender = caller;
          content;
          timestamp = Time.now();
          reactions = [];
        };
        let updatedMessages = room.messages.concat([newMessage]);
        let updatedRoom = { room with messages = updatedMessages };
        chatRooms.add(roomId, updatedRoom);
      };
    };
  };

  public shared ({ caller }) func reactToMessage(roomId : RoomId, messageIndex : Nat, reaction : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can react to messages");
    };

    switch (chatRooms.get(roomId)) {
      case (null) { Runtime.trap("Room does not exist") };
      case (?room) {
        if (not isRoomMember(room, caller)) {
          Runtime.trap("Unauthorized: Not a member of this room");
        };

        if (messageIndex >= room.messages.size()) {
          Runtime.trap("Message not found");
        };

        let oldMessage = room.messages[messageIndex];
        let updatedReactions = oldMessage.reactions.concat([reaction]);
        let updatedMessage = { oldMessage with reactions = updatedReactions };

        let updatedMessages = Array.tabulate(
          room.messages.size(),
          func(i : Nat) : Message {
            if (i == messageIndex) { updatedMessage } else { room.messages[i] };
          }
        );

        let updatedRoom = { room with messages = updatedMessages };
        chatRooms.add(roomId, updatedRoom);
      };
    };
  };

  public shared ({ caller }) func inviteToSecretRoom(roomId : RoomId, user : UserId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can invite to rooms");
    };

    switch (chatRooms.get(roomId)) {
      case (null) { Runtime.trap("Room does not exist") };
      case (?room) {
        if (not isRoomMember(room, caller)) {
          Runtime.trap("Unauthorized: Not a member of this room");
        };

        switch (room.roomType) {
          case (#secret) {
            if (not isRoomMember(room, user)) {
              let updatedMembers = room.members.concat([user]);
              let updatedRoom = { room with members = updatedMembers };
              chatRooms.add(roomId, updatedRoom);
            };
          };
          case (_) { Runtime.trap("Can only invite to secret rooms") };
        };
      };
    };
  };

  public shared ({ caller }) func deleteRoom(roomId : RoomId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete rooms");
    };
    chatRooms.remove(roomId);
  };

  public shared ({ caller }) func deleteSession(sessionId : SessionId) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete sessions");
    };
    gameSessions.remove(sessionId);
  };

  func isParticipant(session : GameSession, user : UserId) : Bool {
    switch (session.participants.find<UserId>(func(p) { Principal.equal(p, user) })) {
      case (null) { false };
      case (_) { true };
    };
  };

  func isRoomMember(room : ChatRoom, user : UserId) : Bool {
    switch (room.members.find<UserId>(func(m) { Principal.equal(m, user) })) {
      case (null) { false };
      case (_) { true };
    };
  };

  func isBlockedInSession(session : GameSession, user : UserId) : Bool {
    switch (friendships.get(user)) {
      case (null) { false };
      case (?userFriends) {
        let hasBlockedParticipant = session.participants.find(
          func(p : UserId) : Bool {
            if (Principal.equal(p, user)) { return false };
            switch (userFriends.get(p)) {
              case (?#blocked) { true };
              case (_) { false };
            };
          }
        );

        switch (hasBlockedParticipant) {
          case (?_) { return true };
          case (null) { };
        };

        let isBlockedByParticipant = session.participants.find(
          func(p : UserId) : Bool {
            if (Principal.equal(p, user)) { return false };
            switch (friendships.get(p)) {
              case (null) { false };
              case (?pFriends) {
                switch (pFriends.get(user)) {
                  case (?#blocked) { true };
                  case (_) { false };
                };
              };
            };
          }
        );

        switch (isBlockedByParticipant) {
          case (?_) { true };
          case (null) { false };
        };
      };
    };
  };
};
