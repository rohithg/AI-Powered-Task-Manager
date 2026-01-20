export function calculatePriority(task) {
  let score = 0;

  // Urgency based on due date
  if (task.dueDate) {
    const now = new Date();
    const due = new Date(task.dueDate);
    const hoursUntilDue = (due - now) / (1000 * 60 * 60);

    if (hoursUntilDue < 0) {
      score += 100; // Overdue
    } else if (hoursUntilDue < 24) {
      score += 80; // Due within 24 hours
    } else if (hoursUntilDue < 72) {
      score += 60; // Due within 3 days
    } else if (hoursUntilDue < 168) {
      score += 40; // Due within a week
    } else {
      score += 20;
    }
  }

  // Importance level
  const importanceScores = {
    low: 10,
    medium: 30,
    high: 50,
    critical: 70
  };
  score += importanceScores[task.importance] || 0;

  // Estimated effort (inverse - quick wins get bonus)
  const effortScores = {
    quick: 20,
    medium: 10,
    long: 5
  };
  score += effortScores[task.effort] || 0;

  // Category-based adjustments
  const categoryBonus = {
    work: 10,
    urgent: 20,
    personal: 5,
    learning: 15
  };
  score += categoryBonus[task.category] || 0;

  return Math.min(score, 200); // Cap at 200
}

export function generateSmartSuggestion(task) {
  const priority = calculatePriority(task);
  
  if (priority >= 150) {
    return {
      level: 'critical',
      message: '🔥 This task requires immediate attention!',
      action: 'Schedule it for today'
    };
  } else if (priority >= 100) {
    return {
      level: 'high',
      message: '⚡ High priority - plan to complete soon',
      action: 'Add to this week\'s focus'
    };
  } else if (priority >= 60) {
    return {
      level: 'medium',
      message: '📌 Moderate priority',
      action: 'Schedule within the next 2 weeks'
    };
  } else {
    return {
      level: 'low',
      message: '💭 Low priority - can be deferred',
      action: 'Review next month'
    };
  }
}

export function analyzeProductivity(tasks) {
  const now = new Date();
  const last7Days = tasks.filter(t => {
    if (!t.completedAt) return false;
    const completed = new Date(t.completedAt);
    return (now - completed) / (1000 * 60 * 60 * 24) <= 7;
  });

  const last30Days = tasks.filter(t => {
    if (!t.completedAt) return false;
    const completed = new Date(t.completedAt);
    return (now - completed) / (1000 * 60 * 60 * 24) <= 30;
  });

  return {
    last7Days: last7Days.length,
    last30Days: last30Days.length,
    trend: last7Days.length >= last30Days.length / 4 ? 'up' : 'down'
  };
}

export function suggestBreakdown(taskTitle) {
  // Simple AI-like task breakdown suggestions
  const keywords = {
    'project': ['Research', 'Planning', 'Execution', 'Review'],
    'learn': ['Find resources', 'Study basics', 'Practice', 'Build project'],
    'write': ['Outline', 'Draft', 'Edit', 'Publish'],
    'plan': ['Brainstorm', 'Organize', 'Prioritize', 'Schedule']
  };

  for (const [key, steps] of Object.entries(keywords)) {
    if (taskTitle.toLowerCase().includes(key)) {
      return steps;
    }
  }

  return ['Start', 'Progress', 'Complete'];
}
