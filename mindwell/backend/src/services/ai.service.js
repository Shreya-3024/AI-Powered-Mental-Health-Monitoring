const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// ============================================================
// Emotion & Sentiment Analysis
// ============================================================
async function analyzeEmotion(text) {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1000,
    system: `You are an expert mental health AI assistant specializing in emotion detection and sentiment analysis. 
    Analyze text and return ONLY valid JSON with this exact structure:
    {
      "primary_emotion": "one of: happy|sad|angry|stressed|anxious|motivated|neutral|fearful|surprised|disgusted",
      "emotion_scores": {
        "happy": 0.0, "sad": 0.0, "angry": 0.0, "stressed": 0.0,
        "anxious": 0.0, "motivated": 0.0, "neutral": 0.0, "fearful": 0.0
      },
      "sentiment": "positive|negative|neutral",
      "sentiment_score": 0.0,
      "wellness_score": 75,
      "ai_insights": "2-3 sentence compassionate insight about the emotional state",
      "themes": ["theme1", "theme2"],
      "risk_level": "low|moderate|high|critical",
      "support_message": "A warm, empathetic message for the user"
    }
    All scores between 0.0 and 1.0. wellness_score between 0 and 100. Be empathetic and clinically aware.`,
    messages: [{ role: 'user', content: `Analyze this journal entry:\n\n"${text}"` }]
  });

  const raw = response.content[0].text.trim();
  const clean = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}

// ============================================================
// Wellness Recommendations
// ============================================================
async function generateWellnessRecommendations(context) {
  const { emotion, moodScore, stressLevel, sleepHours, recentThemes } = context;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1500,
    system: `You are a compassionate mental wellness coach AI. Generate personalized wellness recommendations.
    Return ONLY valid JSON array with 5 recommendations:
    [
      {
        "category": "meditation|exercise|sleep|nutrition|social|mindfulness|breathing|journaling",
        "title": "Short activity title",
        "description": "Detailed, actionable description (2-3 sentences)",
        "duration_minutes": 15,
        "difficulty": "easy|moderate|challenging",
        "why_recommended": "Brief explanation of why this helps for current emotional state"
      }
    ]
    Make them specific, achievable, and clinically appropriate for the emotional state.`,
    messages: [{
      role: 'user',
      content: `User context:
      - Current emotion: ${emotion}
      - Mood score: ${moodScore}/10
      - Stress level: ${stressLevel}/10
      - Sleep hours last night: ${sleepHours || 'unknown'}
      - Recent themes: ${recentThemes?.join(', ') || 'none'}
      
      Generate 5 personalized wellness recommendations.`
    }]
  });

  const raw = response.content[0].text.trim();
  const clean = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}

// ============================================================
// Daily Motivational Message
// ============================================================
async function generateDailyMotivation(userName, emotion) {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 200,
    system: 'You are a warm, empathetic wellness companion. Generate one short motivational message (2-3 sentences max) personalized to the user\'s emotional state. Be genuine, not generic. Return ONLY the message text.',
    messages: [{
      role: 'user',
      content: `Generate a morning motivation message for ${userName} who is feeling ${emotion} today.`
    }]
  });

  return response.content[0].text.trim();
}

// ============================================================
// Mental Wellness Chatbot
// ============================================================
async function chatWithWellnessBot(messages, userContext) {
  const systemPrompt = `You are MindWell, a compassionate AI mental wellness companion. Your role is to:
- Provide empathetic, supportive conversation for mental wellness
- Use evidence-based techniques (CBT, mindfulness, DBT when appropriate)
- Ask thoughtful questions to help users explore their feelings
- Never diagnose or replace professional therapy
- Recognize crisis situations and ALWAYS provide helplines when needed
- Keep responses warm, concise (2-4 sentences usually), and actionable
- If user seems in crisis (suicidal ideation, self-harm), immediately provide crisis resources and encourage seeking help

User context: ${JSON.stringify(userContext)}

IMPORTANT: If you detect any crisis signals, include this in your response:
"If you're in immediate distress, please call/text 988 (Suicide & Crisis Lifeline) or text HOME to 741741."

You are NOT a replacement for professional mental health care.`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 500,
    system: systemPrompt,
    messages: messages
  });

  return response.content[0].text;
}

// ============================================================
// Weekly Wellness Report Insights
// ============================================================
async function generateWeeklyInsights(weeklyData) {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 800,
    system: `You are a mental wellness analyst AI. Analyze weekly mood and wellness data and provide insights.
    Return ONLY valid JSON:
    {
      "summary": "2-3 sentence overview of the week",
      "highlights": ["positive observation 1", "positive observation 2"],
      "areas_for_growth": ["gentle suggestion 1", "gentle suggestion 2"],
      "patterns_detected": ["pattern 1", "pattern 2"],
      "next_week_focus": "One key focus area for next week",
      "wellness_trend": "improving|stable|declining"
    }`,
    messages: [{
      role: 'user',
      content: `Analyze this weekly wellness data: ${JSON.stringify(weeklyData)}`
    }]
  });

  const raw = response.content[0].text.trim();
  const clean = raw.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
}

module.exports = {
  analyzeEmotion,
  generateWellnessRecommendations,
  generateDailyMotivation,
  chatWithWellnessBot,
  generateWeeklyInsights
};
