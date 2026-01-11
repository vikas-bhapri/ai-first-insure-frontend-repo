import React, { useState, useEffect, useRef } from 'react';
import './FraudAgentChat.css';

const FraudAgentChat = ({ isOpen, onClose }) => {
  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [fraudAnalysis, setFraudAnalysis] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && !sessionId) {
      createSession();
    }
  }, [isOpen]);

  const createSession = async () => {
    try {
      // Get JWT token from localStorage (same as quote agent)
      const token = localStorage.getItem('access_token');
      if (!token) {
        setMessages([{
          role: 'assistant',
          content: 'Please login to use the fraud detection agent.'
        }]);
        return;
      }

      // Get user info
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;

      const response = await fetch('http://localhost:5002/api/fraud-agent/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user?.username || 'siu_analyst',
          jwt_token: token
        })
      });

      const data = await response.json();
      setSessionId(data.session_id);
      
      // Add welcome message
      setMessages([{
        role: 'assistant',
        content: 'Hello! I\'m your fraud detection assistant. Please provide a claim number to analyze, or ask me about fraud detection rules and patterns.'
      }]);
    } catch (error) {
      console.error('Error creating session:', error);
      setMessages([{
        role: 'assistant',
        content: 'Error connecting to fraud detection service. Please try again.'
      }]);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || !sessionId || loading) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5002/api/fraud-agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          message: input
        })
      });

      const data = await response.json();
      
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: data.response 
      }]);
      
      if (data.fraud_analysis) {
        setFraudAnalysis(data.fraud_analysis);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.'
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const getRiskLevelClass = (riskLevel) => {
    if (!riskLevel) return '';
    const level = riskLevel.toLowerCase();
    if (level.includes('high')) return 'high-risk';
    if (level.includes('medium')) return 'medium-risk';
    if (level.includes('low')) return 'low-risk';
    return 'no-risk';
  };

  if (!isOpen) return null;

  return (
    <div className="fraud-agent-overlay">
      <div className="fraud-agent-container">
        <div className="fraud-agent-header">
          <div className="header-title">
            <span className="header-icon">🔍</span>
            <h3>Fraud Detection Agent</h3>
          </div>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        {fraudAnalysis?.fraud_score !== null && fraudAnalysis?.fraud_score !== undefined && (
          <div className="fraud-summary-panel">
            <div className={`fraud-score-display ${getRiskLevelClass(fraudAnalysis.risk_level)}`}>
              <div className="score-main">
                <span className="score-label">Fraud Score</span>
                <span className="score-value">{fraudAnalysis.fraud_score.toFixed(2)}</span>
              </div>
              <div className="risk-badge">
                <span className="risk-label">Risk Level:</span>
                <span className="risk-value">{fraudAnalysis.risk_level}</span>
              </div>
            </div>
            
            <div className="fraud-stats">
              <div className="stat-item">
                <span className="stat-icon">⚠️</span>
                <div className="stat-content">
                  <span className="stat-label">Flagged Rules</span>
                  <span className="stat-value">{fraudAnalysis.flagged_rules_count || 0}</span>
                </div>
              </div>
              <div className="stat-item">
                <span className="stat-icon">🔍</span>
                <div className="stat-content">
                  <span className="stat-label">Patterns</span>
                  <span className="stat-value">{fraudAnalysis.suspicious_patterns?.length || 0}</span>
                </div>
              </div>
            </div>

            {fraudAnalysis.claim_number && (
              <div className="fraud-claim-info">
                <span className="claim-label">Analyzing:</span>
                <span className="claim-number">{fraudAnalysis.claim_number}</span>
              </div>
            )}
          </div>
        )}

        <div className="fraud-messages-container">
          {messages.map((msg, idx) => (
            <div key={idx} className={`fraud-message ${msg.role}`}>
              <div className="message-avatar">
                {msg.role === 'user' ? '👤' : '🤖'}
              </div>
              <div className="message-bubble">
                <div className="message-content">{msg.content}</div>
                <div className="message-time">
                  {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))}
          {loading && (
            <div className="fraud-message assistant">
              <div className="message-avatar">🤖</div>
              <div className="message-bubble">
                <div className="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="fraud-input-container">
          <textarea
            className="fraud-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Enter claim number or ask about fraud detection..."
            rows="2"
            disabled={loading}
          />
          <button 
            className="send-btn" 
            onClick={sendMessage}
            disabled={loading || !input.trim()}
          >
            {loading ? '...' : '→'}
          </button>
        </div>

        <div className="fraud-quick-actions">
          <button className="quick-action-btn" onClick={() => setInput('What fraud rules do you check?')}>
            📋 View Rules
          </button>
          <button className="quick-action-btn" onClick={() => setInput('How do you calculate fraud scores?')}>
            📊 Scoring Info
          </button>
        </div>
      </div>
    </div>
  );
};

export default FraudAgentChat;
