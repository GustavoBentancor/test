
import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Employee } from '../types';
import Modal from './ui/Modal';
import EmployeeForm from './EmployeeForm';

const EmployeeManagement: React.FC = () => {
    const { state: { employees }, dispatch } = useAppContext();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

    const handleAddEmployee = () => {
        setEditingEmployee(null);
        setIsModalOpen(true);
    };

    const handleEditEmployee = (employee: Employee) => {
        setEditingEmployee(employee);
        setIsModalOpen(true);
    };

    const handleDeleteEmployee = (employee: Employee) => {
        if (window.confirm(`¿Está seguro de que desea eliminar a ${employee.name} ${employee.surname}? Esta acción es permanente y eliminará todos los turnos asociados.`)) {
            dispatch({ type: 'DELETE_EMPLOYEE', payload: { id: employee.id } });
        }
    };

    const handleSaveEmployee = (employee: Employee) => {
        if (editingEmployee) {
            dispatch({ type: 'UPDATE_EMPLOYEE', payload: employee });
        } else {
            dispatch({ type: 'ADD_EMPLOYEE', payload: { ...employee, id: Date.now().toString() } });
        }
        setIsModalOpen(false);
        setEditingEmployee(null);
    };

    const toggleEmployeeStatus = (employee: Employee) => {
        dispatch({ type: 'UPDATE_EMPLOYEE', payload: { ...employee, isActive: !employee.isActive } });
    };

    const activeEmployees = employees.filter(e => e.isActive);
    const inactiveEmployees = employees.filter(e => !e.isActive);

    return (
        <div className="bg-white p-6 rounded-lg shadow-lg">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-700">Gestión de Empleados</h2>
                <button
                    onClick={handleAddEmployee}
                    className="flex items-center bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><path d="M5 12h14"></path><path d="M12 5v14"></path></svg>
                    Añadir Empleado
                </button>
            </div>
            
            <div className="space-y-6">
                <div>
                    <h3 className="text-lg font-semibold text-slate-600 mb-3 border-b pb-2">Empleados Activos</h3>
                    {activeEmployees.length > 0 ? (
                        <ul className="divide-y divide-slate-200">
                            {activeEmployees.map(emp => (
                                <EmployeeListItem key={emp.id} employee={emp} onEdit={handleEditEmployee} onToggleStatus={toggleEmployeeStatus} onDelete={handleDeleteEmployee} />
                            ))}
                        </ul>
                    ) : (
                        <p className="text-slate-500 text-center py-4">No hay empleados activos.</p>
                    )}
                </div>

                <div>
                    <h3 className="text-lg font-semibold text-slate-600 mb-3 border-b pb-2">Empleados Inactivos</h3>
                    {inactiveEmployees.length > 0 ? (
                        <ul className="divide-y divide-slate-200">
                            {inactiveEmployees.map(emp => (
                                <EmployeeListItem key={emp.id} employee={emp} onEdit={handleEditEmployee} onToggleStatus={toggleEmployeeStatus} onDelete={handleDeleteEmployee} />
                            ))}
                        </ul>
                    ) : (
                         <p className="text-slate-500 text-center py-4">No hay empleados inactivos.</p>
                    )}
                </div>
            </div>

            {isModalOpen && (
                <Modal title={editingEmployee ? "Editar Empleado" : "Añadir Empleado"} onClose={() => setIsModalOpen(false)}>
                    <EmployeeForm employee={editingEmployee} onSave={handleSaveEmployee} onCancel={() => setIsModalOpen(false)} />
                </Modal>
            )}
        </div>
    );
};

interface EmployeeListItemProps {
    employee: Employee;
    onEdit: (employee: Employee) => void;
    onToggleStatus: (employee: Employee) => void;
    onDelete: (employee: Employee) => void;
}

const EmployeeListItem: React.FC<EmployeeListItemProps> = ({ employee, onEdit, onToggleStatus, onDelete }) => (
    <li className="flex items-center justify-between py-4">
        <div>
            <p className="text-lg font-medium text-slate-800">{employee.name} {employee.surname}</p>
            <p className="text-sm text-slate-500">{employee.position}</p>
        </div>
        <div className="flex items-center space-x-4">
            <button onClick={() => onDelete(employee)} className="text-slate-500 hover:text-red-600 transition-colors" title="Eliminar Empleado">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
             <button onClick={() => onToggleStatus(employee)} className={`text-sm px-3 py-1 rounded-full transition-colors ${employee.isActive ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}>
                {employee.isActive ? 'Desactivar' : 'Activar'}
            </button>
            <button onClick={() => onEdit(employee)} className="text-slate-500 hover:text-indigo-600 transition-colors" title="Editar Empleado">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"></path></svg>
            </button>
        </div>
    </li>
);


export default EmployeeManagement;