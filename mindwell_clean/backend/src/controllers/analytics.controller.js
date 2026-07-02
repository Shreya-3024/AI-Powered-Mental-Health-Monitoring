const { query, queryOne } = require('../config/database');

// GET /api/analytics/dashboard
exports.getDashboardStats = async (req, res) => {
  try {
    const userId = req.user.id;

    const [moodAvg, totalJournals, totalChats, wellnessScore, recentMoods, emotionBreakdown, weeklyMoods] = await Promise.all([
      // Average mood this week
      queryOne(`SELECT AVG(mood_score) as avg_mood, AVG(stress_level) as avg_stress, AVG(sleep_hours) as avg_sleep
                FROM mood_logs WHERE user_id = ? AND log_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)`, [userId]),
      // Total journals
      queryOne('SELECT COUNT(*) as count FROM journal_entries WHERE user_id = ?', [userId]),
      // Total chats
      queryOne("SELECT COUNT(DISTINCT session_id) as count FROM chat_history WHERE user_id = ? AND role = 'user'", [userId]),
      // Latest wellness score
      queryOne('SELECT wellness_score FROM emotion_analysis WHERE user_id = ? ORDER BY analyzed_at DESC LIMIT 1', [userId]),
      // Recent 7 mood logs
      query('SELECT mood_score, stress_level, log_date, mood_label FROM mood_logs WHERE user_id = ? ORDER BY log_date DESC LIMIT 7', [userId]),
      // Emotion distribution last 30 days
      query("SELECT primary_emotion, COUNT(*) as count FROM emotion_analysis WHERE user_id = ? AND analyzed_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) GROUP BY primary_emotion ORDER BY count DESC", [userId]),
      // Weekly mood trend
      query(`SELECT DATE(log_date) as date, AVG(mood_score) as avg_mood, AVG(stress_level) as avg_stress
             FROM mood_logs WHERE user_id = ? AND log_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
             GROUP BY DATE(log_date) ORDER BY date ASC`, [userId])
    ]);

    // Streak calculation
    const streakLogs = await query('SELECT log_date FROM mood_logs WHERE user_id = ? ORDER BY log_date DESC LIMIT 100', [userId]);
    let streak = 0;
    let currentDate = new Date(); currentDate.setHours(0,0,0,0);
    for (const log of streakLogs) {
      const logDate = new Date(log.log_date); logDate.setHours(0,0,0,0);
      const diff = (currentDate - logDate) / (1000 * 60 * 60 * 24);
      if (diff <= 1) { streak++; currentDate = logDate; } else break;
    }

    res.json({
      success: true,
      data: {
        stats: {
          avg_mood: moodAvg?.avg_mood ? parseFloat(moodAvg.avg_mood).toFixed(1) : null,
          avg_stress: moodAvg?.avg_stress ? parseFloat(moodAvg.avg_stress).toFixed(1) : null,
          avg_sleep: moodAvg?.avg_sleep ? parseFloat(moodAvg.avg_sleep).toFixed(1) : null,
          total_journals: totalJournals?.count || 0,
          total_chat_sessions: totalChats?.count || 0,
          wellness_score: wellnessScore?.wellness_score || null,
          streak
        },
        recent_moods: recentMoods.reverse(),
        emotion_breakdown: emotionBreakdown,
        weekly_trend: weeklyMoods
      }
    });
  } catch (error) {
    console.error('Dashboard analytics error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch analytics.' });
  }
};

// GET /api/analytics/monthly
exports.getMonthlyReport = async (req, res) => {
  try {
    const { year, month } = req.query;
    const y = year || new Date().getFullYear();
    const m = month || new Date().getMonth() + 1;

    const [moodLogs, journalCount, emotionSummary] = await Promise.all([
      query(`SELECT * FROM mood_logs WHERE user_id = ? AND YEAR(log_date) = ? AND MONTH(log_date) = ? ORDER BY log_date ASC`, [req.user.id, y, m]),
      queryOne(`SELECT COUNT(*) as count FROM journal_entries WHERE user_id = ? AND YEAR(entry_date) = ? AND MONTH(entry_date) = ?`, [req.user.id, y, m]),
      query(`SELECT primary_emotion, COUNT(*) as count, AVG(wellness_score) as avg_wellness 
             FROM emotion_analysis WHERE user_id = ? AND YEAR(analyzed_at) = ? AND MONTH(analyzed_at) = ?
             GROUP BY primary_emotion`, [req.user.id, y, m])
    ]);

    const avgMood = moodLogs.reduce((sum, l) => sum + l.mood_score, 0) / (moodLogs.length || 1);
    const avgStress = moodLogs.reduce((sum, l) => sum + l.stress_level, 0) / (moodLogs.length || 1);

    res.json({
      success: true,
      data: {
        period: { year: y, month: m },
        summary: {
          total_logs: moodLogs.length,
          total_journals: journalCount?.count || 0,
          avg_mood: parseFloat(avgMood).toFixed(1),
          avg_stress: parseFloat(avgStress).toFixed(1),
        },
        daily_logs: moodLogs,
        emotion_summary: emotionSummary
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch monthly report.' });
  }
};
