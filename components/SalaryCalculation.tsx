import React, { useState, useMemo, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { Employee, Shift, ShiftStatus } from '../types';

const SalaryCalculation: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>('');
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [attendanceBonus, setAttendanceBonus] = useState(0);
    const [seniorityBonus, setSeniorityBonus] = useState(0);
    const [salaryAdvance, setSalaryAdvance] = useState(0);
    const [overtimeAlert, setOvertimeAlert] = useState<string | null>(null);

    const activeEmployees = state.employees.filter(e => e.isActive);

    useEffect(() => {
        if (activeEmployees.length > 0 && !activeEmployees.find(e => e.id === selectedEmployeeId)) {
           setSelectedEmployeeId(activeEmployees[0].id);
        } else if (activeEmployees.length === 0) {
            setSelectedEmployeeId('');
        }
    }, [activeEmployees, selectedEmployeeId]);
    
    useEffect(() => {
        setAttendanceBonus(0);
        setSeniorityBonus(0);
        setSalaryAdvance(0);
    }, [selectedEmployeeId, currentMonth]);

    const changeMonth = (offset: number) => {
        const newDate = new Date(currentMonth);
        newDate.setMonth(currentMonth.getMonth() + offset);
        setCurrentMonth(newDate);
    };
    
    const handleThresholdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = Number(e.target.value);
        if (value >= 0) {
            dispatch({ type: 'SET_OVERTIME_THRESHOLD', payload: value });
        }
    };

    const calculationData = useMemo(() => {
        const employee = state.employees.find(e => e.id === selectedEmployeeId);
        if (!employee) return null;

        const startOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
        const endOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0);

        const monthShifts = state.shifts.filter(shift => {
             const shiftDate = new Date(shift.date);
             const shiftDateUTC = new Date(shiftDate.valueOf() + shiftDate.getTimezoneOffset() * 60 * 1000);
            return shift.employeeId === employee.id && shiftDateUTC >= startOfMonth && shiftDateUTC <= endOfMonth;
        });

        const baseSalary = employee.salaryAmount || 0;
        const dailyRate = baseSalary / 30;

        // Count days for each status
        const vacationDays = monthShifts.filter(s => s.status === ShiftStatus.VACATION).length;
        const absenceDays = monthShifts.filter(s => s.status === ShiftStatus.ABSENCE).length;
        const suspensionDays = monthShifts.filter(s => s.status === ShiftStatus.SUSPENSION).length;
        const sickLeaveDays = monthShifts.filter(s => s.status === ShiftStatus.SICK_LEAVE).length;
        const insuranceDays = monthShifts.filter(s => s.status === ShiftStatus.INSURANCE).length;
        
        // Calculate deductions for non-worked days
        const absenceDeduction = absenceDays * dailyRate;
        const suspensionDeduction = suspensionDays * dailyRate;
        const sickLeaveDeduction = sickLeaveDays * dailyRate;
        const insuranceDeduction = insuranceDays * dailyRate;
        const unpaidDaysDeduction = absenceDeduction + suspensionDeduction + sickLeaveDeduction + insuranceDeduction;

        // Breakdown of base salary for display purposes
        let proportionalSalaryForWork = baseSalary;
        let proportionalSalaryForVacation = 0;
        if (vacationDays > 0 && baseSalary > 0) {
            proportionalSalaryForVacation = dailyRate * vacationDays;
            proportionalSalaryForWork = baseSalary - proportionalSalaryForVacation;
        }

        // Overtime Calculation
        let overtimeHours = 0;
        monthShifts.forEach(shift => {
            if ((shift.status === ShiftStatus.WORKING || shift.status === ShiftStatus.HALF_DAY) && shift.startTime && shift.endTime) {
                const start = new Date(`1970-01-01T${shift.startTime}`);
                const end = new Date(`1970-01-01T${shift.endTime}`);
                let diff = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
                if (diff < 0) diff += 24;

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

        // Salary & Earnings Calculation
        const hourlyRate = baseSalary / 30 / 8;
        const overtimePay = overtimeHours * (hourlyRate * 2);
        
        // This is the EXTRA vacation pay, as per the formula
        const vacationPay = vacationDays > 0 ? dailyRate * vacationDays : 0;
        
        // Total earnings starts with base salary, adds extras, and subtracts non-worked days
        const totalEarnings = baseSalary + overtimePay + attendanceBonus + seniorityBonus + vacationPay - unpaidDaysDeduction;

        // Deductions
        const judicialRetentionOnNominal = employee.judicialRetentionType === 'nominal' ? totalEarnings * (employee.judicialRetentionPercentage / 100) : 0;
        const financialRetention = totalEarnings * (employee.financialRetentionPercentage / 100);
        
        const bpsDeduction = totalEarnings * 0.15;
        const fonasaDeduction = totalEarnings * (employee.fonasaPercentage / 100);
        const frlDeduction = totalEarnings * 0.00125;
        
        // IRPF Calculation
        const taxableIncome = totalEarnings - bpsDeduction - fonasaDeduction - frlDeduction;
        let irpfDeduction = 0;
        // NOTE: Simplified brackets
        const bpc = 6177; // BPC value for 2024 as reference
        const brackets = [
            { limit: 7 * bpc, rate: 0 }, { limit: 10 * bpc, rate: 0.10 }, { limit: 15 * bpc, rate: 0.15 },
            { limit: 30 * bpc, rate: 0.24 }, { limit: 50 * bpc, rate: 0.25 }, { limit: 75 * bpc, rate: 0.27 },
            { limit: 115 * bpc, rate: 0.31 }, { limit: Infinity, rate: 0.36 },
        ];
        let accumulatedTax = 0;
        let prevLimit = 0;
        for (const bracket of brackets) {
            if (taxableIncome > prevLimit) {
                const taxableInBracket = Math.min(taxableIncome, bracket.limit) - prevLimit;
                accumulatedTax += taxableInBracket * bracket.rate;
            }
            prevLimit = bracket.limit;
        }
        irpfDeduction = accumulatedTax > 0 ? accumulatedTax : 0;
        
        const liquidAfterLegalDeductions = taxableIncome - irpfDeduction;
        const judicialRetentionOnLiquid = employee.judicialRetentionType === 'liquid' ? liquidAfterLegalDeductions * (employee.judicialRetentionPercentage / 100) : 0;
        
        const finalJudicialRetention = judicialRetentionOnNominal + judicialRetentionOnLiquid;
        
        const totalDeductions = bpsDeduction + fonasaDeduction + frlDeduction + irpfDeduction + finalJudicialRetention + financialRetention + salaryAdvance;
        const netSalary = totalEarnings - totalDeductions;

        return {
            employee, baseSalary, overtimeHours, overtimePay, vacationDays, vacationPay, totalEarnings,
            bpsDeduction, fonasaDeduction, frlDeduction, irpfDeduction,
            finalJudicialRetention, financialRetention,
            totalDeductions, netSalary,
            proportionalSalaryForWork,
            proportionalSalaryForVacation,
            absenceDays, absenceDeduction,
            suspensionDays, suspensionDeduction,
            sickLeaveDays, sickLeaveDeduction,
            insuranceDays, insuranceDeduction,
        };

    }, [selectedEmployeeId, currentMonth, state.shifts, state.employees, attendanceBonus, seniorityBonus, salaryAdvance]);

    useEffect(() => {
        if (calculationData && calculationData.overtimeHours > state.overtimeThreshold) {
            const message = `¡Alerta! Las horas extras (${calculationData.overtimeHours.toFixed(2)}) han superado el umbral de ${state.overtimeThreshold} hs.`;
            setOvertimeAlert(message);
            console.warn(message, { 
                empleado: `${calculationData.employee.name} ${calculationData.employee.surname}`, 
                mes: currentMonth.toLocaleDateString('es-UY', { month: 'long', year: 'numeric' }) 
            });
        } else {
            setOvertimeAlert(null);
        }
    }, [calculationData, state.overtimeThreshold, currentMonth]);

    const formatCurrency = (amount: number) => {
        return `$ ${amount.toLocaleString('es-UY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold text-slate-700 mb-6">Cálculo de Salario</h2>

            {/* --- Controls --- */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 p-4 border rounded-md bg-slate-50">
                <div>
                    <label htmlFor="employee-select" className="block text-sm font-medium text-slate-700 mb-1">Empleado</label>
                    <select
                        id="employee-select"
                        value={selectedEmployeeId}
                        onChange={(e) => setSelectedEmployeeId(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        disabled={activeEmployees.length === 0}
                    >
                        {activeEmployees.length > 0 ? (
                            activeEmployees.map(emp => (
                                <option key={emp.id} value={emp.id}>{emp.name} {emp.surname}</option>
                            ))
                        ) : (
                            <option>No hay empleados activos</option>
                        )}
                    </select>
                </div>
                <div className="flex items-end">
                    <div className="flex items-center space-x-2 border border-slate-300 rounded-md p-2 bg-white">
                        <button onClick={() => changeMonth(-1)} className="p-1 rounded-full hover:bg-slate-200 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"></path></svg>
                        </button>
                        <span className="text-base font-semibold text-slate-600 w-40 text-center capitalize">
                            {currentMonth.toLocaleDateString('es-UY', { month: 'long', year: 'numeric' })}
                        </span>
                        <button onClick={() => changeMonth(1)} className="p-1 rounded-full hover:bg-slate-200 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"></path></svg>
                        </button>
                    </div>
                </div>
                 <div>
                  <label htmlFor="overtime-threshold" className="block text-sm font-medium text-slate-700 mb-1">
                      Umbral Alerta Horas Extras (hs)
                  </label>
                  <input
                      type="number"
                      id="overtime-threshold"
                      value={state.overtimeThreshold}
                      onChange={handleThresholdChange}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      min="0"
                  />
                </div>
            </div>

             {/* --- Overtime Alert --- */}
            {overtimeAlert && (
                <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 rounded-md mb-6" role="alert">
                    <div className="flex">
                        <div className="py-1"><svg className="fill-current h-6 w-6 text-yellow-500 mr-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M2.93 17.07A10 10 0 1 1 17.07 2.93 10 10 0 0 1 2.93 17.07zM9 5v6h2V5H9zm0 8v2h2v-2H9z"/></svg></div>
                        <div>
                            <p className="font-bold">Notificación de Horas Extras</p>
                            <p className="text-sm">{overtimeAlert}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* --- Salary Slip --- */}
            {calculationData ? (
                <div className="border rounded-lg overflow-hidden">
                    <div className="p-4 bg-indigo-600 text-white">
                        <h3 className="text-xl font-bold">{calculationData.employee.name} {calculationData.employee.surname}</h3>
                        <p className="text-indigo-200">{calculationData.employee.position}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-slate-200">
                        {/* --- HABERES --- */}
                        <div className="bg-white p-4">
                            <h4 className="text-lg font-semibold text-slate-800 border-b pb-2 mb-4">Haberes</h4>
                            <div className="space-y-3">
                                {calculationData.vacationDays > 0 ? (
                                    <>
                                        <Row label="Salario Base (proporcional)" value={formatCurrency(calculationData.proportionalSalaryForWork)} />
                                        <Row label="Licencia (pago normal)" value={formatCurrency(calculationData.proportionalSalaryForVacation)} />
                                    </>
                                ) : (
                                    <Row label="Sueldo Mensual" value={formatCurrency(calculationData.baseSalary)} />
                                )}
                                <Row label={`Horas Extras (${calculationData.overtimeHours.toFixed(2)} hs)`} value={formatCurrency(calculationData.overtimePay)} />
                                {calculationData.vacationPay > 0 && (
                                    <Row label="Salario Vacacional" value={formatCurrency(calculationData.vacationPay)} />
                                )}
                                <EditableRow label="Presentismo" value={attendanceBonus} onChange={setAttendanceBonus} />
                                <EditableRow label="Prima por Antigüedad" value={seniorityBonus} onChange={setSeniorityBonus} />
                                
                                {calculationData.absenceDays > 0 && <Row label={`Faltas (${calculationData.absenceDays} días)`} value={`- ${formatCurrency(calculationData.absenceDeduction)}`} isDeduction />}
                                {calculationData.suspensionDays > 0 && <Row label={`Suspensión (${calculationData.suspensionDays} días)`} value={`- ${formatCurrency(calculationData.suspensionDeduction)}`} isDeduction />}
                                {calculationData.sickLeaveDays > 0 && <Row label={`Certificado (${calculationData.sickLeaveDays} días)`} value={`- ${formatCurrency(calculationData.sickLeaveDeduction)}`} isDeduction />}
                                {calculationData.insuranceDays > 0 && <Row label={`Seguro (${calculationData.insuranceDays} días)`} value={`- ${formatCurrency(calculationData.insuranceDeduction)}`} isDeduction />}

                            </div>
                            <div className="mt-4 pt-4 border-t-2 font-bold">
                                <Row label="Total Haberes" value={formatCurrency(calculationData.totalEarnings)} />
                            </div>
                        </div>

                        {/* --- DESCUENTOS --- */}
                        <div className="bg-white p-4">
                            <h4 className="text-lg font-semibold text-slate-800 border-b pb-2 mb-4">Descuentos</h4>
                            <div className="space-y-3">
                                <Row label="Aporte Jubilatorio (15%)" value={formatCurrency(calculationData.bpsDeduction)} isDeduction />
                                <Row label={`FONASA (${calculationData.employee.fonasaPercentage}%)`} value={formatCurrency(calculationData.fonasaDeduction)} isDeduction />
                                <Row label="FRL (0.125%)" value={formatCurrency(calculationData.frlDeduction)} isDeduction />
                                <Row label="IRPF" value={formatCurrency(calculationData.irpfDeduction)} isDeduction />
                                {calculationData.finalJudicialRetention > 0 && (
                                     <Row label={`Ret. Judicial (${calculationData.employee.judicialRetentionPercentage}%)`} value={formatCurrency(calculationData.finalJudicialRetention)} isDeduction />
                                )}
                                {calculationData.financialRetention > 0 && (
                                     <Row label={`Ret. ${calculationData.employee.financialRetentionEntity} (${calculationData.employee.financialRetentionPercentage}%)`} value={formatCurrency(calculationData.financialRetention)} isDeduction />
                                )}
                                <EditableRow label="Adelanto de Sueldo" value={salaryAdvance} onChange={setSalaryAdvance} isDeduction />
                            </div>
                             <div className="mt-4 pt-4 border-t-2 font-bold">
                                <Row label="Total Descuentos" value={formatCurrency(calculationData.totalDeductions)} isDeduction />
                            </div>
                        </div>
                    </div>

                    {/* --- TOTAL --- */}
                    <div className="bg-slate-100 p-4 flex justify-between items-center">
                        <h4 className="text-xl font-bold text-slate-800">Salario Líquido a Pagar</h4>
                        <p className="text-2xl font-bold text-green-600">{formatCurrency(calculationData.netSalary)}</p>
                    </div>
                </div>
            ) : (
                <div className="text-center py-10 text-slate-500">
                    <p>Seleccione un empleado para ver el cálculo de su salario.</p>
                </div>
            )}
        </div>
    );
};


const Row: React.FC<{ label: string; value: string; isDeduction?: boolean }> = ({ label, value, isDeduction = false }) => (
    <div className="flex justify-between items-center text-sm">
        <p className="text-slate-600">{label}</p>
        <p className={`font-medium ${isDeduction ? 'text-red-600' : 'text-slate-800'}`}>{value}</p>
    </div>
);

const EditableRow: React.FC<{ label: string, value: number, onChange: (value: number) => void, isDeduction?: boolean }> = ({ label, value, onChange, isDeduction = false }) => (
     <div className="flex justify-between items-center text-sm">
        <p className="text-slate-600">{label}</p>
        <div className="flex items-center border rounded-md">
            <span className="text-slate-500 pl-2">$</span>
            <input 
                type="number"
                value={value}
                onChange={(e) => onChange(Number(e.target.value) || 0)}
                className={`w-24 p-1 text-right font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 rounded-r-md ${isDeduction ? 'text-red-600' : 'text-slate-800'}`}
                min="0"
            />
        </div>
    </div>
)


export default SalaryCalculation;