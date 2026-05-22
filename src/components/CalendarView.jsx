import React, { useState } from 'react';
import { useTasks } from '../context/TaskContext';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';

export default function CalendarView({ onOpenTaskModal, onEditTask }) {
  const { getFilteredTasks } = useTasks();
  const [currentDate, setCurrentDate] = useState(new Date());

  const filteredTasks = getFilteredTasks();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Navigation handlers
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // Generate calendar days
  const firstDayOfMonth = new Date(year, month, 1);
  const startDayOfWeek = firstDayOfMonth.getDay(); // 0: Sunday, 6: Saturday
  const totalDays = new Date(year, month + 1, 0).getDate();
  const prevMonthTotalDays = new Date(year, month, 0).getDate();

  const cells = [];

  // Previous month padding days
  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    cells.push({
      day: prevMonthTotalDays - i,
      type: 'prev',
      dateStr: getFormattedDateStr(year, month - 1, prevMonthTotalDays - i)
    });
  }

  // Current month days
  for (let i = 1; i <= totalDays; i++) {
    cells.push({
      day: i,
      type: 'current',
      dateStr: getFormattedDateStr(year, month, i)
    });
  }

  // Next month padding days to make grid complete (typically 42 cells, i.e., 6 rows)
  const remainingCells = 42 - cells.length;
  for (let i = 1; i <= remainingCells; i++) {
    cells.push({
      day: i,
      type: 'next',
      dateStr: getFormattedDateStr(year, month + 1, i)
    });
  }

  // Format helper for YYYY-MM-DD
  function getFormattedDateStr(y, m, d) {
    let targetYear = y;
    let targetMonth = m;
    
    if (targetMonth < 0) {
      targetMonth = 11;
      targetYear -= 1;
    } else if (targetMonth > 11) {
      targetMonth = 0;
      targetYear += 1;
    }

    const mm = String(targetMonth + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    return `${targetYear}-${mm}-${dd}`;
  }

  const todayStr = new Date().toISOString().split('T')[0];
  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
  const monthNames = [
    '一月', '二月', '三月', '四月', '五月', '六月',
    '七月', '八月', '九月', '十月', '十一月', '十二月'
  ];

  // Group tasks by their due date for quick lookup
  const tasksByDate = {};
  filteredTasks.forEach((task) => {
    if (task.dueDate) {
      if (!tasksByDate[task.dueDate]) {
        tasksByDate[task.dueDate] = [];
      }
      tasksByDate[task.dueDate].push(task);
    }
  });

  return (
    <div className="calendar-container animate-scale-in">
      {/* Calendar Top Header */}
      <div className="calendar-header">
        <h3 className="calendar-month-year">
          {year}年 {monthNames[month]}
        </h3>
        <div className="calendar-nav-buttons">
          <button
            className="calendar-nav-btn"
            onClick={handlePrevMonth}
            title="上個月"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            className="calendar-nav-btn"
            onClick={() => setCurrentDate(new Date())}
            style={{ fontSize: '0.75rem', fontWeight: 600, padding: '0 8px', width: 'auto' }}
            title="回到今天"
          >
            今天
          </button>
          <button
            className="calendar-nav-btn"
            onClick={handleNextMonth}
            title="下個月"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Weekdays Labels */}
      <div className="calendar-grid-header">
        {weekdays.map((day) => (
          <div key={day} className="calendar-day-name">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Day Grid */}
      <div className="calendar-grid">
        {cells.map((cell, index) => {
          const isToday = cell.dateStr === todayStr;
          const dayTasks = tasksByDate[cell.dateStr] || [];
          const isOtherMonth = cell.type !== 'current';

          return (
            <div
              key={`${cell.dateStr}-${index}`}
              className={`calendar-cell ${isOtherMonth ? 'other-month' : ''} ${
                isToday ? 'today' : ''
              }`}
              onClick={(e) => {
                // If user clicks cell itself, open Add Task modal with this date prefilled
                if (e.target.className.includes('calendar-cell') || e.target.className.includes('calendar-day-header-number')) {
                  onOpenTaskModal({ dueDate: cell.dateStr });
                }
              }}
            >
              <div className="calendar-day-header-number">{cell.day}</div>
              <div className="calendar-day-tasks-container">
                {dayTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`calendar-task-item priority-${task.priority} ${
                      task.completed ? 'completed' : ''
                    }`}
                    onClick={(e) => {
                      e.stopPropagation(); // Avoid triggering cell click
                      onOpenTaskModal(task); // Edit this task
                    }}
                    title={`${task.title}${task.description ? ` - ${task.description}` : ''}`}
                  >
                    {task.title}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
