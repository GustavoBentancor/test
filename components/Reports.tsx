import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Shift, ShiftStatus } from '../types';
import { SHIFT_STATUS_DETAILS } from '../constants';

const Reports: React.FC = () => {
    const { state } = useAppContext();
    const [currentMonth, setCurrentMonth] = useState(new Date());

    const startOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    const endOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);
    endOfMonth.setHours(23, 59, 59, 999);

    const changeMonth = (offset: number) => {
        const newDate = new Date(currentMonth);
        newDate.setMonth(currentMonth.getMonth() + offset);
        setCurrentMonth(newDate);
    };

    const calculateMonthlyHours = (shifts: Shift[]) => {
        let totalHours = 0;
        let overtimeHours = 0;
        shifts.forEach(shift => {
            if ((shift.status === ShiftStatus.WORKING || shift.status === ShiftStatus.HALF_DAY) && shift.startTime && shift.endTime) {
                const start = new Date(`1970-01-01T${shift.startTime}`);
                const end = new Date(`1970-01-01T${shift.endTime}`);
                let diff = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
                if (diff < 0) diff += 24; // Handles overnight shifts
                
                totalHours += diff;
                
                if (shift.status === ShiftStatus.WORKING) {
                    if (diff > 8) {
                        overtimeHours += (diff - 8);
                    }
                } else if (shift.status === ShiftStatus.HALF_DAY) {
                    if (diff > 4) {
                        overtimeHours += (diff - 4);
                    }
                }
            }
        });
        return { totalHours, overtimeHours };
    };

    const activeEmployees = state.employees.filter(e => e.isActive);

    const employeeReports = activeEmployees.map(employee => {
        const monthShifts = state.shifts.filter(shift => {
            const shiftDate = new Date(shift.date);
            const shiftDateUTC = new Date(shiftDate.valueOf() + shiftDate.getTimezoneOffset() * 60 * 1000);
            return (
                shift.employeeId === employee.id &&
                shiftDateUTC >= startOfMonth &&
                shiftDateUTC <= endOfMonth
            );
        });
        
        const { totalHours, overtimeHours } = calculateMonthlyHours(monthShifts);
        const statusCounts = monthShifts.reduce((acc, shift) => {
            acc[shift.status] = (acc[shift.status] || 0) + 1;
            return acc;
        }, {} as Record<ShiftStatus, number>);

        return { employee, totalHours, overtimeHours, statusCounts };
    });

    const handleExport = () => {
        if (activeEmployees.length === 0) return;
        
        const monthName = currentMonth.toLocaleDateString('es-UY', { month: 'long', year: 'numeric' });
        
        const headers = [
            `"${monthName.charAt(0).toUpperCase() + monthName.slice(1)}"`,
            ...activeEmployees.map(emp => `"${emp.name} ${emp.surname}"`)
        ];

        const daysInMonth = endOfMonth.getDate();
        const rows = [];

        for (let day = 1; day <= daysInMonth; day++) {
            const currentDateInLoop = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
            const dateString = currentDateInLoop.toISOString().split('T')[0];
            const formattedDate = currentDateInLoop.toLocaleDateString('es-UY');

            const rowData = [`"${formattedDate}"`];
            
            activeEmployees.forEach(emp => {
                const shift = state.shifts.find(s => s.employeeId === emp.id && s.date === dateString);
                let cellContent = '';
                if (shift) {
                    if ((shift.status === ShiftStatus.WORKING || shift.status === ShiftStatus.HALF_DAY) && shift.startTime && shift.endTime) {
                        const start = new Date(`1970-01-01T${shift.startTime}`);
                        const end = new Date(`1970-01-01T${shift.endTime}`);
                        let diff = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
                        if (diff < 0) diff += 24;
                        
                        cellContent = `${shift.startTime} - ${shift.endTime}`;
                        
                        let overtime = 0;
                        if (shift.status === ShiftStatus.WORKING && diff > 8) {
                            overtime = diff - 8;
                        } else if (shift.status === ShiftStatus.HALF_DAY && diff > 4) {
                            overtime = diff - 4;
                        }
                        
                        if (overtime > 0) {
                            cellContent += ` (${overtime.toFixed(2)}h extra)`;
                        }
                    } else {
                        cellContent = SHIFT_STATUS_DETAILS[shift.status].label;
                    }
                }
                rowData.push(`"${cellContent}"`);
            });
            rows.push(rowData.join(','));
        }

        const csvContent = [headers.join(','), ...rows].join('\n');
        
        const BOM = '\uFEFF';
        const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        const monthString = currentMonth.toLocaleDateString('es-UY', { year: 'numeric', month: '2-digit' }).replace('/', '-');
        
        link.setAttribute("href", url);
        link.setAttribute("download", `reporte_mensual_${monthString}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-lg">
            <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
                <h2 className="text-2xl font-bold text-slate-700">Reporte Mensual</h2>
                <div className="flex items-center space-x-4">
                    <button onClick={() => changeMonth(-1)} className="p-2 rounded-full hover:bg-slate-200 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"></path></svg>
                    </button>
                    <span className="text-lg font-semibold text-slate-600 w-48 text-center capitalize">
                        {currentMonth.toLocaleDateString('es-UY', { month: 'long', year: 'numeric' })}
                    </span>
                    <button onClick={() => changeMonth(1)} className="p-2 rounded-full hover:bg-slate-200 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"></path></svg>
                    </button>
                </div>
                 <button
                    onClick={handleExport}
                    disabled={employeeReports.length === 0}
                    className="flex items-center bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                    title={employeeReports.length === 0 ? "No hay datos para exportar" : "Exportar a Excel"}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" x2="12" y1="15" y2="3"></line></svg>
                    Exportar a Excel
                </button>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="p-3 font-semibold text-slate-600">Empleado</th>
                            <th className="p-3 font-semibold text-slate-600">Cargo</th>
                            <th className="p-3 font-semibold text-slate-600 text-center">Horas Totales</th>
                            <th className="p-3 font-semibold text-slate-600 text-center">Horas Extras</th>
                            <th className="p-3 font-semibold text-slate-600">Resumen de Estados</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {employeeReports.length > 0 ? employeeReports.map(report => (
                            <tr key={report.employee.id}>
                                <td className="p-3 font-medium text-slate-900">{report.employee.name} {report.employee.surname}</td>
                                <td className="p-3 text-slate-500">{report.employee.position}</td>
                                <td className="p-3 text-center text-lg font-bold text-indigo-600">{report.totalHours.toFixed(2)}</td>
                                <td className="p-3 text-center text-lg font-bold text-red-600">{report.overtimeHours.toFixed(2)}</td>
                                <td className="p-3">
                                    <div className="flex flex-wrap gap-2">
                                        {Object.entries(report.statusCounts).map(([status, count]) => (
                                            <span key={status} className={`px-2 py-1 text-xs font-medium rounded-full ${SHIFT_STATUS_DETAILS[status as ShiftStatus].color} ${SHIFT_STATUS_DETAILS[status as ShiftStatus].textColor}`}>
                                                {SHIFT_STATUS_DETAILS[status as ShiftStatus].label}: {count}
                                            </span>
                                        ))}
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={5} className="text-center py-10 text-slate-500">
                                    No hay datos para mostrar en este mes.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Reports;