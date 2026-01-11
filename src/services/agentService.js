/**
 * Agent Service API Client
 * Handles communication with the insurance quote agent backend
 */

// Use relative path to go through React proxy (localhost:5001) which forwards to Quote Agent (localhost:5003)
const AGENT_API_BASE_URL = process.env.REACT_APP_AGENT_API_URL || '/api/agent-proxy';

/**
 * Create a new agent session
 * @param {string} jwtToken - User's JWT authentication token
 * @param {string} userId - User ID (optional)
 * @returns {Promise<{success: boolean, session_id: string, message: string}>}
 */
export const createAgentSession = async (jwtToken, userId = null) => {
  try {
    const response = await fetch(`${AGENT_API_BASE_URL}/session`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        jwt_token: jwtToken,
        user_id: userId
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to create session');
    }

    return data;
  } catch (error) {
    console.error('Error creating agent session:', error);
    throw error;
  }
};

/**
 * Send a message to the agent
 * @param {string} sessionId - Agent session ID
 * @param {string} message - User message
 * @param {string} threadId - Optional thread ID for continuing conversation
 * @returns {Promise<{success: boolean, response: string, thread_id: string, completion_percentage: number}>}
 */
export const sendMessageToAgent = async (sessionId, message, threadId = null) => {
  try {
    const response = await fetch(`${AGENT_API_BASE_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        session_id: sessionId,
        message: message,
        thread_id: threadId
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to send message');
    }

    return data;
  } catch (error) {
    console.error('Error sending message to agent:', error);
    throw error;
  }
};

/**
 * Get session information
 * @param {string} sessionId - Agent session ID
 * @returns {Promise<Object>} Session details including completion percentage
 */
export const getSessionInfo = async (sessionId) => {
  try {
    const response = await fetch(`${AGENT_API_BASE_URL}/session/${sessionId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to get session info');
    }

    return data;
  } catch (error) {
    console.error('Error getting session info:', error);
    throw error;
  }
};

/**
 * Submit the quote
 * @param {string} sessionId - Agent session ID
 * @returns {Promise<{success: boolean, message: string}>}
 */
export const submitQuote = async (sessionId) => {
  try {
    const response = await fetch(`${AGENT_API_BASE_URL}/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        session_id: sessionId
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to submit quote');
    }

    return data;
  } catch (error) {
    console.error('Error submitting quote:', error);
    throw error;
  }
};

/**
 * Get user's existing quotes
 * @param {string} sessionId - Agent session ID
 * @returns {Promise<{success: boolean, message: string}>}
 */
export const getUserQuotes = async (sessionId) => {
  try {
    const response = await fetch(`${AGENT_API_BASE_URL}/quotes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        session_id: sessionId
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to get quotes');
    }

    return data;
  } catch (error) {
    console.error('Error getting quotes:', error);
    throw error;
  }
};

/**
 * Delete an agent session
 * @param {string} sessionId - Agent session ID
 * @returns {Promise<{success: boolean, message: string}>}
 */
export const deleteAgentSession = async (sessionId) => {
  try {
    const response = await fetch(`${AGENT_API_BASE_URL}/session/${sessionId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error || 'Failed to delete session');
    }

    return data;
  } catch (error) {
    console.error('Error deleting session:', error);
    throw error;
  }
};

/**
 * Check agent service health
 * @returns {Promise<{status: string, service: string, version: string}>}
 */
export const checkAgentHealth = async () => {
  try {
    const response = await fetch(`${AGENT_API_BASE_URL}/health`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error('Agent service is not healthy');
    }

    return data;
  } catch (error) {
    console.error('Error checking agent health:', error);
    throw error;
  }
};
