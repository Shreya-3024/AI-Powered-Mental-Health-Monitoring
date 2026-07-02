const Anthropic = require('@anthropic-ai/sdk');
const { pool } = require('../config/database');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

exports.getRecommendations = async (req, res) => {
  try {
    const { emotion, category } = req.query;
    let query = 'SELECT * FROM wellness_recommendations WHERE is_active = TRUE AND (user_id IS NULL OR user_id = ?)';
    const params = [req.user.id];
    if (emotion) { query += ' AND JSON_CONTAINS(target_emotions, ?)'; params.push(JSON.stringify(emotion)); }
    if (category) { query += ' AND category = ?'; params.push(category); }
    query += ' ORDER BY priority DESC, created_at DESC LIMIT 20';
    const [rows] = await pool.execute(query, params);
    res.json({ success: true, data: rows.map(r => ({ ...r, target_emotions: JSON.parse(r.target_emotions || '[]'), tags: JSON.parse(r.tags || '[]') })) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch recommendations', error: error.message });
  }
};

exports.getPersonalizedRecommendations = async (req, res) => {
  try {
    const [recentMoods] = await pool.execute(
      'SELECT primary_emotion, AVG(mood_score) as avg_mood, AVG(stress_level) as avg_stress FROM mood_logs WHERE user_id = ? AND logged_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) GROUP BY primary_emotion ORDER BY COUNT(*) DESC LIMIT 3',
      [req.user.id]
    );
    
    const dominantEmotions = recentMoods.map(m => m.primary_emotion);
    const avgStress = recentMoods.length ? recentMoods.reduce((a, b) => a + b.avg_stress, 0) / recentMoods.length : 5;
    
    const [rows] = await pool.execute(
      'SELECT * FROM wellness_recommendations WHERE is_active = TRUE AND (user_id IS NULL OR user_id = ?) ORDER BY priority DESC LIMIT 50',
      [req.user.id]
    );
    
    const filtered = rows.filter(r => {
      const targets = JSON.parse(r.target_emotions || '[]');
      return targets.length === 0 || targets.some(t => dominantEmotions.includes(t));
    }).slice(0, 6);
    
    // If not enough, add general ones
    if (filtered.length < 4) {
      const general = rows.filter(r => !filtered.find(f => f.id === r.id)).slice(0, 6 - filtered.length);
      filtered.push(...general);
    }
    
    res.json({ success: true, data: filtered.map(r => ({ ...r, target_emotions: JSON.parse(r.target_emotions || '[]'), tags: JSON.parse(r.tags || '[]') })), context: { dominantEmotions, avgStress: Math.round(avgStress) } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get personalized recommendations', error: error.message });
  }
};

exports.generateAIRecommendation = async (req, res) => {
  try {
    const { emotion, context } = req.body;
    const prompt = `You are a wellness expert. Create a personalized wellness recommendation for someone feeling "${emotion}". ${context ? `Context: ${context}` : ''}
    
Respond with a JSON object:
{
  "title": "Activity title",
  "description": "2-3 sentence description",
  "content": "Step-by-step instructions (3-5 steps)",
  "category": "meditation|exercise|breathing|sleep|nutrition|social|mindfulness|journaling",
  "duration_minutes": 10,
  "difficulty": "beginner|intermediate|advanced",
  "benefits": ["benefit1", "benefit2", "benefit3"]
}`;

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 600,
      messages: [{ role: 'user', content: prompt }]
    });
    
    let recommendation;
    try { recommendation = JSON.parse(message.content[0].text.trim()); }
    catch { return res.status(500).json({ success: false, message: 'Failed to parse AI recommendation' }); }
    
    const [result] = await pool.execute(
      'INSERT INTO wellness_recommendations (user_id, category, title, description, content, duration_minutes, difficulty, target_emotions, is_ai_generated) VALUES (?, ?, ?, ?, ?, ?, ?, ?, TRUE)',
      [req.user.id, recommendation.category, recommendation.title, recommendation.description, recommendation.content, recommendation.duration_minutes, recommendation.difficulty, JSON.stringify([emotion])]
    );
    
    res.json({ success: true, data: { id: result.insertId, ...recommendation } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to generate recommendation', error: error.message });
  }
};

exports.getDailyMotivation = async (req, res) => {
  try {
    const [recentMood] = await pool.execute(
      'SELECT primary_emotion, mood_score FROM mood_logs WHERE user_id = ? ORDER BY logged_at DESC LIMIT 1',
      [req.user.id]
    );
    
    const emotion = recentMood.length ? recentMood[0].primary_emotion : 'neutral';
    const messages = {
      happy: ["Keep spreading that joy! Your positive energy is contagious.", "You're glowing today! Use this energy to tackle something meaningful."],
      sad: ["It's okay to not be okay. This feeling will pass, and you are stronger than you know.", "Be gentle with yourself today. Small steps forward still count."],
      stressed: ["Take a deep breath. You've handled tough days before, and you can handle this one.", "Pause. Breathe. Reset. You've got this."],
      anxious: ["Ground yourself in this moment. What you're feeling is temporary.", "Your courage is bigger than your fears. One step at a time."],
      angry: ["Your feelings are valid. Find a healthy way to release this energy.", "Channel this energy into something productive. You have the power to transform it."],
      motivated: ["Channel this amazing energy! Today you can achieve great things.", "You're on fire! Set clear intentions and watch yourself soar."],
      neutral: ["Every day is a new opportunity to grow and thrive.", "Small consistent actions lead to remarkable results."]
    };
    
    const options = messages[emotion] || messages.neutral;
    const quote = options[Math.floor(Math.random() * options.length)];
    
    res.json({ success: true, data: { message: quote, emotion, date: new Date().toISOString().split('T')[0] } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to get motivation' });
  }
};
