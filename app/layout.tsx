import type { Metadata } from 'next';
import { Toaster } from 'sonner';
import { AppStateProvider } from '@/providers/AppStateProvider';
import './globals.css';

export const metadata: Metadata = {
  title: 'Finance Dashboard',
  description: 'A modern dashboard for managing personal finances.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AppStateProvider>
          {children}
          <Toaster position="top-center" richColors toastOptions={{ className: 'mobile-toast' }} />
        </AppStateProvider>
      </body>
    </html>
  );
}
