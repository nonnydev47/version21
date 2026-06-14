import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export async function getSocket(): Promise<Socket> {
  if (!socket) {
    // hit the App Router API to spin up server
    await fetch('/api/socket');
    socket = io({
      path: '/api/socket', // match server path
    });
  }
  return socket;
}
