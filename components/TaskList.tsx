import React from 'react';
import { Task } from '../types';
import { TaskItem } from './TaskItem';

interface TaskListProps {
  tasks: Task[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, newTitle: string) => void;
  themeColor: string;
  emptyMessage?: string;
}

export const TaskList: React.FC<TaskListProps> = ({ tasks, onToggle, onDelete, onEdit, themeColor, emptyMessage = "No tasks found" }) => {
  if (tasks.length === 0) {
    return (
      <div className="text-center py-8 opacity-50">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map(task => (
        <TaskItem 
            key={task.id} 
            task={task} 
            onToggle={onToggle} 
            onDelete={onDelete}
            onEdit={onEdit}
            themeColor={themeColor}
        />
      ))}
    </div>
  );
};