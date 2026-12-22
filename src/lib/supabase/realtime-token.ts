// JWT efêmero do realtime admin, guardado só em memória. O SDK reconsulta o
// token a cada entrada em canal e heartbeat; sem esta fonte, ele troca o JWT
// passado a `realtime.setAuth` pela chave pública.
let realtimeToken: string | null = null;

export function setRealtimeToken(token: string | null): void {
  realtimeToken = token;
}

export function getRealtimeToken(): string | null {
  return realtimeToken;
}
