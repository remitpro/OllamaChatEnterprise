import { Building2 } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <Building2 className="h-8 w-8 text-primary" />
      <h1 className="text-xl font-bold tracking-tight">DBN Assist</h1>
    </div>
  );
}
