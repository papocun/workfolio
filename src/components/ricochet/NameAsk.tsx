'use client';

import { useState } from 'react';
import { saveName } from '@/lib/ricochet/api';
import { focusRing, muted, strong, textButton } from './ui';

const NOTES = { saved: 'saved', taken: 'name taken', wait: 'try again shortly', failed: 'could not save' };

/** Asked under the score by a guest who has no name yet. Ignoring it keeps the anonymous one. */
export default function NameAsk() {
  const [draft, setDraft] = useState('');
  const [result, setResult] = useState<keyof typeof NOTES | null>(null);
  if (result === 'saved') return <p role="status" className={`mt-3 text-[13px] ${muted}`}>{NOTES.saved}</p>;

  return (
    <form
      className="mt-3 w-full"
      onSubmit={async (e) => {
        e.preventDefault();
        if (draft.trim()) setResult(await saveName(draft));
      }}
    >
      <label htmlFor="ricochet-name" role="status" className={`block text-[12px] leading-4 ${muted}`}>
        {result ? NOTES[result] : 'username or x handle?'}
      </label>
      <div className="mt-1.5 flex items-center justify-center gap-2">
        <input
          id="ricochet-name"
          value={draft}
          maxLength={24}
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => {
            setDraft(e.target.value);
            setResult(null);
          }}
          className={`h-8 w-[170px] min-w-0 rounded-[8px] border border-slate-200 bg-transparent px-2.5 text-[13px] dark:border-[#2F3336] ${strong} ${focusRing}`}
        />
        <button type="submit" className={textButton}>
          Save
        </button>
      </div>
    </form>
  );
}
