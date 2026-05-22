import React, { useState } from 'react';
import { TaskProvider } from './context/TaskContext';
import Sidebar from './components/Sidebar';
import TaskBoard from './components/TaskBoard';
import TaskModal from './components/TaskModal';
import ProjectModal from './components/ProjectModal';
import './App.css';

export default function App() {
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [modalTask, setModalTask] = useState(null); // holds task object for edit, or prefill object, or null for add

  const handleOpenTaskModal = (task = null) => {
    setModalTask(task);
    setIsTaskModalOpen(true);
  };

  const handleCloseTaskModal = () => {
    setModalTask(null);
    setIsTaskModalOpen(false);
  };

  const handleOpenProjectModal = () => {
    setIsProjectModalOpen(true);
  };

  const handleCloseProjectModal = () => {
    setIsProjectModalOpen(false);
  };

  return (
    <TaskProvider>
      <div className="app-layout">
        {/* Sidebar Navigation */}
        <Sidebar onOpenProjectModal={handleOpenProjectModal} />

        {/* Main Work Area */}
        <TaskBoard
          onOpenTaskModal={handleOpenTaskModal}
        />

        {/* Modal overlays */}
        {isTaskModalOpen && (
          <TaskModal task={modalTask} onClose={handleCloseTaskModal} />
        )}

        {isProjectModalOpen && (
          <ProjectModal onClose={handleCloseProjectModal} />
        )}
      </div>
    </TaskProvider>
  );
}
