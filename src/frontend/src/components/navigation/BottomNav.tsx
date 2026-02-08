import { useNavigate, useRouterState } from '@tanstack/react-router';
import { Gamepad2, MessageSquare, User, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function BottomNav() {
  const navigate = useNavigate();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const tabs = [
    { label: 'Games', path: '/', icon: Gamepad2 },
    { label: 'The Space', path: '/space', icon: MessageSquare },
    { label: 'Profile', path: '/profile', icon: User },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <nav className="border-t-2 border-foreground bg-background">
      <div className="container mx-auto flex">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentPath === tab.path || (tab.path !== '/' && currentPath.startsWith(tab.path));
          
          return (
            <button
              key={tab.path}
              onClick={() => navigate({ to: tab.path })}
              className={cn(
                'flex-1 flex flex-col items-center gap-1 py-3 font-bold text-xs transition-colors border-r-2 last:border-r-0 border-foreground',
                isActive ? 'bg-foreground text-background' : 'bg-background text-foreground hover:bg-muted'
              )}
            >
              <Icon className="h-5 w-5" strokeWidth={3} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
