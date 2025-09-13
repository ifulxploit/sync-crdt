import { WebsocketProvider } from 'y-websocket';

export const createWebSocketProvider = (
  serverUrl: string,
  room: string,
  ydoc: any,
  options: { token?: string } = {}
): WebsocketProvider => {
  const params = options.token ? { token: options.token } : {};
  
  return new WebsocketProvider(serverUrl, room, ydoc, {
    connect: true,
    params,
  });
};