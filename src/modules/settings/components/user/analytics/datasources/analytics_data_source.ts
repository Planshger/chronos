import { apiRequest } from '../../../../../../shared';
import { StatisticsModel } from '../models/analytics_model';

export async function getStatistics(userId: number): Promise<StatisticsModel[]> {
  const params = new URLSearchParams({ userId: String(userId) });
  const data = await apiRequest<StatisticsModel[]>(`/statistics?${params.toString()}`);
  return data;
}
