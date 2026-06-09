'use client';

import React from 'react';
import { Search, Plus } from 'lucide-react';
import { TaskFilters, TaskPriority } from '../types';
import styles from './components.module.css';

interface FiltersProps {
  filters: TaskFilters;
  onChangeFilters: (filters: TaskFilters) => void;
  onAddTask: () => void;
}

export const Filters: React.FC<FiltersProps> = ({
  filters,
  onChangeFilters,
  onAddTask,
}) => {
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChangeFilters({
      ...filters,
      search: e.target.value,
    });
  };

  const handlePriorityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChangeFilters({
      ...filters,
      priority: e.target.value as TaskPriority | 'all',
    });
  };

  const handleDueDateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChangeFilters({
      ...filters,
      dueDate: e.target.value as TaskFilters['dueDate'],
    });
  };

  return (
    <div className={styles.filtersContainer}>
      <div className={styles.searchWrapper}>
        <Search size={16} className={styles.searchIcon} />
        <input
          type="text"
          placeholder="Search by title or description..."
          value={filters.search}
          onChange={handleSearchChange}
          className={styles.searchInput}
          aria-label="Search tasks"
        />
      </div>

      <div className={styles.filterControls}>
        <select
          value={filters.priority}
          onChange={handlePriorityChange}
          className={styles.filterSelect}
          aria-label="Filter by Priority"
        >
          <option value="all">All Priorities</option>
          <option value="low">Low Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="high">High Priority</option>
        </select>

        <select
          value={filters.dueDate}
          onChange={handleDueDateChange}
          className={styles.filterSelect}
          aria-label="Filter by Due Date"
        >
          <option value="all">All Due Dates</option>
          <option value="overdue">Overdue Tasks</option>
          <option value="today">Due Today</option>
          <option value="this_week">Due This Week</option>
          <option value="future">Upcoming/Future</option>
        </select>

        <button
          onClick={onAddTask}
          className={styles.createButton}
          aria-label="Add New Task"
        >
          <Plus size={16} />
          <span>New Task</span>
        </button>
      </div>
    </div>
  );
};
