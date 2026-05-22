import React, { createContext, useContext, useState, useEffect } from 'react';

const TaskContext = createContext();

const defaultProjects = [
  { id: 'work', name: '工作任務', color: '#6366f1', icon: 'Briefcase' },
  { id: 'personal', name: '個人生活', color: '#10b981', icon: 'User' },
  { id: 'study', name: '自我學習', color: '#f59e0b', icon: 'BookOpen' }
];

const defaultTasks = [
  {
    id: 'task-1',
    title: '完成個人任務管理系統 UI 設計',
    description: '使用 React + Vite 搭配極簡淺色風格，設計整齊且優雅的儀表板介面。',
    dueDate: new Date().toISOString().split('T')[0], // Today
    category: 'work',
    priority: 'high',
    completed: false,
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
  },
  {
    id: 'task-2',
    title: '每天慢跑 30 分鐘',
    description: '下班後去公園慢跑，保持身體健康與活力。',
    dueDate: new Date().toISOString().split('T')[0], // Today
    category: 'personal',
    priority: 'medium',
    completed: false,
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
  },
  {
    id: 'task-3',
    title: '閱讀 React 進階設計模式',
    description: '閱讀關於 Context API 與 Custom Hooks 的最佳實踐，並應用到現有專案。',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    category: 'study',
    priority: 'low',
    completed: false,
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString()
  },
  {
    id: 'task-4',
    title: '安裝與設定 Node.js 開發環境',
    description: '確保本地安裝最新 LTS 版本的 Node.js。',
    dueDate: new Date(Date.now() - 86400000).toISOString().split('T')[0], // Yesterday
    category: 'work',
    priority: 'high',
    completed: true,
    createdAt: new Date(Date.now() - 3600000 * 72).toISOString()
  }
];

export const TaskProvider = ({ children }) => {
  const [projects, setProjects] = useState(() => {
    const saved = localStorage.getItem('minimal_projects');
    return saved ? JSON.parse(saved) : defaultProjects;
  });

  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('minimal_tasks');
    return saved ? JSON.parse(saved) : defaultTasks;
  });

  const [activeFilter, setActiveFilter] = useState('all'); // 'all', 'today', 'upcoming', 'completed' or projectId
  const [searchQuery, setSearchQuery] = useState('');
  const [currentView, setCurrentView] = useState('list'); // 'list' or 'calendar'

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem('minimal_projects', JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem('minimal_tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Task Actions
  const addTask = (task) => {
    const newTask = {
      ...task,
      id: `task-${Date.now()}`,
      completed: false,
      createdAt: new Date().toISOString()
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const editTask = (id, updatedFields) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, ...updatedFields } : task))
    );
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const toggleTaskCompletion = (id) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  // Project Actions
  const addProject = (project) => {
    const newProject = {
      ...project,
      id: `project-${Date.now()}`
    };
    setProjects((prev) => [...prev, newProject]);
  };

  const editProject = (id, updatedFields) => {
    setProjects((prev) =>
      prev.map((proj) => (proj.id === id ? { ...proj, ...updatedFields } : proj))
    );
  };

  const deleteProject = (id) => {
    setProjects((prev) => prev.filter((proj) => proj.id !== id));
    // Clean up tasks in the deleted project by moving them to uncategorized ('inbox')
    setTasks((prev) =>
      prev.map((task) => (task.category === id ? { ...task, category: '' } : task))
    );
    // If active filter was the deleted project, switch to 'all'
    if (activeFilter === id) {
      setActiveFilter('all');
    }
  };

  // Filter Tasks helper
  const getFilteredTasks = () => {
    let result = [...tasks];

    // Apply category / time filters
    const todayStr = new Date().toISOString().split('T')[0];

    if (activeFilter === 'today') {
      result = result.filter((task) => task.dueDate === todayStr);
    } else if (activeFilter === 'upcoming') {
      result = result.filter((task) => task.dueDate > todayStr && !task.completed);
    } else if (activeFilter === 'completed') {
      result = result.filter((task) => task.completed);
    } else if (activeFilter !== 'all') {
      // It's a specific project ID
      result = result.filter((task) => task.category === activeFilter);
    }

    // Apply search query
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (task) =>
          task.title.toLowerCase().includes(query) ||
          (task.description && task.description.toLowerCase().includes(query))
      );
    }

    // Sort by: uncompleted first, then due date ascending, then priority high to low
    return result.sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      // Put tasks with no due date at the end
      if (!a.dueDate && b.dueDate) return 1;
      if (a.dueDate && !b.dueDate) return -1;
      if (a.dueDate !== b.dueDate) {
        return a.dueDate > b.dueDate ? 1 : -1;
      }
      // Priority ordering
      const priorityWeight = { high: 3, medium: 2, low: 1 };
      return (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0);
    });
  };

  return (
    <TaskContext.Provider
      value={{
        tasks,
        projects,
        activeFilter,
        searchQuery,
        currentView,
        setActiveFilter,
        setSearchQuery,
        setCurrentView,
        addTask,
        editTask,
        deleteTask,
        toggleTaskCompletion,
        addProject,
        editProject,
        deleteProject,
        getFilteredTasks
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
};
