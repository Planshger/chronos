import { Box, Button, Modal, Stack, Switch, TextField, Typography, useTheme } from '@mui/material';
import { deletePlans, getAllPlans, initialPlan, PlanDTO, PlanModel } from '../../../plans';
import { injectMobxStore, useLoading, useApiError, NumberField, Loader } from '../../../../shared';
import { useCallback, useEffect, useState } from 'react';
import SettingsStore from '../../stores/SettingsStore';
import { Close } from '@mui/icons-material';
import { AdminPlanModalContent, AdminPlanModalCloseButton } from './style/AdminEditManagePlansSettings.style';

interface AdminEditManagePlansSettingsProps {
  settingsStore: SettingsStore;
  updatePlan: (plan: PlanModel) => Promise<void>;
  setPlans: (plans: PlanModel[]) => void;
  addPlan: (plan: PlanModel) => Promise<void>;
  onClose: () => void;
  open: boolean;
  plan: PlanModel;
  isCreate?: boolean;
}

function monthsToDisplay(days: number, isTrial?: boolean): number {
  return isTrial ? days : Math.round(days / 30);
}

function daysToBackend(value: number, isTrial?: boolean): number {
  return isTrial ? value : Math.round(value * 30);
}

function textToFeatures(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function featuresToText(features: string[] | undefined | null): string {
  if (!features) return '';
  return features.join('\n');
}

function arraysEqual(a: string[] | undefined, b: string[] | undefined): boolean {
  const arrA = a ?? [];
  const arrB = b ?? [];
  if (arrA.length !== arrB.length) return false;
  return arrA.every((item, i) => item === arrB[i]);
}

function AdminEditManagePlansSettings({
  settingsStore,
  updatePlan,
  onClose,
  open,
  plan,
  setPlans,
  isCreate,
  addPlan,
}: AdminEditManagePlansSettingsProps) {
  const [editedPlan, setEditedPlan] = useState<PlanModel>(isCreate ? initialPlan : plan);
  const { withLoading } = useLoading();
  const { showError } = useApiError();
  const theme = useTheme();

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditedPlan((prev) => {
      return { ...prev, [name]: value };
    });
  }, []);

  const handleFeaturesChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setEditedPlan((prev) => ({ ...prev, features: textToFeatures(e.target.value) }));
  }, []);

  const handleValueChange = useCallback(
    (name: keyof PlanModel, value: number | null) => {
      setEditedPlan((prev) => ({ ...prev, [name]: value ?? plan[name] }));
    },
    [plan],
  );

  const handleTrialChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setEditedPlan((prev) => ({
      ...prev,
      trial: e.target.checked,
      durationOfActivity: e.target.checked ? daysToBackend(prev.duration_days, false) : monthsToDisplay(prev.duration_days, false),
    }));
  }, []);

  const handlePopularChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setEditedPlan((prev) => ({ ...prev, popular: e.target.checked }));
  }, []);

  const handleActiveChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setEditedPlan((prev) => ({ ...prev, active: e.target.checked }));
  }, []);

  const handleDeletePlan = useCallback(
    async (id: number) => {
      await withLoading(async () => {
        await deletePlans(id);
        const plans = await getAllPlans();
        setPlans(plans);
        onClose();
      }, settingsStore.setLoading);
    },
    [settingsStore, setPlans, onClose, withLoading],
  );

  const handleDeleteEditedPlan = useCallback(() => handleDeletePlan(editedPlan.id ?? 0), [handleDeletePlan, editedPlan.id]);

  function modelFromDTO(plan: PlanModel): PlanDTO {
    return {
      name: plan.name,
      price: plan.price,
      features: plan.features,
      description: plan.description,
      duration_days: plan.duration_days,
      popular: plan.popular,
      trial: plan.trial,
      active: plan.active,
    };
  }

  const handleSave = useCallback(async () => {
    const planToSend: PlanModel = {
      ...editedPlan,
      duration_days: daysToBackend(editedPlan.duration_days, editedPlan.trial),
      features: editedPlan.features ?? [],
    };

    const allKeys = new Set<keyof PlanDTO>([
      ...(Object.keys(plan) as (keyof PlanDTO)[]),
      ...(Object.keys(planToSend) as (keyof PlanDTO)[]),
    ]);

    const isChanged = [...allKeys].some((key) => {
      if (key === 'features') return !arraysEqual(planToSend.features, plan.features);
      return planToSend[key] !== plan[key];
    });
    if (!isChanged) {
      onClose();
      return;
    }

    try {
      if (isCreate) {
        await addPlan(modelFromDTO(planToSend));
      } else {
        await updatePlan(planToSend);
      }
      onClose();
    } catch (error) {
      showError(error);
    }
  }, [plan, editedPlan, updatePlan, onClose, addPlan, isCreate, showError]);

  useEffect(() => {
    setEditedPlan({
      ...plan,
      duration_days: monthsToDisplay(plan.duration_days, plan.trial),
    });
  }, [plan]);

  return (
    <Modal open={open} aria-labelledby="modal-modal-title" aria-describedby="modal-modal-description">
      <AdminPlanModalContent>
        <AdminPlanModalCloseButton aria-label="close" onClick={onClose}>
          <Close />
        </AdminPlanModalCloseButton>

        <Typography variant="h6" align="center" sx={{ mt: 2, mb: 2 }}>
          {isCreate ? 'Создать тарифный план' : 'Редактировать тарифный план'}{' '}
          <Box component="span" sx={{ color: 'primary.main', textDecoration: 'underline' }}>
            {editedPlan.name}
          </Box>
        </Typography>

        <Stack spacing={2} sx={{ mt: 3 }}>
          <TextField
            name="name"
            id="outlined-basic"
            label="Название"
            variant="standard"
            value={editedPlan.name}
            onChange={handleChange}
            sx={{ '& input::-webkit-contacts-auto-fill-button': { visibility: 'hidden' } }}
          />

          <TextField
            name="description"
            id="filled-textarea"
            label="Описание"
            variant="filled"
            multiline
            value={editedPlan.description}
            onChange={handleChange}
            sx={{ '& input::-webkit-contacts-auto-fill-button': { visibility: 'hidden' } }}
          />

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
            <NumberField
              name="price"
              label="Прайс(RUB)"
              size="small"
              value={editedPlan.price}
              onValueChange={(value) => handleValueChange('price', value)}
            />

            <NumberField
              name="durationOfActivity"
              label={`Длительность(${editedPlan.trial ? 'дней' : 'месяц'})`}
              size="small"
              value={editedPlan.duration_days}
              onValueChange={(value) => handleValueChange('duration_days', value)}
            />
          </Stack>

          <TextField
            name="features"
            id="features-textarea"
            label="Возможности (по одной на строку)"
            variant="filled"
            multiline
            minRows={4}
            value={featuresToText(editedPlan.features)}
            onChange={handleFeaturesChange}
            sx={{ '& input::-webkit-contacts-auto-fill-button': { visibility: 'hidden' } }}
          />

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ position: 'relative' }}>
            <Stack direction="row">
              <Typography variant="h6" sx={{ fontSize: '15px', pt: 0.8 }}>
                Пробный
              </Typography>

              <Switch checked={editedPlan.trial ?? false} onChange={handleTrialChange} color="secondary" />
            </Stack>

            <Stack direction="row">
              <Typography variant="h6" sx={{ fontSize: '15px', pt: 0.8 }}>
                Популярный
              </Typography>

              <Switch checked={editedPlan.popular ?? false} onChange={handlePopularChange} color="secondary" />
            </Stack>

            <Stack direction="row">
              <Typography variant="h6" sx={{ fontSize: '15px', pt: 0.8 }}>
                Активный
              </Typography>

              <Switch checked={editedPlan.active ?? false} onChange={handleActiveChange} color="secondary" />
            </Stack>

            {!isCreate && (
              <Button
                variant="text"
                color="error"
                onClick={handleDeleteEditedPlan}
                sx={{ alignSelf: { xs: 'flex-start', sm: 'center' }, ml: { sm: 'auto' } }}
              >
                Удалить
              </Button>
            )}
          </Stack>
        </Stack>

        <Stack direction={{ xs: 'column-reverse', sm: 'row' }} spacing={2} sx={{ mt: 3, justifyContent: 'center' }}>
          <Button variant="contained" color="primary" onClick={handleSave} sx={{ color: theme.palette.text.primary }}>
            {isCreate ? 'Создать' : 'Сохранить'}
          </Button>

          <Button variant="outlined" color="secondary" onClick={onClose}>
            Отмена
          </Button>
        </Stack>

        {settingsStore.loading && <Loader size={80} />}
      </AdminPlanModalContent>
    </Modal>
  );
}

export default injectMobxStore('settingsStore', AdminEditManagePlansSettings);
