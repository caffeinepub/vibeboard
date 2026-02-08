import { ReactNode } from 'react';
import BottomNav from '../navigation/BottomNav';
import Logo from '../branding/Logo';
import LoginButton from '../auth/LoginButton';

interface AppShellProps {
  children: ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex flex-col h-screen bg-background text-foreground">
      <header className="border-b border-border bg-background">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Logo />
            <div>
              <h1 className="text-xl font-black tracking-tight">VIBEBOARD</h1>
              <p className="text-xs text-muted-foreground font-bold">Play. Connect. Exist.</p>
            </div>
          </div>
          <LoginButton />
        </div>
      </header>
      
      <main className="flex-1 overflow-auto">
        {children}
      </main>
      
      <BottomNav />
      
      <footer className="border-t border-border bg-background py-2 text-center text-xs text-muted-foreground">
        © 2026. Built with love using <a href="https://caffeine.ai" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">caffeine.ai</a>
      </footer>
    </div>
  );
}
