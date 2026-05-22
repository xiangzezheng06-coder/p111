import React, { useState, useEffect } from 'react';
import { useTasks } from '../context/TaskContext';
import { X } from 'lucide-react';

export default function TaskModal({ task, onClose }) {
  const { addTask, editTask, projects } = useTasks();

  const isEditing = task && task.id;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('medium'); // 'high', 'medium', 'low'

  // Load task fields if editing or prefill date if provided
  useEffect(() => {
    if (isEditing) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      setDueDate(task.dueDate || '');
      setCategory(task.category || '');
      setPriority(task.priority || 'medium');
    } else if (task && task.dueDate) {
      // Prefilled date from calendar click
      setDueDate(task.dueDate);
      setTitle('');
      setDescription('');
      setCategory('');
      setPriority('medium');
    } else {
      // Clean state for new task
      setTitle('');
      setDescription('');
      setDueDate('');
      setCategory('');
      setPriority('medium');
    }
  }, [task, isEditing]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      alert('請輸入任務名稱');
      return;
    }

    const taskData = {
      title: title.trim(),
      description: description.trim(),
      dueDate: dueDate || null,
      category: category || '',
      priority
    };

    if (isEditing) {
      editTask(task.id, taskData);
    } else {
      addTask(taskData);
    }
    onClose();
  };

  const priorityOptions = [
    { value: 'high', label: '高優先權', colorClass: 'high' },
    { value: 'medium', label: '中優先權', colorClass: 'medium' },
    { value: 'low', label: '低優先權', colorClass: 'low' }
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content animate-scale-in" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{isEditing ? '編輯任務' : '新增任務'}</h3>
          <button className="close-btn" onClick={onClose} title="關閉">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Task Title */}
            <div className="form-group">
              <label htmlFor="task-title" className="form-label">
                任務名稱
              </label>
              <input
                type="text"
                id="task-title"
                placeholder="例如：準備下午三點的簡報..."
                className="form-control"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
                required
              />
            </div>

            {/* Task Description */}
            <div className="form-group">
              <label htmlFor="task-desc" className="form-label">
                詳細描述 (選填)
              </label>
              <textarea
                id="task-desc"
                placeholder="輸入任務細節、連結或筆記..."
                className="form-control"
                rows="3"
                style={{ resize: 'none' }}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Date and Category */}
            <div className="form-group-row form-control-row">
              <div className="form-group">
                <label htmlFor="task-date" className="form-label">
                  到期日
                </label>
                <input
                  type="date"
                  id="task-date"
                  className="form-control"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="task-category" className="form-label">
                  專案分類
                </label>
                <select
                  id="task-category"
                  className="form-control"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="">無分類</option>
                  {projects.map((proj) => (
                    <option key={proj.id} value={proj.id}>
                      {proj.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Priority Selector */}
            <div className="form-group" style={{ marginTop: '8px' }}>
              <label className="form-label">優先程度</label>
              <div
                className="priority-selector"
                style={{
                  display: 'flex',
                  gap: '8px',
                  width: '100%'
                }}
              >
                {priorityOptions.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className={`priority-btn ${opt.value} ${
                      priority === opt.value ? 'active' : ''
                    }`}
                    onClick={() => setPriority(opt.value)}
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      border: '1px solid var(--border-color)',
                      textAlign: 'center',
                      transition: 'all var(--transition-fast)'
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              取消
            </button>
            <button type="submit" className="btn btn-primary">
              確定
            </button>
          </div>
        </form>
      </div>

      <style>{`
        /* Segmented Priority buttons styling */
        .priority-btn.high.active {
          background-color: var(--danger-light) !important;
          border-color: var(--danger) !important;
          color: var(--danger-text) !important;
        }
        .priority-btn.medium.active {
          background-color: var(--warning-light) !important;
          border-color: var(--warning) !important;
          color: var(--warning-text) !important;
        }
        .priority-btn.low.active {
          background-color: var(--accent-light) !important;
          border-color: var(--accent) !important;
          color: var(--accent) !important;
        }
        
        .priority-btn:not(.active):hover {
          background-color: var(--bg-secondary);
          color: var(--text-primary);
        }
      `}</style>
    </div>
  );
}
