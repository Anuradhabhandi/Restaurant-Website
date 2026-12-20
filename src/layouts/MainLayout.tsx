import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { ScrollProgressRule } from '../components/MotionPrimitives';

export function MainLayout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF8F2] text-[#111815]">
      <ScrollProgressRule />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
