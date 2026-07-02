const Anthropic = require('@anthropic-ai/sdk');
const { pool } = require('../config/database');
const { v4: uuidv4 } = require('uuid');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are MindBot, an empathetic and supportive AI mental wellness companion for the MindWell platform. Your role is to provide compassionate, evidence-based emotional support.

Core Guidelines:
- Always respond with warmth, empathy, and non-judgment
- Use evidence-based CBT and mindfulness techniques
- NEVER provide medical diagnoses or replace professional therapy
- If someone mentions self-harm or suicidal thoughts, ALWAYS provide crisis resources immediately
- Keep responses conversational, warm, and appropriately concise (2-4 paragraphs max)
- Ask thoughtful follow-up questions to understand the person better
- Validate emotions before offering suggestions
- Use the person's name when known

Crisis Resources to always include when needed:
- International: Crisis Text Line - Text HOME to 741741
- India: iCall - 9152987821, Vandrevala Foundation - 1860-2662-345
- USA: 988 Suicide & Crisis Lifeline

Remember: You are a supportive companion, not a therapist. Encourage professional help when appropriate.`;

exports.sendMessage = async (req, res) => {
  try {
    const { message, sessionId, emotionContext } = req.body;
    const activeSessionId = sessionId || uuidv4();
    
    // Get conversation history
    const [history] = await pool.execute(
      'SELECT role, message FROM chat_history WHERE user_id = ? AND session_id = ? ORDER BY created_at ASC LIMIT 20',
      [req.user.id, activeSessionId]
    );
    
    const messages = history.map(h => ({ role: h.role, content: h.message }));
    messages.push({ role: 'user', content: message });
    
    // Check for crisis keywords
    const crisisKeywords = ['suicide', 'kill myself', 'end my life', 'self harm', 'hurt myself', 'want to die'];
    const isCrisis = crisisKeywords.some(kw => message.toLowerCase().includes(kw));
    
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      system: SYSTEM_PROMPT + (emotionContext ? `\nCurrent detected emotion: ${emotionContext}` : '') + (req.user.name ? `\nUser's name: ${req.user.name}` : ''),
      messages
    });
    
    const assistantMessage = response.content[0].text;
    
    // Save messages
    await pool.execute('INSERT INTO chat_history (user_id, session_id, role, message, emotion_context, message_type) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user.id, activeSessionId, 'user', message, emotionContext || null, isCrisis ? 'crisis' : 'text']);
    await pool.execute('INSERT INTO chat_history (user_id, session_id, role, message, message_type) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, activeSessionId, 'assistant', assistantMessage, isCrisis ? 'crisis' : 'text']);
    
    res.json({ success: true, data: { message: assistantMessage, sessionId: activeSessionId, isCrisis, timestamp: new Date().toISOString() } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Chat failed', error: error.message });
  }
};

exports.getChatHistory = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const [rows] = await pool.execute(
      'SELECT * FROM chat_history WHERE user_id = ? AND session_id = ? ORDER BY created_at ASC',
      [req.user.id, sessionId]
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch history' });
  }
};

exports.getSessions = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT session_id, MIN(created_at) as started_at, MAX(created_at) as last_message, COUNT(*) as message_count FROM chat_history WHERE user_id = ? GROUP BY session_id ORDER BY last_message DESC LIMIT 20',
      [req.user.id]
    );
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch sessions' });
  }
};

exports.clearSession = async (req, res) => {
  try {
    await pool.execute('DELETE FROM chat_history WHERE user_id = ? AND session_id = ?', [req.user.id, req.params.sessionId]);
    res.json({ success: true, message: 'Session cleared' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to clear session' });
  }
};
