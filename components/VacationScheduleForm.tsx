import React, { useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { Shift, ShiftStatus, Employee } from '../types';

interface VacationScheduleFormProps {
    onClose: () => void;
}

const VacationScheduleForm: React.FC<VacationScheduleFormProps> = ({ onClose }) => {
    const { state, dispatch } = useAppContext();
    const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const activeEmployees = state.employees.filter(e => e.isActive && e.hireDate);

    const employeeData = useMemo(() => {
        const employee = activeEmployees.find(e => e.id === selectedEmployeeId);
        if (!employee) return null;

        const hireDate = new Date(employee.hireDate);
        const today = new Date();
        
        if (isNaN(hireDate.getTime())) return { employee, seniority: 0, entitledDays: 0 };

        const seniorityInMs = today.getTime() - hireDate.getTime();
        const seniorityInYears = seniorityInMs / (1000 * 60 * 60 * 24 * 365.25);

        let entitledDays = 0;
        if (seniorityInYears >= 1) {
            entitledDays = 20 + Math.floor((seniorityInYears - 1) / 4);
        }

        return {
            employee,
            seniority: Math.floor(seniorityInYears),
            entitledDays: Math.floor(entitledDays)
        };
    }, [selectedEmployeeId, activeEmployees]);
    
    const selectedWeekdays = useMemo(() => {
        if (!startDate || !endDate) return 0;
        
        let count = 0;
        const current = new Date(startDate);
        const end = new Date(endDate);
        
        // Add timezone offset to avoid date shifting issues
        current.setTime(current.getTime() + current.getTimezoneOffset() * 60000);
        end.setTime(end.getTime() + end.getTimezoneOffset() * 60000);

        if (current > end) return 0;
        
        while (current <= end) {
            const day = current.getDay();
            if (day !== 0 && day !== 6) { // 0 = Sunday, 6 = Saturday
                count++;
            }
            current.setDate(current.getDate() + 1);
        }
        return count;
    }, [startDate, endDate]);
    
    const handleSubmit = () => {
        if (!employeeData || !startDate || !endDate) {
            alert('Por favor complete todos los campos.');
            return;
        }
        
        if (new Date(startDate) > new Date(endDate)) {
            alert('La fecha de inicio no puede ser posterior a la fecha de fin.');
            return;
        }

        const current = new Date(startDate);
        const end = new Date(endDate);
        current.setTime(current.getTime() + current.getTimezoneOffset() * 60000);
        end.setTime(end.getTime() + end.getTimezoneOffset() * 60000);

        while(current <= end) {
            const dayOfWeek = current.getDay();
            if (dayOfWeek !== 0 && dayOfWeek !== 6) {
                const dateString = new Date(current).toISOString().split('T')[0];
                const shift: Shift = {
                    id: `${employeeData.employee.id}-${dateString}`,
                    employeeId: employeeData.employee.id,
                    date: dateString,
                    status: ShiftStatus.VACATION,
                };
                dispatch({ type: 'UPSERT_SHIFT', payload: shift });
            }
            current.setDate(current.getDate() + 1);
        }

        onClose();
    };

    return (
         <div className="space-y-6">
            <h4 className="text-lg font-semibold text-slate-700">
                Planificar Licencia Anual
            </h4>
            
            <div>
                <label htmlFor="employee-vacation" className="block text-sm font-medium text-slate-700">Empleado</label>
                <select 
                    id="employee-vacation"
                    value={selectedEmployeeId}
                    onChange={e => setSelectedEmployeeId(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                >
                    <option value="">Seleccione un empleado...</option>
                    {activeEmployees.map(emp => (
                        <option key={emp.id} value={emp.id}>{emp.name} {emp.surname}</option>
                    ))}
                </select>
            </div>
            
            {employeeData && (
                <div className="p-4 bg-slate-50 rounded-md border text-sm space-y-2">
                    <p><strong>Fecha de Ingreso:</strong> {new Date(employeeData.employee.hireDate).toLocaleDateString('es-UY')}</p>
                    <p><strong>Antigüedad:</strong> {employeeData.seniority} años</p>
                    <p><strong>Días de Licencia Anual:</strong> {employeeData.entitledDays} días hábiles</p>
                </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="start-date" className="block text-sm font-medium text-slate-700">Fecha de Inicio</label>
                    <input type="date" id="start-date" value={startDate} onChange={e => setStartDate(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
                </div>
                <div>
                    <label htmlFor="end-date" className="block text-sm font-medium text-slate-700">Fecha de Fin</label>
                    <input type="date" id="end-date" value={endDate} onChange={e => setEndDate(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
                </div>
            </div>
            
            {selectedWeekdays > 0 && (
                <p className="text-center font-semibold text-indigo-600">
                    Total seleccionado: {selectedWeekdays} día(s) hábil(es).
                </p>
            )}
            
            <div className="flex justify-end space-x-3 pt-4 border-t">
                <button type="button" onClick={onClose} className="bg-slate-200 text-slate-700 px-4 py-2 rounded-md hover:bg-slate-300 transition-colors">Cancelar</button>
                <button onClick={handleSubmit} disabled={!selectedEmployeeId || !startDate || !endDate || selectedWeekdays === 0} className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors disabled:bg-indigo-300 disabled:cursor-not-allowed">
                    Guardar Licencia
                </button>
            </div>
        </div>
    );
};

export default VacationScheduleForm;
