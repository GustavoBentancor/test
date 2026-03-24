import React, { useState } from 'react';
import { Employee, FonasaPercentage, JudicialRetentionType } from '../types';

interface EmployeeFormProps {
    employee: Employee | null;
    onSave: (employee: Employee) => void;
    onCancel: () => void;
}

const EmployeeForm: React.FC<EmployeeFormProps> = ({ employee, onSave, onCancel }) => {
    const [name, setName] = useState(employee?.name || '');
    const [surname, setSurname] = useState(employee?.surname || '');
    const [position, setPosition] = useState(employee?.position || '');
    const [hireDate, setHireDate] = useState(employee?.hireDate || '');
    const [salaryAmount, setSalaryAmount] = useState(employee?.salaryAmount || 0);
    const [fonasaPercentage, setFonasaPercentage] = useState<FonasaPercentage>(employee?.fonasaPercentage || 3);
    const [judicialRetentionType, setJudicialRetentionType] = useState<JudicialRetentionType>(employee?.judicialRetentionType || 'none');
    const [judicialRetentionPercentage, setJudicialRetentionPercentage] = useState(employee?.judicialRetentionPercentage || 0);
    const [financialRetentionEntity, setFinancialRetentionEntity] = useState(employee?.financialRetentionEntity || '');
    const [financialRetentionPercentage, setFinancialRetentionPercentage] = useState(employee?.financialRetentionPercentage || 0);


    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !surname.trim() || !position.trim() || !hireDate) {
            alert('Por favor complete todos los campos.');
            return;
        }
        onSave({
            id: employee?.id || '',
            name,
            surname,
            position,
            hireDate,
            isActive: employee?.isActive ?? true,
            salaryType: 'monthly',
            salaryAmount: Number(salaryAmount) || 0,
            fonasaPercentage,
            judicialRetentionType,
            judicialRetentionPercentage: Number(judicialRetentionPercentage) || 0,
            financialRetentionEntity,
            financialRetentionPercentage: Number(financialRetentionPercentage) || 0,
        });
    };

    const fonasaOptions: { value: FonasaPercentage, label: string }[] = [
        { value: 3, label: '3% (sin hijos ni cónyuge)' },
        { value: 4.5, label: '4.5% (con hijos, sin cónyuge)' },
        { value: 6, label: '6% (con cónyuge, sin hijos)' },
        { value: 8, label: '8% (con hijos y cónyuge)' }
    ];

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <h4 className="text-lg font-semibold text-slate-600 border-b pb-2 mb-4">Información Personal y Laboral</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                        <label htmlFor="name" className="block text-sm font-medium text-slate-700">Nombre</label>
                        <input
                            type="text"
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="surname" className="block text-sm font-medium text-slate-700">Apellido</label>
                        <input
                            type="text"
                            id="surname"
                            value={surname}
                            onChange={(e) => setSurname(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="position" className="block text-sm font-medium text-slate-700">Cargo</label>
                        <input
                            type="text"
                            id="position"
                            value={position}
                            onChange={(e) => setPosition(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            required
                        />
                    </div>
                     <div>
                        <label htmlFor="hireDate" className="block text-sm font-medium text-slate-700">Fecha de Ingreso</label>
                        <input
                            type="date"
                            id="hireDate"
                            value={hireDate}
                            onChange={(e) => setHireDate(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="salaryAmount" className="block text-sm font-medium text-slate-700">Salario Mensual (UYU)</label>
                        <input
                            type="number"
                            id="salaryAmount"
                            value={salaryAmount}
                            onChange={(e) => setSalaryAmount(Number(e.target.value))}
                            className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            required
                            min="0"
                        />
                    </div>
                    <div className="md:col-span-2">
                        <label htmlFor="fonasaPercentage" className="block text-sm font-medium text-slate-700">Aporte FONASA</label>
                        <select
                            id="fonasaPercentage"
                            value={fonasaPercentage}
                            onChange={(e) => setFonasaPercentage(Number(e.target.value) as FonasaPercentage)}
                            className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            {fonasaOptions.map(option => (
                                <option key={option.value} value={option.value}>{option.label}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>
            
            <div>
                 <h4 className="text-lg font-semibold text-slate-600 border-b pb-2 mb-4">Descuentos Adicionales</h4>
                 <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="judicialRetentionType" className="block text-sm font-medium text-slate-700">Retención Judicial</label>
                            <select
                                id="judicialRetentionType"
                                value={judicialRetentionType}
                                onChange={(e) => setJudicialRetentionType(e.target.value as JudicialRetentionType)}
                                className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            >
                                <option value="none">Ninguna</option>
                                <option value="nominal">Sobre Sueldo Nominal</option>
                                <option value="liquid">Sobre Sueldo Líquido</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="judicialRetentionPercentage" className="block text-sm font-medium text-slate-700">% Retención Judicial</label>
                            <input
                                type="number"
                                id="judicialRetentionPercentage"
                                value={judicialRetentionPercentage}
                                onChange={(e) => setJudicialRetentionPercentage(Number(e.target.value))}
                                className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                min="0" max="100"
                                disabled={judicialRetentionType === 'none'}
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="financialRetentionEntity" className="block text-sm font-medium text-slate-700">Entidad Financiera (Opcional)</label>
                            <input
                                type="text"
                                id="financialRetentionEntity"
                                value={financialRetentionEntity}
                                onChange={(e) => setFinancialRetentionEntity(e.target.value)}
                                className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        </div>
                        <div>
                            <label htmlFor="financialRetentionPercentage" className="block text-sm font-medium text-slate-700">% Retención Financiera</label>
                             <input
                                type="number"
                                id="financialRetentionPercentage"
                                value={financialRetentionPercentage}
                                onChange={(e) => setFinancialRetentionPercentage(Number(e.target.value))}
                                className="mt-1 block w-full px-3 py-2 bg-white border border-slate-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                                min="0" max="100"
                            />
                        </div>
                    </div>
                 </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t mt-6">
                <button
                    type="button"
                    onClick={onCancel}
                    className="bg-slate-200 text-slate-700 px-4 py-2 rounded-md hover:bg-slate-300 transition-colors"
                >
                    Cancelar
                </button>
                <button
                    type="submit"
                    className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
                >
                    Guardar
                </button>
            </div>
        </form>
    );
};

export default EmployeeForm;