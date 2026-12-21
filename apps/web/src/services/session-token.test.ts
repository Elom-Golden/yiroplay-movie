import { describe, expect, it } from 'vitest';
import { decodeSession, encodeSession } from './session-token';

describe('jeton de session signé', () => {
  const id = '00000000-0000-4000-8000-000000000002';
  it('accepte un jeton intact', () => {
    expect(decodeSession(encodeSession(id))).toBe(id);
  });
  it('rejette un jeton modifié (on ne peut pas se faire passer pour un autre compte)', () => {
    const t = encodeSession(id);
    const forged = t.replace(id, '00000000-0000-4000-8000-000000000004');
    expect(decodeSession(forged)).toBeNull();
    expect(decodeSession(`${t}x`)).toBeNull();
    expect(decodeSession('n.importe.quoi')).toBeNull();
  });
  it('expire après 30 jours', () => {
    const t = encodeSession(id, Date.now() - 31 * 86_400_000);
    expect(decodeSession(t)).toBeNull();
  });
});
