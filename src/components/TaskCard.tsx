'use client';

import React from 'react';
import { Calendar, Pencil, Trash2, AlertCircle } from 'lucide-react';
import { Task } from '../types';
import styles from './components.module.css';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onDragStart: (e: React.DragEvent, taskId: string) => void;
  onDragEnd: (e: React.DragEvent) => void;
  onDragOverCard: (e: React.DragEvent, targetTaskId: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onEdit,
  onDelete,
  onDragStart,
  onDragEnd,
  onDragOverCard,
}) => {
  // Helper to format due date
  const formatDueDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Helper to check due date status
  const getDueDateStatus = (dateStr: string, isCompleted: boolean) => {
    if (!dateStr || isCompleted) return { label: formatDueDate(dateStr), className: '' };

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueDate = new Date(dateStr);
    dueDate.setHours(0, 0, 0, 0);

    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return {
        label: `Overdue (${formatDueDate(dateStr)})`,
        className: styles.overdue,
        isOverdue: true,
      };
    } else if (diffDays === 0) {
      return {
        label: 'Due Today',
        className: styles.dueToday,
        isToday: true,
      };
    } else {
      return {
        label: formatDueDate(dateStr),
        className: '',
      };
    }
  };

  const { label: dueDateLabel, className: dueDateClassName, isOverdue } = getDueDateStatus(
    task.dueDate,
    task.status === 'completed'
  );

  const priorityClass =
    task.priority === 'high'
      ? styles.cardHigh
      : task.priority === 'medium'
      ? styles.cardMedium
      : styles.cardLow;

  const badgeClass =
    task.priority === 'high'
      ? styles.badgeHigh
      : task.priority === 'medium'
      ? styles.badgeMedium
      : styles.badgeLow;

  return (
    <div
      className={`${styles.card} ${priorityClass} animate-fade-in`}
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      onDragEnd={onDragEnd}
      onDragOver={(e) => onDragOverCard(e, task.id)}
    >
      <div className={styles.cardHeader}>
        <h3 className={styles.cardTitle}>{task.title}</h3>
        <div className={styles.cardActions}>
          <button
            onClick={() => onEdit(task)}
            className={`${styles.actionButton} ${styles.editBtn}`}
            title="Edit Task"
            aria-label="Edit Task"
          >
            <Pencil size={14} />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className={`${styles.actionButton} ${styles.deleteBtn}`}
            title="Delete Task"
            aria-label="Delete Task"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {task.description && <p className={styles.cardDesc}>{task.description}</p>}

      <div className={styles.cardFooter}>
        <span className={`${styles.badge} ${badgeClass}`}>{task.priority}</span>
        
        {task.dueDate && (
          <div className={`${styles.dueDateContainer} ${dueDateClassName}`}>
            {isOverdue ? <AlertCircle size={12} /> : <Calendar size={12} />}
            <span>{dueDateLabel}</span>
          </div>
        )}
      </div>
    </div>
  );
};
