import { API_BASE_URL, wsBaseUrl } from './config';

export type WsMessage =
  | { type: 'order.created'; order: unknown }
  | { type: 'order.updated'; order: unknown }
  | { type: string; [k: string]: unknown };

export function connectWs(onMessage: (msg: WsMessage) => void): WebSocket {
  const url = `${wsBaseUrl(API_BASE_URL)}/ws`;
  const ws = new WebSocket(url);

  ws.onmessage = (ev) => {
    try {
      onMessage(JSON.parse(ev.data) as WsMessage);
    } catch {
      onMessage({ type: 'ws.message', raw: ev.data } as unknown as WsMessage);
    }
  };

  ws.onopen = () => {
    ws.send('ping');
  };

  return ws;
}
