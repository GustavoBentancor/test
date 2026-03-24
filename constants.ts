
import { ShiftStatus } from './types';

interface StatusDetail {
    label: string;
    color: string;
    textColor: string;
}

export const SHIFT_STATUS_DETAILS: Record<ShiftStatus, StatusDetail> = {
    [ShiftStatus.WORKING]: { label: 'Trabajando', color: 'bg-blue-500', textColor: 'text-white' },
    [ShiftStatus.DAY_OFF]: { label: 'Descanso', color: 'bg-slate-400', textColor: 'text-white' },
    [ShiftStatus.SICK_LEAVE]: { label: 'Certificado', color: 'bg-yellow-500', textColor: 'text-white' },
    [ShiftStatus.INSURANCE]: { label: 'Seguro', color: 'bg-orange-500', textColor: 'text-white' },
    [ShiftStatus.PAID_LEAVE]: { label: 'P.A.P.', color: 'bg-cyan-500', textColor: 'text-white' },
    [ShiftStatus.PAID_HOLIDAY]: { label: 'Feriado Pago', color: 'bg-green-500', textColor: 'text-white' },
    [ShiftStatus.ABSENCE]: { label: 'Falta', color: 'bg-red-600', textColor: 'text-white' },
    [ShiftStatus.HALF_DAY]: { label: 'Medio Libre', color: 'bg-indigo-400', textColor: 'text-white' },
    [ShiftStatus.SUSPENSION]: { label: 'Suspensión', color: 'bg-rose-700', textColor: 'text-white' },
    [ShiftStatus.VACATION]: { label: 'Licencia', color: 'bg-purple-500', textColor: 'text-white' },
};
