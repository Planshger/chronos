import { Grid, Stack, Typography } from '@mui/material';
import { BarChart } from '@mui/icons-material';
import { AnalyticsChartPanel, AnalyticsSummaryCard } from '../style/AnalyticsSettings.style';
import { initialStatisticsModel, StatisticsModel } from './models/analytics_model';
import { useCallback, useEffect, useState } from 'react';
import { getStatistics } from './datasources/analytics_data_source';
import { injectMobxStore, Loader, TaskType, useLoading } from '../../../../../shared';
import { AuthStore } from '../../../../auth';

interface AnalyticsSettingsProps {
  authStore: AuthStore;
}

function AnalyticsSettings({ authStore }: AnalyticsSettingsProps) {
  const { withLoading } = useLoading();

  const [statistics, setStatistics] = useState<StatisticsModel[]>(initialStatisticsModel);
  const [loading, setLoading] = useState<boolean>(false);

  const fetchStatistics = useCallback(
    (userId: number) => {
      withLoading(async () => {
        const stats = await getStatistics(userId);
        setStatistics(stats);
      }, setLoading);
    },
    [withLoading],
  );

  const fromMeeting = useCallback((): number => {
    return statistics.filter((stat) => stat.type === TaskType.Meeting).length;
  }, [statistics]);

  const fromTask = useCallback((): number => {
    return statistics.filter((stat) => stat.type === TaskType.Task).length;
  }, [statistics]);

  const totalCompletedTasks = useCallback((): number => {
    return statistics.reduce((total, stat) => total + stat.completedTasks, 0);
  }, [statistics]);

  useEffect(() => {
    fetchStatistics(authStore.user?.id);
  }, [authStore.user?.id, fetchStatistics]);

  return (
    <Stack spacing={3}>
      <Grid container spacing={2}>
        <AnalyticsSummaryCard tone="primary">
          <Typography variant="h4">{totalCompletedTasks()}</Typography>
          <Typography variant="caption">Задач выполнено</Typography>
        </AnalyticsSummaryCard>

        <AnalyticsSummaryCard tone="secondary">
          <Typography variant="h4">{fromMeeting()}</Typography>
          <Typography variant="caption">Встречи</Typography>
        </AnalyticsSummaryCard>

        <AnalyticsSummaryCard tone="secondary">
          <Typography variant="h4">{fromTask()}</Typography>
          <Typography variant="caption">Задачи</Typography>
        </AnalyticsSummaryCard>
      </Grid>

      <AnalyticsChartPanel>
        <BarChart sx={{ fontSize: 40, opacity: 0.3, mb: 1 }} />

        <Typography variant="body2">График активности</Typography>
      </AnalyticsChartPanel>

      {loading && <Loader size={80} />}
    </Stack>
  );
}

export default injectMobxStore('authStore', AnalyticsSettings);
