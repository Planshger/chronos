export default interface PlanModel {
  id?: number;
  name: string;
  price: number;
  features: string[];
  description: string;
  duration_days: number;
  popular: boolean;
  trial: boolean;
  active: boolean;
}

export const initialPlan: PlanModel = {
  id: 0,
  name: '',
  price: 0,
  features: [],
  description: '',
  duration_days: 0,
  popular: false,
  trial: false,
  active: false,
};

export interface PlanDTO {
  name: string;
  price: number;
  features: string[];
  description: string;
  duration_days: number;
  popular: boolean;
  trial: boolean;
  active: boolean;
}
