const { query, queryOne } = require('../config/database');
const aiService = require('../services/ai.service');

// POST /api/ai/analyze - Analyze journal text
exports.analyzeText = async (req, res) => {
  try {
    const { text, journal_id, mood_log_id } = req.body;

    if (!text || text.trim().length < 10) {
      return res.status(400).json({ success: false, message: 'Please provide at least 10 characters of text to analyze.' });
    }

    const analysis = await aiService.analyzeEmotion(text);

    // Save to database
    const result = await query(
      `INSERT INTO emotion_analysis 
       (user_id, journal_id, mood_log_id, source_text, primary_emotion, emotion_scores, sentiment, sentiment_score, wellness_score, ai_insights, themes, risk_level)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id, journal_id || null, mood_log_id || null, text,
        analysis.primary_emotion, JSON.stringify(analysis.emotion_scores),
        analysis.sentiment, analysis.sentiment_score, analysis.wellness_score,
        analysis.ai_insights, JSON.stringify(analysis.themes), analysis.risk_level
      ]
    );

    // If journal_id provided, mark as analyzed
    if (journal_id) {
      await query('UPDATE journal_entries SET ai_analyzed = TRUE WHERE id = ? AND user_id = ?', [journal_id, req.user.id]);
    }

    // Create notification if high risk
    if (analysis.risk_level === 'high' || analysis.risk_level === 'critical') {
      await query(
        'INSERT INTO notifications (user_id, type, title, message) VALUES (?, ?, ?, ?)',
        [req.user.id, 'alert', 'Support Resources Available 💙', 'We noticed you might be going through a tough time. Please reach out to our emergency support resources.']
      );
    }

    res.json({
      success: true,
      message: 'Text analyzed successfully',
      data: { analysis: { id: result.insertId, ...analysis } }
    });
  } catch (error) {
    console.error('Analyze error:', error);
    res.status(500).json({ success: false, message: 'AI analysis failed. Please try again.' });
  }
};

// GET /api/ai/analysis-history
exports.getAnalysisHistory = async (req, res) => {
  try {
    const { limit = 10, offset = 0 } = req.query;
    const analyses = await query(
      `SELECT ea.*, je.title as journal_title 
       FROM emotion_analysis ea 
       LEFT JOIN journal_entries je ON ea.journal_id = je.id 
       WHERE ea.user_id = ? 
       ORDER BY ea.analyzed_at DESC 
       LIMIT ? OFFSET ?`,
      [req.user.id, parseInt(limit), parseInt(offset)]
    );

    const parsedAnalyses = analyses.map(a => ({
      ...a,
      emotion_scores: typeof a.emotion_scores === 'string' ? JSON.parse(a.emotion_scores) : a.emotion_scores,
      themes: typeof a.themes === 'string' ? JSON.parse(a.themes) : a.themes
    }));

    res.json({ success: true, data: { analyses: parsedAnalyses } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch analysis history.' });
  }
};

// POST /api/ai/recommendations
exports.getRecommendations = async (req, res) => {
  try {
    const { emotion, mood_score, stress_level, sleep_hours } = req.body;

    // Get recent themes from analysis
    const recentAnalysis = await query(
      'SELECT themes FROM emotion_analysis WHERE user_id = ? ORDER BY analyzed_at DESC LIMIT 3',
      [req.user.id]
    );
    const themes = recentAnalysis.flatMap(a => {
      try { return JSON.parse(a.themes || '[]'); } catch { return []; }
    });

    const recommendations = await aiService.generateWellnessRecommendations({
      emotion: emotion || 'neutral',
      moodScore: mood_score || 5,
      stressLevel: stress_level || 5,
      sleepHours: sleep_hours,
      recentThemes: [...new Set(themes)].slice(0, 5)
    });

    // Save recommendations
    const insertPromises = recommendations.map(rec =>
      query(
        `INSERT INTO wellness_recommendations (user_id, category, title, description, duration_minutes, difficulty, emotion_context, mood_context)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [req.user.id, rec.category, rec.title, rec.description, rec.duration_minutes, rec.difficulty, emotion, mood_score]
      )
    );
    await Promise.all(insertPromises);

    res.json({ success: true, data: { recommendations } });
  } catch (error) {
    console.error('Recommendations error:', error);
    res.status(500).json({ success: false, message: 'Failed to generate recommendations.' });
  }
};

// GET /api/ai/motivation
exports.getDailyMotivation = async (req, res) => {
  try {
    const latestMood = await queryOne(
      'SELECT mood_label FROM mood_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
      [req.user.id]
    );

    const emotion = latestMood?.mood_label || 'neutral';
    const message = await aiService.generateDailyMotivation(req.user.name, emotion);

    res.json({ success: true, data: { message, emotion } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to generate motivation.' });
  }
};

// GET /api/ai/weekly-insights
exports.getWeeklyInsights = async (req, res) => {
  try {
    const weeklyMoods = await query(
      `SELECT mood_score, mood_label, stress_level, sleep_hours, emotions, log_date 
       FROM mood_logs 
       WHERE user_id = ? AND log_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
       ORDER BY log_date ASC`,
      [req.user.id]
    );

    if (weeklyMoods.length === 0) {
      return res.json({ success: true, data: { insights: null, message: 'Log more moods to get weekly insights!' } });
    }

    const insights = await aiService.generateWeeklyInsights(weeklyMoods);
    res.json({ success: true, data: { insights } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to generate insights.' });
  }
};
