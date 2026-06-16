let WebSocket;
try {
  WebSocket = require('ws');
} catch (e) {
  console.warn('Optional dependency "ws" not installed. WebSocket server disabled.');
}

const setupWebSocket = (server) => {
  if (!WebSocket) return;

  const wss = new WebSocket.Server({ server });

  wss.on('connection', (ws) => {
    console.log('Client connected to AI Advisor');

    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message);
        console.log('Received:', data);

        // Simple echo logic / simulation
        if (data.type === 'message') {
          const response = getAIResponse(data.text);
          
          // Simulate delay
          setTimeout(() => {
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ 
                type: 'response', 
                text: response 
              }));
            }
          }, 1000);
        }
      } catch (e) {
        console.error('WS Error:', e);
      }
    });

    ws.on('close', () => {
      console.log('Client disconnected');
    });
  });

  console.log('WebSocket server initialized');
};

const getAIResponse = (query) => {
  const lower = query.toLowerCase();
  if (lower.includes('hplc')) {
    return "For HPLC, I recommend our Alliance iS HPLC System. It's designed for simplicity and efficiency.";
  }
  if (lower.includes('column')) {
    return "We have a wide range of columns. Are you looking for reversed-phase, HILIC, or SEC columns?";
  }
  return `I received your query: "${query}". As an AI, I can help you search our catalog. Try asking about 'HPLC' or 'columns'.`;
};

module.exports = setupWebSocket;
