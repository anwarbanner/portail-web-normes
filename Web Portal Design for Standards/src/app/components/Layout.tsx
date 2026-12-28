import { Outlet } from 'react-router';
import Header from './Header';
import Footer from './Footer';
import PageLoader from './PageLoader';

export default function Layout() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <PageLoader />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
