'use client';

import { useState, type ReactNode } from 'react';
import { Segmented } from './segmented';

export function ParentSwitch({
  label,
  me,
  parent,
}: {
  label: string;
  me: { text: string; content: ReactNode };
  parent: { text: string; content: ReactNode };
}) {
  const [who, setWho] = useState<'me' | 'parent'>('me');
  return (
    <>
      <Segmented
        label={label}
        value={who}
        onChange={setWho}
        options={[
          { id: 'me', text: me.text },
          { id: 'parent', text: parent.text },
        ]}
      />
      <div key={who} className="rise">
        {who === 'me' ? me.content : parent.content}
      </div>
    </>
  );
}
