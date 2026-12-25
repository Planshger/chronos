// prettier-ignore
import { Box, Button, Checkbox, Chip, Dialog, DialogContent, FormControlLabel, IconButton, Paper, Stack, Tooltip, Typography, useTheme } from '@mui/material';
import { initialTaskItem, TaskItem } from '../../models/task_model';
import { Add, CheckCircle, CheckCircleOutlineOutlined, Close, Delete, Edit, ExpandMore } from '@mui/icons-material';
import { injectMobxStore, Loader, TaskType } from '../../../../shared';
import TaskCreateDialogContent from './TaskCreateDialogContent';
import TaskEditDialogContent from './TaskEditDialogContent';
import { ScheduleModal } from '../../stores/ScheduleStore';
import ScheduleStore from '../../stores/ScheduleStore';
import { useEffect, useState } from 'react';
import { TaskDialogTitle } from './TaskDialogContent.style';

interface TaskDialogContentProps {
  dayTasks: TaskItem[];
  scheduleStore: ScheduleStore;
}

function TaskDialogContent({ dayTasks, scheduleStore }: TaskDialogContentProps) {
  const theme = useTheme();
  const { activeModal } = scheduleStore;
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [expandedTaskId, setExpandedTaskId] = useState<string>();
  const [editedTask, setEditedTask] = useState<string>();

  const allSelected = dayTasks.length > 0 && selectedIds.length === dayTasks.length;
  const someSelected = selectedIds.length > 0 && !allSelected;

  const toggleAll = () => {
    setSelectedIds(selectedIds.length > 0 ? [] : dayTasks.map((t) => t.id));
  };

  const toggleOne = (id: string, checked: boolean) => {
    setSelectedIds((prev) => (checked ? [...prev, id] : prev.filter((x) => x !== id)));
  };

  const changeActiveModal = (modal: ScheduleModal) => {
    scheduleStore.setActiveModal(modal);
  };

  const setEditModal = (taskId: string) => {
    changeActiveModal(ScheduleModal.TaskEdit);
    setEditedTask(taskId);
  };

  const closeModal = () => {
    scheduleStore.setActiveModal(null);
  };

  const deleteTaskButton = () => {
    scheduleStore.onDeleteTasks(selectedIds);
    setSelectedIds([]);

    if (selectedIds.length === dayTasks.length) {
      closeModal();
    }
  };

  useEffect(() => {
    setSelectedIds([]);
    setExpandedTaskId(undefined);
  }, [activeModal]);

  return (
    <Dialog open={activeModal !== null} maxWidth="sm" fullWidth>
      <TaskDialogTitle>
        {activeModal === ScheduleModal.TaskCreate && 'Новое событие'}

        {activeModal === ScheduleModal.TasksList && 'События дня'}

        {activeModal === ScheduleModal.TaskEdit && 'Редактирование'}

        <Stack direction="row" spacing={1}>
          {activeModal === ScheduleModal.TasksList && selectedIds.length > 0 && (
            <Button size="small" color="error" startIcon={<Delete fontSize="small" />} onClick={deleteTaskButton}>
              Удалить ({selectedIds.length})
            </Button>
          )}

          {activeModal === ScheduleModal.TasksList && (
            <IconButton size="small" onClick={() => changeActiveModal(ScheduleModal.TaskCreate)}>
              <Add fontSize="small" color="primary" />
            </IconButton>
          )}

          <IconButton size="small" onClick={closeModal}>
            <Close fontSize="small" sx={{ color: 'grey.500' }} />
          </IconButton>
        </Stack>
      </TaskDialogTitle>

      <DialogContent dividers sx={{ py: 3 }}>
        {activeModal === ScheduleModal.TasksList && (
          <Stack spacing={2}>
            {dayTasks.length > 0 && (
              <FormControlLabel
                label={allSelected || someSelected ? 'Снять выделение' : 'Выбрать все'}
                control={<Checkbox size="small" checked={allSelected} indeterminate={someSelected} onChange={toggleAll} />}
              />
            )}

            {dayTasks.map((task) => (
              <Paper
                key={task.id}
                variant="outlined"
                sx={{
                  p: 2,
                  borderRadius: 3,
                  borderColor: task.completed ? 'success.light' : undefined,
                  transition: 'background-color 0.2s, border-color 0.2s',
                  ...(task.completed && {
                    backgroundColor: (theme) => `${theme.palette.success.main}12`,
                  }),
                }}
              >
                <Stack
                  direction="row"
                  sx={{
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    position: 'relative',
                  }}
                >
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                    <Checkbox
                      size="small"
                      checked={selectedIds.includes(task.id)}
                      onChange={(e) => toggleOne(task.id, e.target.checked)}
                    />

                    <Box sx={{ minWidth: 0 }}>
                      <Chip
                        label={task.type === TaskType.Meeting ? 'Встреча' : 'Задача'}
                        size="small"
                        color={task.type === TaskType.Meeting ? 'secondary' : 'primary'}
                        sx={{ mb: 0.5, fontSize: '0.6rem', height: 20 }}
                      />

                      <Typography
                        variant="body2"
                        sx={{
                          textDecoration: task.completed ? 'line-through' : 'none',
                          textDecorationColor: 'success.main',
                          textDecorationThickness: '2px',
                          color: task.completed ? 'text.secondary' : 'text.primary',
                          transition: 'color 0.2s',
                        }}
                      >
                        {task.title}
                      </Typography>
                    </Box>
                  </Stack>

                  <Stack direction="row" spacing={0.25} sx={{ alignItems: 'center', flexShrink: 0 }}>
                    <Tooltip title={task.completed ? 'Вернуть в работу' : 'Отметить выполненной'}>
                      <span>
                        <IconButton
                          size="small"
                          aria-label={task.completed ? 'Вернуть задачу в работу' : 'Отметить задачу выполненной'}
                          disabled={scheduleStore.loading}
                          onClick={() => scheduleStore.handleToggleTaskCompletion(task)}
                          sx={{ color: task.completed ? 'success.main' : 'text.secondary' }}
                        >
                          {task.completed ? <CheckCircle fontSize="small" /> : <CheckCircleOutlineOutlined fontSize="small" />}
                        </IconButton>
                      </span>
                    </Tooltip>

                    <IconButton size="small" onClick={() => setEditModal(task.id)} aria-label="Редактировать задачу">
                      <Edit fontSize="small" sx={{ color: theme.palette.text.primary }} />
                    </IconButton>

                    <IconButton
                      size="small"
                      onClick={() => setExpandedTaskId(expandedTaskId === task.id ? '' : task.id)}
                      aria-label={expandedTaskId === task.id ? 'Свернуть описание' : 'Показать описание'}
                    >
                      <ExpandMore
                        sx={{
                          transition: 'transform 0.2s',
                          transform: expandedTaskId === task.id ? 'rotate(180deg)' : 'none',
                          color: 'grey.500',
                        }}
                      />
                    </IconButton>
                  </Stack>
                </Stack>

                {expandedTaskId === task.id && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 1, pt: 1, borderTop: `1px solid ${theme.custom.border.light}` }}
                  >
                    {task.description || 'Нет описания'}
                  </Typography>
                )}
              </Paper>
            ))}
          </Stack>
        )}

        {activeModal === ScheduleModal.TaskCreate && <TaskCreateDialogContent />}

        {activeModal === ScheduleModal.TaskEdit && (
          <TaskEditDialogContent task={dayTasks.find((i) => i.id === editedTask) ?? initialTaskItem} />
        )}

        {scheduleStore.loading && <Loader size={80} />}
      </DialogContent>
    </Dialog>
  );
}

export default injectMobxStore('scheduleStore', TaskDialogContent);
