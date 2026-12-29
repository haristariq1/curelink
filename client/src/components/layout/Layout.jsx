import { Suspense } from 'react';
import { Outlet } from 'react-router';
import { Loading } from '../ui/Feedback.jsx';
import { Header } from './Header.jsx';

export function Layout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="mx-auto w-full max-w-6xl grow px-4 py-8">
        <Suspense fallback={<Loading />}>
          <Outlet />
        </Suspense>
      </main>
      <footer className="border-t border-line px-4 py-6 text-center text-sm text-muted">
        CureLink by U Devs (SMC-Private) Limited. In an emergency, go to the nearest hospital.
      </footer>
    </div>
  );
}
