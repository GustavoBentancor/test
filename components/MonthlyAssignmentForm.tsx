import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Shift, ShiftStatus } from '../types';
import { SHIFT_STATUS_DETAILS } from '../constants';

interface MonthlyAssignmentFormProps {
    currentDate: Date;
    onClose: () => void;
}

const MonthlyAssignmentForm: React.FC<MonthlyAssignmentFormProps> = ({ currentDate, onClose }) => {
    const { state: { employees }, dispatch } = useAppContext();
    const [selectedEmployees, setSelectedEmployees] = useState<string[]>([]);
    const [status, setStatus] = useState<ShiftStatus>(ShiftStatus.WORKING);
    const [startTime, setStartTime] = useState('09:00');
    const [endTime, setEndTime] = useState('17:00');
    const [weekdays, setWeekdays] = useState<{ [key: number]: boolean }>({ 0: false, 1: true, 2: true, 3: true, 4: true, 5: true, 6: false }); // Sun-Sat

    const activeEmployees = employees.filter(e => e.isActive);

    const handleEmployeeToggle = (employeeId: string) => {
        setSelectedEmployees(prev =>
            prev.includes(employeeId) ? prev.filter(id => id !== employeeId) : [...prev, employeeId]
        );
    };
    
    const handleSelectAll = () => {
        if(selectedEmployees.length === activeEmployees.length) {
            setSelectedEmployees([]);
        } else {
            setSelectedEmployees(activeEmployees.map(e => e.id));
        }
    }

    const handleWeekdayToggle = (dayIndex: number) => {
        setWeekdays(prev => ({ ...prev, [dayIndex]: !prev[dayIndex] }));
    };

    const handleSubmit = () => {
        if (selectedEmployees.length === 0) {
            alert('Por favor, seleccione al menos un empleado.');
            return;
        }

        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const dayOfWeek = date.getDay();

            if (weekdays[dayOfWeek]) {
                const dateString = date.toISOString().split('T')[0];
                selectedEmployees.forEach(employeeId => {
                    const shift: Shift = {
                        id: `${employeeId}-${dateString}`,
                        employeeId,
                        date: dateString,
                        status,
                        ...((status === ShiftStatus.WORKING || status === ShiftStatus.HALF_DAY) && { startTime, endTime }),
                    };
                    dispatch({ type: 'UPSERT_SHIFT', payload: shift });
                });
            }
        }
        onClose();
    };

    const weekDaysLabels = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

    return (
        <div className="space-y-6">
            <h4 className="text-lg font-semibold text-slate-700 capitalize">
                Asignación para: {currentDate.toLocaleDateString('es-UY', { month: 'long', year: 'numeric' })}
            </h4>
            
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Empleados</label>
                <div className="max-h-48 overflow-y-auto border border-slate-300 rounded-md p-2 space-y-2">
                    <div className="flex items-center sticky top-0 bg-white pb-2">
                        <input
                            type="checkbox"
                            id="select-all"
                            checked={activeEmployees.length > 0 && selectedEmployees.length === activeEmployees.length}
                            onChange={handleSelectAll}
                            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        <label htmlFor="select-all" className="ml-2 block text-sm font-bold text-slate-900">
                            Seleccionar Todos
                        </label>
                    </div>
                     <hr className="mb-2"/>
                    {activeEmployees.map(emp => (
                        <div key={emp.id} className="flex items-center">
                            <input
                                type="checkbox"
                                id={`emp-${emp.id}`}
                                checked={selectedEmployees.includes(emp.id)}
                                onChange={() => handleEmployeeToggle(emp.id)}
                                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            />
                            <label htmlFor={`emp-${emp.id}`} className="ml-2 block text-sm text-slate-700">
                                {emp.name} {emp.surname}
                            </label>
                        </div>
                    ))}
                </div>
            </div>

             <div>
                <label htmlFor="status" className="block text-sm font-medium text-slate-700">Estado</label>
                <select id="status" value={status} onChange={e => setStatus(e.target.value as ShiftStatus)} className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500">
                    {Object.entries(SHIFT_STATUS_DETAILS).map(([key, { label }]) => (
                        <option key={key} value={key}>{label}</option>
                    ))}
                </select>
            </div>
            {(status === ShiftStatus.WORKING || status === ShiftStatus.HALF_DAY) && (
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="startTime" className="block text-sm font-medium text-slate-700">Hora Inicio</label>
                        <input type="time" id="startTime" value={startTime} onChange={e => setStartTime(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
                    </div>
                    <div>
                        <label htmlFor="endTime" className="block text-sm font-medium text-slate-700">Hora Fin</label>
                        <input type="time" id="endTime" value={endTime} onChange={e => setEndTime(e.target.value)} className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500" />
                    </div>
                </div>
            )}

            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Aplicar en días</label>
                <div className="flex justify-around rounded-md border border-slate-300 p-1">
                    {weekDaysLabels.map((label, index) => (
                        <button key={index} onClick={() => handleWeekdayToggle(index)} className={`px-3 py-1 text-sm rounded transition-colors ${weekdays[index] ? 'bg-indigo-600 text-white' : 'bg-slate-100 hover:bg-slate-200'}`}>
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4">
                <button type="button" onClick={onClose} className="bg-slate-200 text-slate-700 px-4 py-2 rounded-md hover:bg-slate-300 transition-colors">Cancelar</button>
                <button onClick={handleSubmit} className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors">Aplicar a Mes</button>
            </div>
        </div>
    );
};

export default MonthlyAssignmentForm;