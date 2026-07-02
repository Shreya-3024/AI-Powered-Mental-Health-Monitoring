const Anthropic = require('@anthropic-ai/sdk');
const { pool } = require('../config/database');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

exports.analyzeText = async (req, res) => {
  try {
    const { text, source_type = 'manual', source_id } = req.body;
    if (!text || text.trim().length < 10) {
      return res.status(400).json({ success: false, message: 'Text too short for analysis' });
    }

    const prompt = `You are an expert mental health AI analyst. Analyze the following text for emotional content and provide a detailed assessment.

Text: "${text}"

Respond ONLY with a valid JSON object in this exact format:
{
  "detected_emotions": {
    "happy": 0.0,
    "sad": 0.0,
    "angry": 0.0,
    "stressed": 0.0,
    "anxious": 0.0,
    "motivated": 0.0,
    "fearful": 0.0,
    "disgusted": 0.0,
    "surprised": 0.0,
    "neutral": 0.0
  },
  "dominant_emotion": "emotion_name",
  "sentiment_score": 0.0,
  "sentiment_label": "positive|negative|neutral|very_positive|very_negative",
  "confidence_score": 0.0,
  "mental_wellness_score": 0,
  "ai_insights": "Detailed 2-3 sentence insights about the emotional state",
  "triggers": ["trigger1", "trigger2"],
  "recommendations": ["specific actionable recommendation 1", "recommendation 2", "recommendation 3"]
}

Rules:
- emotion values must sum to 1.0 (probabilities 0.0-1.0)
- sentiment_score: -1.0 (very negative) to 1.0 (very positive)
- confidence_score: 0.0 to 1.0
- mental_wellness_score: 0 to 100
- Be empathetic and clinically accurate
- Only output the JSON, nothing else`;

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
      messages: [{ role: 'user', content: prompt }]
    });

    let analysisData;
    try {
      const responseText = message.content[0].text.trim();
      analysisData = JSON.parse(responseText);
    } catch (e) {
      // Fallback analysis
      analysisData = {
        detected_emotions: { neutral: 0.5, happy: 0.2, sad: 0.1, stressed: 0.1, anxious: 0.1 },
        dominant_emotion: 'neutral', sentiment_score: 0.0, sentiment_label: 'neutral',
        confidence_score: 0.6, mental_wellness_score: 65,
        ai_insights: 'Unable to perform detailed analysis. Please try again with more detailed text.',
        triggers: [], recommendations: ['Practice mindfulness', 'Take a short break', 'Connect with someone you trust']
      };
    }

    const [result] = await pool.execute(
      'INSERT INTO emotion_analysis (user_id, source_type, source_id, input_text, detected_emotions, dominant_emotion, sentiment_score, sentiment_label, confidence_score, mental_wellness_score, ai_insights) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [req.user.id, source_type, source_id || null, text, JSON.stringify(analysisData.detected_emotions), analysisData.dominant_emotion, analysisData.sentiment_score, analysisData.sentiment_label, analysisData.confidence_score, analysisData.mental_wellness_score, analysisData.ai_insights]
    );

    if (source_id && source_type === 'journal') {
      await pool.execute('UPDATE journal_entries SET ai_analyzed = TRUE, sentiment_score = ? WHERE id = ?', [analysisData.sentiment_score, source_id]);
    }

    res.json({ success: true, data: { id: result.insertId, ...analysisData } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Analysis failed', error: error.message });
  }
};

exports.getAnalysisHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const [rows] = await pool.execute(
      'SELECT * FROM emotion_analysis WHERE user_id = ? ORDER BY analyzed_at DESC LIMIT ? OFFSET ?',
      [req.user.id, parseInt(limit), parseInt(offset)]
    );
    const [count] = await pool.execute('SELECT COUNT(*) as total FROM emotion_analysis WHERE user_id = ?', [req.user.id]);
    res.json({ success: true, data: rows.map(r => ({ ...r, detected_emotions: JSON.parse(r.detected_emotions || '{}') })), total: count[0].total });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch analysis history' });
  }
};

exports.getWellnessScore = async (req, res) => {
  try {
    const [moodData] = await pool.execute(
      'SELECT AVG(mood_score) as avg_mood, AVG(stress_level) as avg_stress, AVG(sleep_hours) as avg_sleep FROM mood_logs WHERE user_id = ? AND logged_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)',
      [req.user.id]
    );
    const [analysisData] = await pool.execute(
      'SELECT AVG(mental_wellness_score) as avg_wellness, AVG(sentiment_score) as avg_sentiment FROM emotion_analysis WHERE user_id = ? AND analyzed_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)',
      [req.user.id]
    );
    const [logCount] = await pool.execute('SELECT COUNT(*) as count FROM mood_logs WHERE user_id = ? AND logged_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)', [req.user.id]);
    
    const moodScore = (moodData[0].avg_mood || 5) * 10;
    const stressScore = (10 - (moodData[0].avg_stress || 5)) * 10;
    const sleepScore = Math.min(((moodData[0].avg_sleep || 6) / 8) * 100, 100);
    const wellnessScore = analysisData[0].avg_wellness || 60;
    const consistency = Math.min((logCount[0].count / 7) * 100, 100);
    
    const overallScore = Math.round((moodScore * 0.3 + stressScore * 0.25 + sleepScore * 0.2 + wellnessScore * 0.15 + consistency * 0.1));
    
    res.json({ success: true, data: { overallScore: Math.min(overallScore, 100), breakdown: { mood: Math.round(moodScore), stress: Math.round(stressScore), sleep: Math.round(sleepScore), emotional: Math.round(wellnessScore), consistency: Math.round(consistency) }, period: '7 days', logsCount: logCount[0].count } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to calculate wellness score' });
  }
};
