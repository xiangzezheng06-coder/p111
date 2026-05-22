import React from 'react';
import { useTasks } from '../context/TaskContext';
import * as Icons from 'lucide-react';

export default function Sidebar({ onOpenProjectModal }) {
  const {
    projects,
    tasks,
    activeFilter,
    setActiveFilter,
    deleteProject
  } = useTasks();

  // Helper to count incomplete tasks
  const getTaskCount = (filterType) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const incompleteTasks = tasks.filter(t => !t.completed);

    if (filterType === 'all') {
      return incompleteTasks.length;
    } else if (filterType === 'today') {
      return incompleteTasks.filter(t => t.dueDate === todayStr).length;
    } else if (filterType === 'upcoming') {
      return incompleteTasks.filter(t => t.dueDate > todayStr).length;
    } else if (filterType === 'completed') {
      return tasks.filter(t => t.completed).length;
    } else {
      // project ID
      return incompleteTasks.filter(t => t.category === filterType).length;
    }
  };

  // Helper to dynamically render Lucide icons
  const renderIcon = (iconName, color, className = "sidebar-icon") => {
    const IconComponent = Icons[iconName] || Icons.Tag;
    return <IconComponent size={18} style={{ color }} className={className} />;
  };

  const smartFilters = [
    { id: 'all', name: '全部任務', icon: 'Inbox', color: '#6b7280' },
    { id: 'today', name: '今日焦點', icon: 'Sun', color: '#f59e0b' },
    { id: 'upcoming', name: '即將到來', icon: 'Calendar', color: '#6366f1' },
    { id: 'completed', name: '已完成', icon: 'CheckCircle2', color: '#10b981' }
  ];

  return (
    <aside className="sidebar">
      {/* Brand logo */}
      <div className="brand-container">
        <div className="brand-logo">
          <Icons.CheckCircle size={22} color="var(--accent)" strokeWidth={2.5} />
        </div>
        <h1 className="brand-name">Minimalist Tasks</h1>
      </div>

      {/* Smart Filters Group */}
      <div className="menu-group">
        <span className="menu-group-title">快捷清單</span>
        <ul className="menu-list">
          {smartFilters.map((filter) => {
            const isActive = activeFilter === filter.id;
            const count = getTaskCount(filter.id);
            return (
              <li key={filter.id}>
                <button
                  className={`menu-item ${isActive ? 'active' : ''}`}
                  onClick={() => setActiveFilter(filter.id)}
                >
                  <div className="menu-item-left">
                    {renderIcon(filter.icon, filter.color)}
                    <span className="menu-item-text">{filter.name}</span>
                  </div>
                  {count > 0 && (
                    <span className={`badge ${isActive ? 'badge-active' : ''}`}>
                      {count}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Projects Group */}
      <div className="menu-group" style={{ marginTop: '24px' }}>
        <div className="menu-group-header">
          <span className="menu-group-title">專案分類</span>
          <button
            className="add-project-btn"
            onClick={onOpenProjectModal}
            title="新增專案分類"
          >
            <Icons.Plus size={16} />
          </button>
        </div>
        <ul className="menu-list">
          {projects.map((project) => {
            const isActive = activeFilter === project.id;
            const count = getTaskCount(project.id);
            // Default built-in projects cannot be deleted (e.g. work, personal, study)
            const isSystemProject = ['work', 'personal', 'study'].includes(project.id);

            return (
              <li key={project.id} className="project-item-wrapper">
                <button
                  className={`menu-item ${isActive ? 'active' : ''}`}
                  onClick={() => setActiveFilter(project.id)}
                >
                  <div className="menu-item-left">
                    <span
                      className="project-dot"
                      style={{ backgroundColor: project.color }}
                    />
                    <span className="menu-item-text">{project.name}</span>
                  </div>
                  <div className="menu-item-right">
                    {count > 0 && (
                      <span className={`badge ${isActive ? 'badge-active' : ''}`}>
                        {count}
                      </span>
                    )}
                    {!isSystemProject && (
                      <button
                        className="delete-item-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`確定要刪除「${project.name}」專案分類嗎？該專案下的任務將移至「無分類」。`)) {
                            deleteProject(project.id);
                          }
                        }}
                        title="刪除分類"
                      >
                        <Icons.Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
          {projects.length === 0 && (
            <div className="sidebar-empty">無任何專案分類</div>
          )}
        </ul>
      </div>

      <div className="sidebar-footer">
        <span className="footer-text">淺色極簡任務系統</span>
      </div>
    </aside>
  );
}
