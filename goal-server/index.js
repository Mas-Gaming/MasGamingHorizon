import http from 'node:http';
import { WebSocketServer, WebSocket } from 'ws';

const PORT = 3001;
const HOST = '127.0.0.1';
const goal = { name: 'Subscribers', current: 0, target: 100 };

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === '/goal/add') {
    const n = Math.max(1, parseInt(url.searchParams.get('amount') || '1', 10) || 1);
    goal.current = Math.min(goal.current + n, goal.target);
    broadcast();
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end(`goal ${goal.current}/${goal.target}\n`);
    return;
  }

  if (url.pathname === '/goal/reset') {
    goal.current = 0;
    broadcast();
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    res.end('goal reset\n');
    return;
  }

  res.writeHead(404);
  res.end();
});

const wss = new WebSocketServer({ server });

function broadcast() {
  const data = JSON.stringify({ type: 'goal', ...goal });
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) client.send(data);
  }
}

wss.on('connection', (ws) => {
  ws.send(JSON.stringify({ type: 'goal', ...goal })); // late joiners get the current count
});

server.listen(PORT, HOST, () => {
  console.log(`goal server running on http://${HOST}:${PORT}`);
});