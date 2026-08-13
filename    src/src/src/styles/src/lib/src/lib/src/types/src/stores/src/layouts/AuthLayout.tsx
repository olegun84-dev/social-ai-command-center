import { Outlet } from 'react-router-dom';

export function AuthLayout() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[hsl(var(--background))] p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold">Social AI <span className="text-primary">Command Center</span></h1>
          <p className="mt-1 text-sm text-muted-foreground">AI-powered social media management</p>
        </div>
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <Outlet />
        </div>
      </div>
    </div>
  );
}