'use client';
import { useState, useTransition } from 'react';
import { ThumbsDown } from 'lucide-react';
import { lessLike } from '@/app/gouts';
import { t } from '@/i18n/fr';

export function LessLike({ workId, title, genre }: { workId: string; title: string; genre: string }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState('');
  return (
    <>
      <button type="button" disabled={pending} title={`${t.reco.less} : ${genre.toLowerCase()}`}
        onClick={() => start(async () => { const r = await lessLike(workId); setError(r.ok ? '' : r.message); })}
        className="mt-1 flex min-h-6 items-center gap-1.5 text-[11.5px] font-semibold text-taupe hover:text-ivory disabled:opacity-60">
        <ThumbsDown className="size-3.5" aria-hidden="true" />{t.reco.less}<span className="sr-only"> : {genre.toLowerCase()} ({title})</span>
      </button>
      {error && <p role="alert" className="text-[11.5px] text-danger-text">{error}</p>}
    </>
  );
}
