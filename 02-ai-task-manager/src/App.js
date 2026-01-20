import React, { useState } from 'react';
import { TaskProvider, useTasks } from './context/TaskContext';
import { calculatePriority, generateSmartSuggestion, analyzeProductivity } from './utils/aiHelpers';
import './App.css';

function TaskForm() {
  const { dispatch } = useTasks();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
    importance: 'medium',
    effort: 'medium',
    category: 'work'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const newTask = {
      id: Date.now(),
      ...formData,
      completed: false,
      createdAt: new Date().toISOString(),
      priority: calculatePriority(formData)
    };
    dispatch({ type: 'ADD_TASK', payload: newTask });
    setFormData({ title: '', description: '', dueDate: '', importance: 'medium', effort: 'medium', category: 'work' });
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <h2>Add New Task</h2>
      <input
        type="text"
        placeholder="Task title"
        value={formData.title}
        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
        required
      />
      <textarea
        placeholder="Description (optional)"
        value={formData.description}
        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
      />
      <input
        type="date"
        value={formData.dueDate}
        onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
      />
      <select value={formData.importance} onChange={(e) => setFormData({ ...formData, importance: e.target.value })}>
        <option value="low">Low Importance</option>
        <option value="medium">Medium Importance</option>
        <option value="high">High Importance</option>
        <option value="critical">Critical</option>
      </select>
      <select value={formData.effort} onChange={(e) => setFormData({ ...formData, effort: e.target.value })}>
        <option value="quick">Quick (< 30 min)</option>
        <option value="medium">Medium (1-3 hours)</option>
        <option value="long">Long (> 3 hours)</option>
      </select>
      <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
        <option value="work">Work</option>
        <option value="personal">Personal</option>
        <option value="learning">Learning</option>
        <option value="urgent">Urgent</option>
      </select>
      <button type="submit">Add Task</button>
    </form>
  );
}

function TaskItem({ task }) {
  const { dispatch } = useTasks();
  const suggestion = generateSmartSuggestion(task);

  return (
    <div className={`task-item ${task.completed ? 'completed' : ''} priority-${suggestion.level}`}>
      <div className="task-header">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => dispatch({ type: 'TOGGLE_COMPLETE', payload: task.id })}
        />
        <h3>{task.title}</h3>
        <span className="priority-badge">Priority: {task.priority}</span>
      </div>
      {task.description && <p className="task-description">{task.description}</p>}
      <div className="task-meta">
        <span>📅 {task.dueDate || 'No due date'}</span>
        <span>⚡ {task.effort}</span>
        <span>🏷️ {task.category}</span>
      </div>
      <div className="ai-suggestion">
        {suggestion.message}
      </div>
      <button onClick={() => dispatch({ type: 'DELETE_TASK', payload: task.id })} className="delete-btn">
        Delete
      </button>
    </div>
  );
}

function Dashboard() {
  const { state } = useTasks();
  const productivity = analyzeProductivity(state.tasks);

  return (
    <div className="dashboard">
      <h2>📊 Analytics Dashboard</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{state.analytics.totalCompleted}</div>
          <div className="stat-label">Tasks Completed</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{state.analytics.completionRate}%</div>
          <div className="stat-label">Completion Rate</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{state.analytics.averageCompletionTime}h</div>
          <div className="stat-label">Avg. Completion Time</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{productivity.last7Days}</div>
          <div className="stat-label">Last 7 Days</div>
        </div>
      </div>
    </div>
  );
}

function TaskList() {
  const { state, dispatch } = useTasks();

  const filteredTasks = state.tasks.filter(task => {
    if (state.filter === 'active') return !task.completed;
    if (state.filter === 'completed') return task.completed;
    return true;
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (state.sortBy === 'priority') return b.priority - a.priority;
    if (state.sortBy === 'date') return new Date(b.createdAt) - new Date(a.createdAt);
    return 0;
  });

  return (
    <div className="task-list-container">
      <div className="list-controls">
        <div className="filter-buttons">
          <button onClick={() => dispatch({ type: 'SET_FILTER', payload: 'all' })} className={state.filter === 'all' ? 'active' : ''}>
            All
          </button>
          <button onClick={() => dispatch({ type: 'SET_FILTER', payload: 'active' })} className={state.filter === 'active' ? 'active' : ''}>
            Active
          </button>
          <button onClick={() => dispatch({ type: 'SET_FILTER', payload: 'completed' })} className={state.filter === 'completed' ? 'active' : ''}>
            Completed
          </button>
        </div>
        <select value={state.sortBy} onChange={(e) => dispatch({ type: 'SET_SORT', payload: e.target.value })}>
          <option value="priority">Sort by Priority</option>
          <option value="date">Sort by Date</option>
        </select>
      </div>
      <div className="task-list">
        {sortedTasks.length === 0 ? (
          <p className="empty-state">No tasks yet. Add one to get started!</p>
        ) : (
          sortedTasks.map(task => <TaskItem key={task.id} task={task} />)
        )}
      </div>
    </div>
  );
}

function AppContent() {
  return (
    <div className="app">
      <header className="app-header">
        <h1>🤖 AI Task Manager</h1>
        <p>Smart prioritization powered by AI algorithms</p>
      </header>
      <div className="app-content">
        <div className="left-panel">
          <TaskForm />
          <Dashboard />
        </div>
        <div className="right-panel">
          <TaskList />
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <TaskProvider>
      <AppContent />
    </TaskProvider>
  );
}

export default App;
