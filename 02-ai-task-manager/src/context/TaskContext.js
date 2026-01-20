import React, { createContext, useContext, useReducer, useEffect } from 'react';

const TaskContext = createContext();

const initialState = {
  tasks: [],
  filter: 'all',
  sortBy: 'priority',
  analytics: {
    totalCompleted: 0,
    completionRate: 0,
    averageCompletionTime: 0
  }
};

function taskReducer(state, action) {
  switch (action.type) {
    case 'LOAD_TASKS':
      return { ...state, tasks: action.payload };
    
    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, action.payload] };
    
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(task =>
          task.id === action.payload.id ? action.payload : task
        )
      };
    
    case 'DELETE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter(task => task.id !== action.payload)
      };
    
    case 'TOGGLE_COMPLETE':
      return {
        ...state,
        tasks: state.tasks.map(task =>
          task.id === action.payload
            ? { ...task, completed: !task.completed, completedAt: !task.completed ? new Date().toISOString() : null }
            : task
        )
      };
    
    case 'SET_FILTER':
      return { ...state, filter: action.payload };
    
    case 'SET_SORT':
      return { ...state, sortBy: action.payload };
    
    case 'UPDATE_ANALYTICS':
      return { ...state, analytics: action.payload };
    
    default:
      return state;
  }
}

export function TaskProvider({ children }) {
  const [state, dispatch] = useReducer(taskReducer, initialState);

  useEffect(() => {
    const saved = localStorage.getItem('tasks');
    if (saved) {
      dispatch({ type: 'LOAD_TASKS', payload: JSON.parse(saved) });
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(state.tasks));
    updateAnalytics();
  }, [state.tasks]);

  const updateAnalytics = () => {
    const completed = state.tasks.filter(t => t.completed);
    const total = state.tasks.length;
    const completionRate = total > 0 ? (completed.length / total) * 100 : 0;

    const completionTimes = completed
      .filter(t => t.completedAt && t.createdAt)
      .map(t => {
        const created = new Date(t.createdAt);
        const completedAt = new Date(t.completedAt);
        return (completedAt - created) / (1000 * 60 * 60); // hours
      });

    const averageCompletionTime = completionTimes.length > 0
      ? completionTimes.reduce((a, b) => a + b, 0) / completionTimes.length
      : 0;

    dispatch({
      type: 'UPDATE_ANALYTICS',
      payload: {
        totalCompleted: completed.length,
        completionRate: Math.round(completionRate),
        averageCompletionTime: Math.round(averageCompletionTime * 10) / 10
      }
    });
  };

  return (
    <TaskContext.Provider value={{ state, dispatch }}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within TaskProvider');
  }
  return context;
}
