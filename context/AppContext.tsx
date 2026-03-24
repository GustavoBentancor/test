import React, { createContext, useReducer, useContext, useEffect, ReactNode } from 'react';
import { AppState, Action, Employee, Shift, FonasaPercentage, JudicialRetentionType } from '../types';

const initialState: AppState = {
  employees: [],
  shifts: [],
  overtimeThreshold: 10,
};

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
}>({
  state: initialState,
  dispatch: () => null,
});

const appReducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'ADD_EMPLOYEE':
      return { ...state, employees: [...state.employees, action.payload] };
    case 'UPDATE_EMPLOYEE':
      return {
        ...state,
        employees: state.employees.map(emp =>
          emp.id === action.payload.id ? action.payload : emp
        ),
      };
    case 'DELETE_EMPLOYEE':
      return {
        ...state,
        employees: state.employees.filter(emp => emp.id !== action.payload.id),
        shifts: state.shifts.filter(shift => shift.employeeId !== action.payload.id),
      };
    case 'SET_EMPLOYEES':
      // Ensure backward compatibility for employees stored without salary/retention info
      const employeesWithDefaults = action.payload.map(emp => ({
        ...emp,
        hireDate: emp.hireDate || '',
        salaryType: emp.salaryType || 'monthly',
        salaryAmount: emp.salaryAmount || 0,
        fonasaPercentage: emp.fonasaPercentage || 3 as FonasaPercentage,
        judicialRetentionType: emp.judicialRetentionType || 'none' as JudicialRetentionType,
        judicialRetentionPercentage: emp.judicialRetentionPercentage || 0,
        financialRetentionEntity: emp.financialRetentionEntity || '',
        financialRetentionPercentage: emp.financialRetentionPercentage || 0,
      }));
      return { ...state, employees: employeesWithDefaults };
    case 'UPSERT_SHIFT': {
      const existingShiftIndex = state.shifts.findIndex(
        s => s.employeeId === action.payload.employeeId && s.date === action.payload.date
      );
      if (existingShiftIndex > -1) {
        const newShifts = [...state.shifts];
        newShifts[existingShiftIndex] = action.payload;
        return { ...state, shifts: newShifts };
      }
      return { ...state, shifts: [...state.shifts, action.payload] };
    }
    case 'REMOVE_SHIFT': {
      return {
        ...state,
        shifts: state.shifts.filter(
          s => !(s.employeeId === action.payload.employeeId && s.date === action.payload.date)
        ),
      };
    }
    case 'SET_SHIFTS':
      return { ...state, shifts: action.payload };
    case 'SET_OVERTIME_THRESHOLD':
      return { ...state, overtimeThreshold: action.payload };
    default:
      return state;
  }
};

export const AppProvider: React.FC<{children: ReactNode}> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    try {
      const storedState = localStorage.getItem('shiftManagementState');
      if (storedState) {
        const parsedState = JSON.parse(storedState);
        dispatch({ type: 'SET_EMPLOYEES', payload: parsedState.employees || [] });
        dispatch({ type: 'SET_SHIFTS', payload: parsedState.shifts || [] });
        dispatch({ type: 'SET_OVERTIME_THRESHOLD', payload: parsedState.overtimeThreshold ?? 10 });
      }
    } catch (error) {
      console.error("Failed to load state from localStorage", error);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('shiftManagementState', JSON.stringify(state));
    } catch (error) {
      console.error("Failed to save state to localStorage", error);
    }
  }, [state]);

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
};

export const useAppContext = () => useContext(AppContext);