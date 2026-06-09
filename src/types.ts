export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string; // YYYY-MM-DD
  createdAt: string;
  order: number;
}

export interface TaskFilters {
  search: string;
  priority: TaskPriority | 'all';
  dueDate: 'all' | 'overdue' | 'today' | 'this_week' | 'future';
}
