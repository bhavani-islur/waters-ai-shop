import React, { useState, useEffect, useRef } from 'react';
import './AIProductAdvisor.css';

const AIProductAdvisor = () => {
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('ai_chat_history');
    return saved ? JSON.parse(saved) : [{
      id: 1,
      text: "Hello! I'm your Waters AI Assistant. How can I help you find the right equipment today?",
      sender: 'bot'
    }];
  });
  const [inputValue, setInputValue] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const messagesEndRef = useRef(null);
  const ws = useRef(null);

  // Initialize WebSocket
  useEffect(() => {
    // Connect to WebSocket Server
    const socket = new WebSocket('ws://localhost:5000');

    socket.onopen = () => {
      console.log('Connected to AI Assistant');
      setIsConnected(true);
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        const botMsg = {
          id: Date.now(),
          text: data.text || data.message,
          sender: 'bot'
        };
        setMessages(prev => [...prev, botMsg]);
      } catch (e) {
        console.error('Error parsing message:', e);
      }
    };

    socket.onclose = () => {
      console.log('Disconnected from AI Assistant');
      setIsConnected(false);
    };

    ws.current = socket;

    return () => {
      socket.close();
    };
  }, []);

  // Save to localStorage
  useEffect(() => {
    const recentMessages = messages.slice(-20);
    localStorage.setItem('ai_chat_history', JSON.stringify(recentMessages));
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const userMsg = {
      id: Date.now(),
      text: inputValue,
      sender: 'user'
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');

    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ type: 'message', text: inputValue }));
    } else {
      // Fallback if WS is offline
      setTimeout(() => {
        const botMsg = {
          id: Date.now() + 1,
          text: getSimulatedResponse(inputValue),
          sender: 'bot'
        };
        setMessages(prev => [...prev, botMsg]);
      }, 1000);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSend();
  };

  const getSimulatedResponse = (query) => {
    const lower = query.toLowerCase();
    if (lower.includes('hplc') || lower.includes('chromatography')) {
      return "For HPLC, I recommend our Alliance iS HPLC System. It's designed for simplicity and efficiency. Would you like to see specifications or pricing?";
    }
    if (lower.includes('column')) {
      return "We have a wide range of columns. Are you looking for reversed-phase, HILIC, or SEC columns?";
    }
    if (lower.includes('price') || lower.includes('cost')) {
      return "Please visit the product page for the most up-to-date pricing, or I can add a quote request to your dashboard.";
    }
    return "That's an interesting requirement. Based on your past orders, I think the ACQUITY UPLC system might be a good fit. Shall I compare it with other models?";
  };

  const clearHistory = () => {
    if (window.confirm('Clear chat history?')) {
      setMessages([{
        id: Date.now(),
        text: "History cleared. How can I help you now?",
        sender: 'bot'
      }]);
    }
  };

  return (
    <div className="ai-advisor">
      <div className="ai-advisor-header">
        <h1>AI Product Advisor</h1>
        <div className={`connection-status ${isConnected ? 'online' : 'offline'}`}>
          {isConnected ? '● Online' : '○ Offline (Simulated)'}
        </div>
        <p>Describe your research needs and get tailored recommendations.</p>
        <button onClick={clearHistory} className="clear-history-btn">Clear History</button>
      </div>
      
      <div className="chat-interface">
        <div className="chat-messages">
          {messages.map((msg) => (
            <div key={msg.id} className={`message ${msg.sender}`}>
              {msg.text}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        
        <div className="chat-input-area">
          <input 
            type="text" 
            placeholder="e.g., I need an HPLC system for protein analysis..." 
            className="chat-input"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <button onClick={handleSend} className="send-btn">Send</button>
        </div>
      </div>
    </div>
  );
};

export default AIProductAdvisor;
