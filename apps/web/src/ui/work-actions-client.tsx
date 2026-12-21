'use client';
import { useOptimistic, useTransition } from 'react';
import { Check, Heart, Plus, ThumbsUp } from 'lucide-react';
import { react, toggleMyList } from '@/app/actions';
import { t } from '@/i18n/fr';
import { buttonClass, cn } from './primitives';

export function ListToggle({ workId, inList, size = 'md', iconOnly = false }: { workId: string; inList: boolean; size?: 'md' | 'sm'; iconOnly?: boolean }) {
  const [pending, start] = useTransition();
  const [on, setOn] = useOptimistic(inList);
  const label = on ? t.actions.inList : t.actions.addList;
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      disabled={pending}
      onClick={() => start(async () => { setOn(!on); await toggleMyList(workId); })}
      className={iconOnly ? cn('flex size-12 items-center justify-center rounded-full border border-line-2 bg-white/4', on && 'border-green/60 text-green-light') : buttonClass('secondary', size, on ? 'border-green/50 text-green-light' : '')}
    >
      {on ? <Check className="size-[18px]" aria-hidden="true" /> : <Plus className="size-[18px]" aria-hidden="true" />}
      {!iconOnly && label}
    </button>
  );
}

export function Reactions({ workId, current }: { workId: string; current: 'like' | 'love' | null }) {
  const [, start] = useTransition();
  const [value, setValue] = useOptimistic(current);
  const btn = (r: 'like' | 'love', Icon: typeof ThumbsUp, label: string) => (
    <button
      type="button"
      aria-pressed={value === r}
      aria-label={label}
      title={label}
      onClick={() => start(async () => { setValue(value === r ? null : r); await react(workId, r); })}
      className={cn('flex size-12 items-center justify-center rounded-full border transition', value === r ? 'border-ember bg-ember/12 text-amber' : 'border-line-2 bg-white/4 text-ivory hover:bg-white/10')}
    >
      <Icon className="size-[18px]" fill={value === r ? 'currentColor' : 'none'} aria-hidden="true" />
    </button>
  );
  return (
    <div className="flex gap-2.5">
      {btn('like', ThumbsUp, t.actions.like)}
      {btn('love', Heart, t.actions.love)}
    </div>
  );
}
