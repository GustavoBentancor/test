import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Employee, Shift, ShiftStatus } from '../types';
import { SHIFT_STATUS_DETAILS } from '../constants';
import Modal from './ui/Modal';
import ShiftForm from './ShiftForm';
import MonthlyAssignmentForm from './MonthlyAssignmentForm';
import VacationScheduleForm from './VacationScheduleForm';

const ShiftCalendar: React.FC = () => {
    const { state } = useAppContext();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isMonthlyModalOpen, setIsMonthlyModalOpen] = useState(false);
    const [isVacationModalOpen, setIsVacationModalOpen] = useState(false);
    const [selectedCell, setSelectedCell] = useState<{ employee: Employee; date: Date } | null>(null);

    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());

    const weekDates = Array.from({ length: 7 }).map((_, i) => {
        const date = new Date(startOfWeek);
        date.setDate(startOfWeek.getDate() + i);
        return date;
    });

    const changeWeek = (offset: number) => {
        const newDate = new Date(currentDate);
        newDate.setDate(currentDate.getDate() + offset * 7);
        setCurrentDate(newDate);
    };
    
    const handleCellClick = (employee: Employee, date: Date) => {
        setSelectedCell({ employee, date });
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedCell(null);
    };

    const getShiftForCell = (employeeId: string, date: Date): Shift | undefined => {
        const dateString = date.toISOString().split('T')[0];
        return state.shifts.find(s => s.employeeId === employeeId && s.date === dateString);
    };

    const activeEmployees = state.employees.filter(e => e.isActive);

    return (
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg">
            <div className="flex justify-between items-center mb-6 flex-wrap gap-y-4">
                <h2 className="text-2xl font-bold text-slate-700">Calendario de Turnos</h2>
                <div className="flex-grow flex justify-center">
                    <div className="flex items-center space-x-4">
                        <button onClick={() => changeWeek(-1)} className="p-2 rounded-full hover:bg-slate-200 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"></path></svg>
                        </button>
                        <span className="text-lg font-semibold text-slate-600 w-48 text-center capitalize">
                            {startOfWeek.toLocaleDateString('es-UY', { month: 'long', year: 'numeric' })}
                        </span>
                        <button onClick={() => changeWeek(1)} className="p-2 rounded-full hover:bg-slate-200 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"></path></svg>
                        </button>
                    </div>
                </div>
                 <div className="flex items-center space-x-2">
                     <button 
                        onClick={() => setIsMonthlyModalOpen(true)}
                        className="bg-teal-500 text-white px-4 py-2 rounded-md hover:bg-teal-600 transition-colors flex items-center text-sm"
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M21 15.6c0 1.2-1.2 2.4-2.4 2.4H5.4C4.2 18 3 16.8 3 15.6V8.4C3 7.2 4.2 6 5.4 6h13.2c1.2 0 2.4 1.2 2.4 2.4Z"></path><line x1="16" x2="16" y1="2" y2="6"></line><line x1="8" x2="8" y1="2" y2="6"></line><line x1="3" x2="21" y1="10" y2="10"></line><path d="m9 16.5 2 2 4-4"></path></svg>
                        Asignación Mensual
                    </button>
                    <button 
                        onClick={() => setIsVacationModalOpen(true)}
                        className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 transition-colors flex items-center text-sm"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                        Definir Licencia
                    </button>
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                    <thead>
                        <tr className="bg-slate-50">
                            <th className="p-3 font-semibold text-left text-slate-600 border-b border-slate-200 w-1/5 sticky left-0 bg-slate-50 z-10">Empleado</th>
                            {weekDates.map(date => (
                                <th key={date.toISOString()} className="p-3 font-semibold text-center text-slate-600 border-b border-slate-200 min-w-[140px]">
                                    <div className="capitalize">{date.toLocaleDateString('es-UY', { weekday: 'long' })}</div>
                                    <div className="font-normal text-slate-500">{date.getDate()}</div>
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {activeEmployees.length > 0 ? activeEmployees.map(employee => (
                            <tr key={employee.id} className="hover:bg-slate-50">
                                <td className="p-3 border-b border-slate-200 font-medium sticky left-0 bg-white hover:bg-slate-50 z-10">
                                    {employee.name} {employee.surname}
                                </td>
                                {weekDates.map(date => {
                                    const shift = getShiftForCell(employee.id, date);
                                    const statusDetails = shift ? SHIFT_STATUS_DETAILS[shift.status] : null;
                                    return (
                                        <td
                                            key={date.toISOString()}
                                            className="p-1 border-b border-slate-200 text-center"
                                            onClick={() => handleCellClick(employee, date)}
                                        >
                                            <div className={`h-24 w-full flex flex-col justify-center items-center rounded-md cursor-pointer transition-all duration-200 hover:ring-2 hover:ring-indigo-400 ${statusDetails?.color || 'bg-slate-100 hover:bg-slate-200'}`}>
                                                {shift ? (
                                                    <div className={`p-2 text-sm text-center w-full ${statusDetails?.textColor}`}>
                                                        <div className="font-bold">{statusDetails?.label}</div>
                                                        {(shift.status === ShiftStatus.WORKING || shift.status === ShiftStatus.HALF_DAY) && shift.startTime && shift.endTime && (
                                                            <div>{shift.startTime} - {shift.endTime}</div>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><path d="M5 12h14"></path><path d="M12 5v14"></path></svg>
                                                )}
                                            </div>
                                        </td>
                                    );
                                })}
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={8} className="text-center py-10 text-slate-500">
                                    No hay empleados activos para mostrar. Agregue empleados en la pestaña 'Empleados'.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {isModalOpen && selectedCell && (
                <Modal title={`Turno para ${selectedCell.employee.name} ${selectedCell.employee.surname}`} onClose={handleCloseModal}>
                   <ShiftForm
                        employee={selectedCell.employee}
                        date={selectedCell.date}
                        existingShift={getShiftForCell(selectedCell.employee.id, selectedCell.date)}
                        onClose={handleCloseModal}
                   />
                </Modal>
            )}

            {isMonthlyModalOpen && (
                <Modal title="Asignación Mensual de Turnos" onClose={() => setIsMonthlyModalOpen(false)}>
                    <MonthlyAssignmentForm currentDate={currentDate} onClose={() => setIsMonthlyModalOpen(false)} />
                </Modal>
            )}

            {isVacationModalOpen && (
                 <Modal title="Planificar Licencia Anual" onClose={() => setIsVacationModalOpen(false)}>
                    <VacationScheduleForm onClose={() => setIsVacationModalOpen(false)} />
                </Modal>
            )}
        </div>
    );
};

export default ShiftCalendar;