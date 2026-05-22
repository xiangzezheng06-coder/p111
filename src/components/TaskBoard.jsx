import React from 'react';
import { useTasks } from '../context/TaskContext';
import { Search, List, Calendar, Plus } from 'lucide-react';
import TaskList from './TaskList';
import CalendarView from './CalendarView';

export default function TaskBoard({ onOpenTaskModal, onEditTask }) {
  const {
    activeFilter,
    projects,
    searchQuery,
    setSearchQuery,
    currentView,
    setCurrentView
  } = useTasks();

  // Resolve header title based on active filter
  const getHeaderTitle = () => {
    if (activeFilter === 'all') return '全部任務';
    if (activeFilter === 'today') return '今日焦點';
    if (activeFilter === 'upcoming') return '即將到來';
    if (activeFilter === 'completed') return '已完成任務';
    
    const project = projects.find((p) => p.id === activeFilter);
    return project ? project.name : '專案分類';
  };

  return (
    <div className="main-content">
      {/* Header / Toolbar */}
      <header className="board-header">
        <div className="header-left">
          <h2 className="view-title">{getHeaderTitle()}</h2>
          <div className="search-container">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="搜尋任務..."
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="header-right">
          {/* View Toggle */}
          <div className="view-toggle">
            <button
              className={`toggle-btn ${currentView === 'list' ? 'active' : ''}`}
              onClick={() => setCurrentView('list')}
              title="列表檢視"
            >
              <List size={16} />
              <span>列表</span>
            </button>
            <button
              className={`toggle-btn ${currentView === 'calendar' ? 'active' : ''}`}
              onClick={() => setCurrentView('calendar')}
              title="行事曆檢視"
            >
              <Calendar size={16} />
              <span>行事曆</span>
            </button>
          </div>

          {/* Add Task Button */}
          <button
            className="btn btn-primary"
            onClick={() => onOpenTaskModal(null)} // null means adding a new task
          >
            <Plus size={18} />
            <span>新增任務</span>
          </button>
        </div>
      </header>

      {/* Main Board Content */}
      <main className="board-content">
        {currentView === 'list' ? (
          <TaskList onEditTask={onEditTask} onOpenTaskModal={onOpenTaskModal} />
        ) : (
          <CalendarView onEditTask={onEditTask} onOpenTaskModal={onOpenTaskModal} />
        )}
      </main>
    </div>
  );
}
