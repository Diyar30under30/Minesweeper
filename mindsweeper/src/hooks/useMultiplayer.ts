'use client';

import { useCallback, useMemo, useState } from 'react';

export type MultiplayerMode = 'duel' | 'battle' | 'coop';
export type RoomStatus = 'waiting' | 'playing' | 'finished';

export interface RoomPlayer {
  userId: string;
  ready: boolean;
  score: number;
  elo?: number;
}

export interface MultiplayerRoom {
  id: string;
  hostId: string;
  mode: MultiplayerMode;
  status: RoomStatus;
  seed: number;
  players: RoomPlayer[];
  createdAt: string;
}

export interface MultiplayerEvent {
  type: 'join_room' | 'start_game' | 'cell_open' | 'flag_toggle' | 'game_over' | 'chat_message' | 'sync_state';
  roomId: string;
  payload: unknown;
  sentAt: number;
}

export interface MultiplayerHook {
  room: MultiplayerRoom | null;
  events: MultiplayerEvent[];
  isConnected: boolean;
  createRoom: (mode: MultiplayerMode, seed?: number) => string;
  joinRoom: (roomId: string) => void;
  onCellOpen: (cell: { row: number; col: number }) => void;
  onFlagToggle: (cell: { row: number; col: number }) => void;
  sendChat: (message: string) => void;
  leaveRoom: () => void;
}

export function useMultiplayer(userId = 'guest'): MultiplayerHook {
  const [room, setRoom] = useState<MultiplayerRoom | null>(null);
  const [events, setEvents] = useState<MultiplayerEvent[]>([]);

  const pushEvent = useCallback((event: MultiplayerEvent) => {
    setEvents(prev => [...prev, event].slice(-50));
  }, []);

  const createRoom = useCallback((mode: MultiplayerMode, seed = Math.floor(Math.random() * 1_000_000)) => {
    const id = crypto.randomUUID().slice(0, 8).toUpperCase();
    const nextRoom: MultiplayerRoom = {
      id,
      hostId: userId,
      mode,
      status: 'waiting',
      seed,
      players: [{ userId, ready: true, score: 0, elo: 1000 }],
      createdAt: new Date().toISOString(),
    };
    setRoom(nextRoom);
    pushEvent({ type: 'join_room', roomId: id, payload: { userId, mode, seed }, sentAt: Date.now() });
    return id;
  }, [pushEvent, userId]);

  const joinRoom = useCallback((roomId: string) => {
    const id = roomId.trim().toUpperCase();
    setRoom(current => {
      const nextRoom = current?.id === id
        ? current
        : { id, hostId: 'remote-host', mode: 'duel' as const, status: 'waiting' as const, seed: 42, players: [], createdAt: new Date().toISOString() };
      return {
        ...nextRoom,
        players: [...nextRoom.players.filter(p => p.userId !== userId), { userId, ready: true, score: 0, elo: 1000 }],
      };
    });
    pushEvent({ type: 'join_room', roomId: id, payload: { userId }, sentAt: Date.now() });
  }, [pushEvent, userId]);

  const emitRoomEvent = useCallback((type: MultiplayerEvent['type'], payload: unknown) => {
    if (!room) return;
    pushEvent({ type, roomId: room.id, payload, sentAt: Date.now() });
  }, [pushEvent, room]);

  const value = useMemo<MultiplayerHook>(() => ({
    room,
    events,
    isConnected: Boolean(room),
    createRoom,
    joinRoom,
    onCellOpen: cell => emitRoomEvent('cell_open', cell),
    onFlagToggle: cell => emitRoomEvent('flag_toggle', cell),
    sendChat: message => emitRoomEvent('chat_message', { message, userId }),
    leaveRoom: () => setRoom(null),
  }), [createRoom, emitRoomEvent, events, joinRoom, room, userId]);

  return value;
}

export function resolveEloChange(result: 'win' | 'loss' | 'draw') {
  if (result === 'win') return 30;
  if (result === 'loss') return -20;
  return 0;
}
