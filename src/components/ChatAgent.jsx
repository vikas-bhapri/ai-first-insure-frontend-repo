import React, { useState, useEffect, useRef } from 'react';
import {
  createAgentSession,
  sendMessageToAgent,
  deleteAgentSession,
  checkAgentHealth
} from '../services/agentService';
import './ChatAgent.css';

const ChatAgent = () => {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [sessionId, setSessionId] = useState(null);
  const [threadId, setThreadId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [completionPercentage, setCompletionPercentage] = useState(0);
  const [error, setError] = useState(null);
  const [agentStatus, setAgentStatus] = useState('connecting');
  const messagesEndRef = useRef(null);

  // Scroll to bottom when messages change
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize agent session on component mount
  useEffect(() => {
    initializeSession();
    checkServiceHealth();
    
    // Cleanup on unmount
    return () => {
      if (sessionId) {
        deleteAgentSession(sessionId).catch(console.error);
      }
    };
  }, []);

  const checkServiceHealth = async () => {
    try {
      await checkAgentHealth();
      // Don't set status here - let initializeSession handle it
      console.log('Agent service health check: OK');
    } catch (error) {
      console.error('Agent service health check failed:', error);
      setAgentStatus('offline');
      setError('Agent service is currently unavailable. Please try again later.');
    }
  };

  const initializeSession = async () => {
    try {
      setIsInitializing(true);
      setError(null);

      // Get JWT token from localStorage
      const token = localStorage.getItem('access_token');
      if (!token) {
        throw new Error('Please login to use the quote agent');
      }

      // Get user info
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : null;

      // Create agent session
      const sessionData = await createAgentSession(token, user?.username);
      setSessionId(sessionData.session_id);

      // Add welcome message
      setMessages([
        {
          role: 'assistant',
          content: 'Hello! I\'m your insurance quote assistant. I can help you create Auto or Health insurance quotes. What type of insurance are you interested in today?',
          timestamp: new Date()
        }
      ]);

      setAgentStatus('ready');
    } catch (error) {
      console.error('Failed to initialize agent session:', error);
      setError(error.message || 'Failed to start chat session');
      setAgentStatus('error');
    } finally {
      setIsInitializing(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!inputMessage.trim() || isLoading) return;
    if (!sessionId) {
      setError('Session not initialized. Please refresh the page.');
      return;
    }

    const userMessage = inputMessage.trim();
    setInputMessage('');
    setIsLoading(true);
    setError(null);

    // Add user message to chat
    const newUserMessage = {
      role: 'user',
      content: userMessage,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newUserMessage]);

    try {
      // Send message to agent
      const response = await sendMessageToAgent(sessionId, userMessage, threadId);

      // Update thread ID if provided
      if (response.thread_id) {
        setThreadId(response.thread_id);
      }

      // Update completion percentage
      if (response.completion_percentage !== undefined) {
        setCompletionPercentage(response.completion_percentage);
      }

      // Add agent response to chat
      const agentMessage = {
        role: 'assistant',
        content: response.response,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, agentMessage]);

    } catch (error) {
      console.error('Error sending message:', error);
      setError(error.message || 'Failed to send message. Please try again.');
      
      // Add error message to chat
      const errorMessage = {
        role: 'system',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  if (isInitializing) {
    return (
      <div className="chat-agent-container">
        <div className="chat-loading">
          <div className="loading-spinner"></div>
          <p>Initializing quote assistant...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-agent-container">
      <div className="chat-header">
        <div className="chat-header-content">
          <h2>💬 Quote Assistant</h2>
          <div className="chat-status">
            <span className={`status-indicator status-${agentStatus}`}></span>
            <span className="status-text">
              {agentStatus === 'ready' ? 'Ready to help' : 
               agentStatus === 'offline' ? 'Offline' : 
               agentStatus === 'error' ? 'Error' : 'Connecting...'}
            </span>
          </div>
        </div>
        {completionPercentage > 0 && (
          <div className="completion-bar-container">
            <div className="completion-bar">
              <div 
                className="completion-bar-fill" 
                style={{ width: `${completionPercentage}%` }}
              ></div>
            </div>
            <span className="completion-text">{completionPercentage}% Complete</span>
          </div>
        )}
      </div>

      {error && (
        <div className="chat-error">
          <span className="error-icon">⚠️</span>
          <span>{error}</span>
          <button onClick={() => setError(null)} className="error-close">×</button>
        </div>
      )}

      <div className="chat-messages">
        {messages.map((message, index) => (
          <div key={index} className={`message message-${message.role}`}>
            <div className="message-content">
              {message.role === 'assistant' && <span className="agent-icon">🤖</span>}
              {message.role === 'user' && <span className="user-icon">👤</span>}
              <div className="message-bubble">
                <p>{message.content}</p>
                <span className="message-time">
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="message message-assistant">
            <div className="message-content">
              <span className="agent-icon">🤖</span>
              <div className="message-bubble typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="chat-input-container" onSubmit={handleSendMessage}>
        <input
          type="text"
          className="chat-input"
          placeholder="Type your message..."
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={isLoading || agentStatus !== 'ready'}
        />
        <button 
          type="submit" 
          className="chat-send-button"
          disabled={isLoading || !inputMessage.trim() || agentStatus !== 'ready'}
        >
          {isLoading ? '...' : '📤 Send'}
        </button>
      </form>

      <div className="chat-footer">
        <p className="chat-hint">
          💡 Tip: I can help you get Auto or Health insurance quotes. Just tell me what you need!
        </p>
      </div>
    </div>
  );
};

export default ChatAgent;
