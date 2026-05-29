import { Outlet } from 'react-router-dom';
import NavBar from './NavBar';

export default function InstitutionLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
