
import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import Header from './components/Header';
import EmployeeManagement from './components/EmployeeManagement';
import ShiftCalendar from './components/ShiftCalendar';
import Reports from './components/Reports';
import SalaryCalculation from './components/SalaryCalculation';

type View = 'calendar' | 'employees' | 'reports' | 'salary';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('calendar');

  const renderView = () => {
    switch (currentView) {
      case 'employees':
        return <EmployeeManagement />;
      case 'reports':
        return <Reports />;
      case 'salary':
        return <SalaryCalculation />;
      case 'calendar':
      default:
        return <ShiftCalendar />;
    }
  };

  return (
    <AppProvider>
      <div className="min-h-screen bg-slate-50 text-slate-800">
        <Header currentView={currentView} setCurrentView={setCurrentView} />
        <main className="p-4 sm:p-6 lg:p-8">
          {renderView()}
        </main>
      </div>
    </AppProvider>
  );
};

export default App;