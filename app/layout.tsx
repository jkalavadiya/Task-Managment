import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import MuiThemeProvider from './providers/MuiThemeProvider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Task Manager Dashboard',
  description: 'A powerful task management dashboard built with Next.js and Firebase',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <MuiThemeProvider>
          {children}
        </MuiThemeProvider>
      </body>
    </html>
  );
}