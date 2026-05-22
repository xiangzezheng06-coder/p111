import React, { useState } from 'react';
import { useTasks } from '../context/TaskContext';
import { X, Check } from 'lucide-react';

export default function ProjectModal({ onClose }) {
  const { addProject } = useTasks();
  const [name, setName] = useState('');
  
  // Curated, modern HSL-based palette
  const colors = [
    '#6366f1', // Violet
    '#0ea5e9', // Sky Blue
    '#10b981', // Emerald
    '#f59e0b', // Amber
    '#f43f5e', // Rose
    '#d946ef', // Fuchsia
    '#64748b'  // Slate
  ];

  const [selectedColor, setSelectedColor] = useState(colors[0]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('請輸入專案分類名稱');
      return;
    }

    addProject({
      name: name.trim(),
      color: selectedColor
    });

    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content animate-scale-in" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">新增專案分類</h3>
          <button className="close-btn" onClick={onClose} title="關閉">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {/* Project Name */}
            <div className="form-group">
              <label htmlFor="project-name" className="form-label">
                分類名稱
              </label>
              <input
                type="text"
                id="project-name"
                placeholder="例如：健身、財務、旅遊..."
                className="form-control"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
                required
              />
            </div>

            {/* Color Picker */}
            <div className="form-group">
              <label className="form-label">選擇主題顏色</label>
              <div className="color-options">
                {colors.map((color) => {
                  const isSelected = selectedColor === color;
                  return (
                    <button
                      key={color}
                      type="button"
                      className={`color-option-btn ${isSelected ? 'selected' : ''}`}
                      onClick={() => setSelectedColor(color)}
                      style={{ backgroundColor: `${color}15` }} // Light background for hover/selected
                      title={color}
                    >
                      <span
                        className="color-option-dot"
                        style={{
                          backgroundColor: color,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        {isSelected && <Check size={10} color="white" strokeWidth={3} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              取消
            </button>
            <button type="submit" className="btn btn-primary">
              建立
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
