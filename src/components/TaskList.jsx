import React from 'react';
import { useTasks } from '../context/TaskContext';
import { Calendar, Edit2, Trash2, AlertCircle, CheckCircle } from 'lucide-react';

export default function TaskList({ onOpenTaskModal }) {
  const {
    getFilteredTasks,
    toggleTaskCompletion,
    deleteTask,
    projects
  } = useTasks();

  const filteredTasks = getFilteredTasks();

  // Resolve project name and color
  const getProjectInfo = (projId) => {
    const project = projects.find((p) => p.id === projId);
    return project ? { name: project.name, color: project.color } : { name: '無分類', color: '#9ca3af' };
  };

  // Group tasks
  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const groups = {
    overdue: { title: '已逾期', tasks: [] },
    today: { title: '今天', tasks: [] },
    tomorrow: { title: '明天', tasks: [] },
    upcoming: { title: '即將到來', tasks: [] },
    noDate: { title: '未安排日期', tasks: [] },
    completed: { title: '已完成', tasks: [] }
  };

  filteredTasks.forEach((task) => {
    if (task.completed) {
      groups.completed.tasks.push(task);
    } else if (!task.dueDate) {
      groups.noDate.tasks.push(task);
    } else if (task.dueDate < todayStr) {
      groups.overdue.tasks.push(task);
    } else if (task.dueDate === todayStr) {
      groups.today.tasks.push(task);
    } else if (task.dueDate === tomorrowStr) {
      groups.tomorrow.tasks.push(task);
    } else {
      groups.upcoming.tasks.push(task);
    }
  });

  const hasTasks = filteredTasks.length > 0;

  const priorityLabels = {
    high: '高優先權',
    medium: '中優先權',
    low: '低優先權'
  };

  // Helper to format date display
  const formatDateDisplay = (dateStr) => {
    if (!dateStr) return '';
    const dateObj = new Date(dateStr);
    const year = dateObj.getFullYear();
    const month = dateObj.getMonth() + 1;
    const date = dateObj.getDate();
    return `${month}月${date}日`;
  };

  return (
    <div className="task-list-container">
      {hasTasks ? (
        Object.keys(groups).map((key) => {
          const group = groups[key];
          if (group.tasks.length === 0) return null;

          return (
            <section key={key} className="group-section">
              <h3 className="group-header">
                {group.title} ({group.tasks.length})
              </h3>
              <div className="task-list">
                {group.tasks.map((task) => {
                  const projInfo = getProjectInfo(task.category);
                  const isOverdue = !task.completed && task.dueDate && task.dueDate < todayStr;

                  return (
                    <div key={task.id} className="task-card">
                      <div className="task-card-left">
                        {/* Checkbox */}
                        <div className="checkbox-wrapper">
                          <input
                            type="checkbox"
                            checked={task.completed}
                            onChange={() => toggleTaskCompletion(task.id)}
                            id={`check-${task.id}`}
                            className="checkbox-input"
                          />
                          <label
                            htmlFor={`check-${task.id}`}
                            className="checkbox-custom"
                          />
                        </div>

                        {/* Title & Desc & Badges */}
                        <div className="task-info">
                          <span
                            className={`task-title ${
                              task.completed ? 'completed-text' : ''
                            }`}
                          >
                            {task.title}
                          </span>
                          {task.description && (
                            <p className="task-desc">{task.description}</p>
                          )}
                          <div className="task-meta">
                            {/* Priority */}
                            <span className={`meta-item priority-badge ${task.priority}`}>
                              {priorityLabels[task.priority]}
                            </span>
                            {/* Project Badge */}
                            <span className="meta-item category-badge">
                              <span
                                className="project-dot"
                                style={{
                                  backgroundColor: projInfo.color,
                                  width: 6,
                                  height: 6,
                                  marginRight: 4
                                }}
                              />
                              {projInfo.name}
                            </span>
                            {/* Due Date */}
                            {task.dueDate && (
                              <span
                                className={`meta-item dueDate-badge ${
                                  isOverdue ? 'overdue' : ''
                                }`}
                              >
                                <Calendar size={11} style={{ marginRight: 3 }} />
                                {formatDateDisplay(task.dueDate)}
                                {isOverdue && ' (逾期)'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Action buttons (edit, delete) */}
                      <div className="task-actions">
                        <button
                          className="action-btn"
                          onClick={() => onOpenTaskModal(task)}
                          title="編輯任務"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          className="action-btn delete"
                          onClick={() => {
                            if (confirm('確定要刪除此任務嗎？')) {
                              deleteTask(task.id);
                            }
                          }}
                          title="刪除任務"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })
      ) : (
        <div className="empty-state">
          <CheckCircle size={48} strokeWidth={1} />
          <h4 className="empty-title">沒有找到任務</h4>
          <p className="empty-desc">太棒了！目前的清單非常乾淨，點擊右上角新增任務吧！</p>
        </div>
      )}
    </div>
  );
}
