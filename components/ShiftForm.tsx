import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { Employee, Shift, ShiftStatus } from '../types';
import { SHIFT_STATUS_DETAILS } from '../constants';

interface ShiftFormProps {
    employee: Employee;
    date: Date;
    existingShift?: Shift;
    onClose: () => void;
}

const ShiftForm: React.FC<ShiftFormProps> = ({ employee, date, existingShift, onClose }) => {
    const { dispatch } = useAppContext();
    const [status, setStatus] = useState<ShiftStatus>(existingShift?.status || ShiftStatus.WORKING);
    const [startTime, setStartTime] = useState(existingShift?.startTime || '09:00');
    const [endTime, setEndTime] = useState(existingShift?.endTime || '17:00');

    useEffect(() => {
        if (existingShift) {
            setStatus(existingShift.status);
            setStartTime(existingShift.startTime || '09:00');
            setEndTime(existingShift.endTime || '17:00');
        } else {
            // Reset to default when opening for a new shift
            setStatus(ShiftStatus.WORKING);
            setStartTime('09:00');
            setEndTime('17:00');
        }
    }, [existingShift]);

    const handleSave = () => {
        const dateString = date.toISOString().split('T')[0];
        const newShift: Shift = {
            id: existingShift?.id || `${employee.id}-${dateString}`,
            employeeId: employee.id,
            date: dateString,
            status,
            ...((status === ShiftStatus.WORKING || status === ShiftStatus.HALF_DAY) && { startTime, endTime }),
        };
        dispatch({ type: 'UPSERT_SHIFT', payload: newShift });
        onClose();
    };

    const handleRemove = () => {
        dispatch({ type: 'REMOVE_SHIFT', payload: { employeeId: employee.id, date: date.toISOString().split('T')[0] } });
        onClose();
    };
    
    return (
        <div className="space-y-6">
            <p className="text-lg font-semibold text-center text-slate-700">
                {date.toLocaleDateString('es-UY', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>

            {existingShift && (
                <div className="p-3 bg-slate-100 rounded-md border border-slate-200 text-center">
                    <h5 className="text-sm font-semibold text-slate-600 mb-1">Turno Actual</h5>
                    <p className="text-base font-bold text-indigo-600">
                        {SHIFT_STATUS_DETAILS[existingShift.status].label}
                    </p>
                    {(existingShift.status === ShiftStatus.WORKING || existingShift.status === ShiftStatus.HALF_DAY) && existingShift.startTime && existingShift.endTime && (
                    <p className="text-sm text-slate-500">
                        Horario: {existingShift.startTime} - {existingShift.endTime}
                    </p>
                    )}
                </div>
            )}

            <div>
                <label htmlFor="status" className="block text-sm font-medium text-slate-700">
                    {existingShift ? 'Cambiar Estado' : 'Estado'}
                </label>
                <select
                    id="status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ShiftStatus)}
                    className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                >
                    {Object.entries(SHIFT_STATUS_DETAILS).map(([key, { label }]) => (
                        <option key={key} value={key}>{label}</option>
                    ))}
                </select>
            </div>

            {(status === ShiftStatus.WORKING || status === ShiftStatus.HALF_DAY) && (
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="startTime" className="block text-sm font-medium text-slate-700">Hora Inicio</label>
                        <input
                            type="time"
                            id="startTime"
                            value={startTime}
                            onChange={(e) => setStartTime(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>
                    <div>
                        <label htmlFor="endTime" className="block text-sm font-medium text-slate-700">Hora Fin</label>
                        <input
                            type="time"
                            id="endTime"
                            value={endTime}
                            onChange={(e) => setEndTime(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>
                </div>
            )}
            
            <div className="flex justify-between items-center pt-4">
                <button
                    onClick={handleRemove}
                    disabled={!existingShift}
                    className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors disabled:bg-red-300 disabled:cursor-not-allowed"
                >
                    Eliminar Turno
                </button>
                <div className="flex space-x-3">
                    <button
                        type="button"
                        onClick={onClose}
                        className="bg-slate-200 text-slate-700 px-4 py-2 rounded-md hover:bg-slate-300 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={handleSave}
                        className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
                    >
                        Guardar Cambios
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ShiftForm;