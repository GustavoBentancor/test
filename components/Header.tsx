
import React from 'react';

type View = 'calendar' | 'employees' | 'reports' | 'salary';

interface HeaderProps {
    currentView: View;
    setCurrentView: (view: View) => void;
}

const NavLink: React.FC<{
    isActive: boolean;
    onClick: () => void;
    children: React.ReactNode;
}> = ({ isActive, onClick, children }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
            isActive
                ? 'bg-indigo-600 text-white'
                : 'text-slate-100 hover:bg-indigo-500 hover:text-white'
        }`}
    >
        {children}
    </button>
);

const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView }) => {
    return (
        <header className="bg-indigo-700 shadow-md">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center">
                         <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8 text-white mr-3"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"></rect><line x1="16" x2="16" y1="2" y2="6"></line><line x1="8" x2="8" y1="2" y2="6"></line><line x1="3" x2="21" y1="10" y2="10"></line></svg>
                        <h1 className="text-xl font-bold text-white">Gestión de Turnos</h1>
                    </div>
                    <nav className="flex items-center space-x-2">
                        <NavLink isActive={currentView === 'calendar'} onClick={() => setCurrentView('calendar')}>
                            Calendario
                        </NavLink>
                        <NavLink isActive={currentView === 'employees'} onClick={() => setCurrentView('employees')}>
                            Empleados
                        </NavLink>
                        <NavLink isActive={currentView === 'reports'} onClick={() => setCurrentView('reports')}>
                            Reportes
                        </NavLink>
                         <NavLink isActive={currentView === 'salary'} onClick={() => setCurrentView('salary')}>
                            Salario
                        </NavLink>
                    </nav>
                </div>
            </div>
        </header>
    );
};

export default Header;