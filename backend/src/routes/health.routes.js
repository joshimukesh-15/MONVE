export function handleHealthCheck(res) {
  const payload = JSON.stringify({
    status: 'ok',
    service: 'monve-backend',
    timestamp: new Date().toISOString(),
  });
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(payload);
}
