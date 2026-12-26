'use client';

import { IconPrint } from '@/components/icons';
import { Button } from '@/components/ui/button';

export function PrintButton({ label }: { label: string }) {
  return (
    <Button onClick={() => window.print()} className="self-start" data-noprint>
      <IconPrint size={20} />
      {label}
    </Button>
  );
}
