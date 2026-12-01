import { useState } from 'react';
import type { NavPage } from './types/chemistry';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HomePage } from './pages/HomePage';
import { CarbonExplorerPage } from './pages/CarbonExplorerPage';
import { HydrocarbonClassPage } from './pages/HydrocarbonClassPage';
import { IupacLabPage } from './pages/IupacLabPage';
import { QuizPage } from './pages/QuizPage';
import { AboutPage } from './pages/AboutPage';

export function App() {
  const [currentPage, setCurrentPage] = useState<NavPage>('home');

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={setCurrentPage} />;
      case 'carbon-explorer':
        return <CarbonExplorerPage />;
      case 'hydrocarbon-class':
        return <HydrocarbonClassPage />;
      case 'iupac-lab':
        return <IupacLabPage />;
      case 'quiz':
        return <QuizPage />;
      case 'about':
        return <AboutPage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFCF6] text-[#343348]">
      <Navbar currentPage={currentPage} onNavigate={setCurrentPage} />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {renderPage()}
      </main>
      <Footer onNavigate={setCurrentPage} />
    </div>
  );
}

export default App;
