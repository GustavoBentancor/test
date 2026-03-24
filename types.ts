export enum ShiftStatus {
  WORKING = 'WORKING',
  DAY_OFF = 'DESCANSO',
  SICK_LEAVE = 'CERTIFICADO',
  INSURANCE = 'SEGURO',
  PAID_LEAVE = 'PAP', // Permiso Especial Pago
  PAID_HOLIDAY = 'FERIADO PAGO',
  ABSENCE = 'FALTA',
  HALF_DAY = 'MEDIO LIBRE',
  SUSPENSION = 'SUSPENSION',
  VACATION = 'LICENCIA',
}

export type FonasaPercentage = 3 | 4.5 | 6 | 8;
export type JudicialRetentionType = 'none' | 'nominal' | 'liquid';

export interface Employee {
  id: string;
  name: string;
  surname: string;
  position: string;
  hireDate: string; // YYYY-MM-DD
  isActive: boolean;
  salaryType: 'monthly';
  salaryAmount: number;
  fonasaPercentage: FonasaPercentage;
  judicialRetentionType: JudicialRetentionType;
  judicialRetentionPercentage: number;
  financialRetentionEntity: string;
  financialRetentionPercentage: number;
}

export interface Shift {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  startTime?: string; // HH:mm
  endTime?: string; // HH:mm
  status: ShiftStatus;
}

export type Action =
  | { type: 'ADD_EMPLOYEE'; payload: Employee }
  | { type: 'UPDATE_EMPLOYEE'; payload: Employee }
  | { type: 'DELETE_EMPLOYEE'; payload: { id: string } }
  | { type: 'SET_EMPLOYEES'; payload: Employee[] }
  | { type: 'UPSERT_SHIFT'; payload: Shift }
  | { type: 'REMOVE_SHIFT'; payload: { employeeId: string; date: string } }
  | { type: 'SET_SHIFTS'; payload: Shift[] }
  | { type: 'SET_OVERTIME_THRESHOLD'; payload: number };

export interface AppState {
  employees: Employee[];
  shifts: Shift[];
  overtimeThreshold: number;
}