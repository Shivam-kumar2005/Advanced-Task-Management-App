'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Task, TaskFilters, TaskStatus } from '../types';
import { Column } from './Column';
import { Filters } from './Filters';
import { TaskModal } from './TaskModal';
import styles from './components.module.css';

// Default tasks to show on first load
const DEFAULT_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Configure Local Storage',
    description: 'Persist task items and order across page reloads using the browser LocalStorage API.',
    status: 'completed',
    priority: 'medium',
    dueDate: new Date(Date.now() - 86400000).toISOString().split('T')[0], // Yesterday
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    order: 0,
  },
  {
    id: 'task-2',
    title: 'Implement Task Board CRUD',
    description: 'Build Kanban columns, interactive cards, filters, and edit forms with proper validation.',
    status: 'in_progress',
    priority: 'high',
    dueDate: new Date().toISOString().split('T')[0], // Today
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    order: 0,
  },
  {
    id: 'task-3',
    title: 'Design System & Typography',
    description: 'Define global CSS variables, typography styles, and glassmorphic card overlays.',
    status: 'todo',
    priority: 'low',
    dueDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0], // 3 days from now
    createdAt: new Date().toISOString(),
    order: 0,
  },
];

export const Board: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  const [filters, setFilters] = useState<TaskFilters>({
    search: '',
    priority: 'all',
    dueDate: 'all',
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultModalStatus, setDefaultModalStatus] = useState<TaskStatus>('todo');

  const draggedTaskIdRef = useRef<string | null>(null);
  const overTaskIdRef = useRef<string | null>(null);

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem('taskflow_tasks');
    if (saved) {
      try {
        setTasks(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse saved tasks:', e);
        setTasks(DEFAULT_TASKS);
      }
    } else {
      setTasks(DEFAULT_TASKS);
    }
    setIsMounted(true);
  }, []);

  // Save to local storage
  useEffect(() => {
    if (isMounted) {
      localStorage.setItem('taskflow_tasks', JSON.stringify(tasks));
    }
  }, [tasks, isMounted]);

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent, id: string) => {
    draggedTaskIdRef.current = id;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
    
    // Add dragging class for styling
    const target = e.currentTarget as HTMLElement;
    target.classList.add('dragging');
  };

  const handleDragEnd = (e: React.DragEvent) => {
    draggedTaskIdRef.current = null;
    overTaskIdRef.current = null;
    
    // Remove dragging class
    const target = e.currentTarget as HTMLElement;
    target.classList.remove('dragging');
  };

  const handleDragOverCard = (e: React.DragEvent, targetTaskId: string) => {
    e.preventDefault();
    if (draggedTaskIdRef.current !== targetTaskId) {
      overTaskIdRef.current = targetTaskId;
    }
  };

  const handleDropColumn = (e: React.DragEvent, columnStatus: TaskStatus) => {
    e.preventDefault();
    const draggedId = draggedTaskIdRef.current;
    if (!draggedId) return;

    const targetTaskId = overTaskIdRef.current;

    setTasks((prevTasks) => {
      const draggedTask = prevTasks.find((t) => t.id === draggedId);
      if (!draggedTask) return prevTasks;

      const otherTasks = prevTasks.filter((t) => t.id !== draggedId);
      const targetTask = targetTaskId ? otherTasks.find((t) => t.id === targetTaskId) : null;

      let updatedTasks: Task[] = [];

      if (targetTask && targetTask.status === columnStatus) {
        // Drop on specific task card inside the target status column
        const columnTasks = otherTasks
          .filter((t) => t.status === columnStatus)
          .sort((a, b) => a.order - b.order);
        
        const targetIndex = columnTasks.findIndex((t) => t.id === targetTaskId);

        const updatedColumnTasks = [...columnTasks];
        const updatedDraggedTask = { ...draggedTask, status: columnStatus };
        updatedColumnTasks.splice(targetIndex, 0, updatedDraggedTask);

        updatedColumnTasks.forEach((t, i) => {
          t.order = i;
        });

        const otherColumnTasks = otherTasks.filter((t) => t.status !== columnStatus);
        updatedTasks = [...otherColumnTasks, ...updatedColumnTasks];
      } else {
        // Drop on column container directly, append task to the end
        const columnTasks = otherTasks
          .filter((t) => t.status === columnStatus)
          .sort((a, b) => a.order - b.order);

        const updatedDraggedTask = {
          ...draggedTask,
          status: columnStatus,
          order: columnTasks.length,
        };

        const updatedColumnTasks = [...columnTasks, updatedDraggedTask];
        updatedColumnTasks.forEach((t, i) => {
          t.order = i;
        });

        const otherColumnTasks = otherTasks.filter((t) => t.status !== columnStatus);
        updatedTasks = [...otherColumnTasks, ...updatedColumnTasks];
      }

      return updatedTasks;
    });

    overTaskIdRef.current = null;
  };

  // Add / Edit / Delete task logic
  const handleOpenCreateModal = (status: TaskStatus = 'todo') => {
    setEditingTask(null);
    setDefaultModalStatus(status);
    setModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleDeleteTask = (id: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      setTasks((prev) => {
        const filtered = prev.filter((t) => t.id !== id);
        // Re-order remaining tasks within their respective columns
        const statuses: TaskStatus[] = ['todo', 'in_progress', 'completed'];
        let updated: Task[] = [];
        
        statuses.forEach((status) => {
          const columnTasks = filtered
            .filter((t) => t.status === status)
            .sort((a, b) => a.order - b.order);
          columnTasks.forEach((t, i) => {
            t.order = i;
          });
          updated = [...updated, ...columnTasks];
        });
        
        return updated;
      });
    }
  };

  const handleModalSubmit = (taskData: Omit<Task, 'id' | 'createdAt' | 'order'>) => {
    if (editingTask) {
      // Edit mode
      setTasks((prev) => {
        const updated = prev.map((t) => {
          if (t.id === editingTask.id) {
            // Check if status changed
            const statusChanged = t.status !== taskData.status;
            return {
              ...t,
              ...taskData,
              // If status changed, we append to the end of the new column, else keep order
              order: statusChanged ? 9999 : t.order,
            };
          }
          return t;
        });

        // Clean up and normalize orders
        const statuses: TaskStatus[] = ['todo', 'in_progress', 'completed'];
        let normalized: Task[] = [];
        
        statuses.forEach((status) => {
          const columnTasks = updated
            .filter((t) => t.status === status)
            .sort((a, b) => a.order - b.order);
          columnTasks.forEach((t, i) => {
            t.order = i;
          });
          normalized = [...normalized, ...columnTasks];
        });

        return normalized;
      });
    } else {
      // Create mode
      const newId = `task-${Date.now()}`;
      setTasks((prev) => {
        const columnTasks = prev.filter((t) => t.status === taskData.status);
        const newTask: Task = {
          ...taskData,
          id: newId,
          createdAt: new Date().toISOString(),
          order: columnTasks.length,
        };
        return [...prev, newTask];
      });
    }
    setModalOpen(false);
    setEditingTask(null);
  };

  // Filtering Logic
  const getFilteredTasks = () => {
    return tasks.filter((task) => {
      // Search matches title or description
      const searchMatch =
        task.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        task.description.toLowerCase().includes(filters.search.toLowerCase());

      // Priority matches
      const priorityMatch = filters.priority === 'all' || task.priority === filters.priority;

      // Due date matches
      let dueDateMatch = true;
      if (task.dueDate) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const dueDate = new Date(task.dueDate);
        dueDate.setHours(0, 0, 0, 0);

        const diffTime = dueDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (filters.dueDate === 'overdue') {
          dueDateMatch = diffDays < 0 && task.status !== 'completed';
        } else if (filters.dueDate === 'today') {
          dueDateMatch = diffDays === 0;
        } else if (filters.dueDate === 'this_week') {
          dueDateMatch = diffDays >= 0 && diffDays <= 7;
        } else if (filters.dueDate === 'future') {
          dueDateMatch = diffDays > 7;
        }
      } else {
        // If task has no due date, it is excluded if filtering by a specific due date range
        if (filters.dueDate !== 'all') {
          dueDateMatch = false;
        }
      }

      return searchMatch && priorityMatch && dueDateMatch;
    });
  };

  const filteredTasks = getFilteredTasks();

  const getColumnTasks = (status: TaskStatus) => {
    return filteredTasks
      .filter((t) => t.status === status)
      .sort((a, b) => a.order - b.order);
  };

  // Server-side rendering safe fallback
  if (!isMounted) {
    return (
      <div className={styles.boardContainer}>
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
          Loading your Board...
        </div>
      </div>
    );
  }

  return (
    <div className={styles.boardContainer}>
      <Filters
        filters={filters}
        onChangeFilters={setFilters}
        onAddTask={() => handleOpenCreateModal('todo')}
      />

      <main className={styles.board}>
        <Column
          title="To Do"
          status="todo"
          tasks={getColumnTasks('todo')}
          onEditTask={handleOpenEditModal}
          onDeleteTask={handleDeleteTask}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragOverCard={handleDragOverCard}
          onDropColumn={handleDropColumn}
        />
        <Column
          title="In Progress"
          status="in_progress"
          tasks={getColumnTasks('in_progress')}
          onEditTask={handleOpenEditModal}
          onDeleteTask={handleDeleteTask}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragOverCard={handleDragOverCard}
          onDropColumn={handleDropColumn}
        />
        <Column
          title="Completed"
          status="completed"
          tasks={getColumnTasks('completed')}
          onEditTask={handleOpenEditModal}
          onDeleteTask={handleDeleteTask}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragOverCard={handleDragOverCard}
          onDropColumn={handleDropColumn}
        />
      </main>

      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleModalSubmit}
        task={editingTask}
        defaultStatus={defaultModalStatus}
      />
    </div>
  );
};
