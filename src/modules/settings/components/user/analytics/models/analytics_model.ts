import { TaskType } from '../../../../../../shared';

export interface StatisticsModel {
  id: number;
  userId: number;
  type: TaskType;
  totalTasks: number;
  completedTasks: number;
}

export const initialStatisticsModel: StatisticsModel[] = [
  {
    id: 0,
    userId: 0,
    type: TaskType.Task,
    totalTasks: 0,
    completedTasks: 0,
  },
];
