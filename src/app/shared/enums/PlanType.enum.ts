// src/app/shared/constants/plan-type.enum.ts

export enum PlanType {
    Professional = '1',
    Dental = '2',
    ProfessionalAndDental = '3',
    Institutional = '4',
    Vision = '5'
  }
  
  export const PLAN_TYPE_TITLES: Record<PlanType, string> = {
    [PlanType.Professional]: 'Professional',
    [PlanType.Dental]: 'Dental',
    [PlanType.ProfessionalAndDental]: 'Professional & Dental',
    [PlanType.Institutional]: 'Institutional',
    [PlanType.Vision]: 'Vision'
  };
  