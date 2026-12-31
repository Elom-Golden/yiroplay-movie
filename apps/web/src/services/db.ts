/**
 * Accès à la base partagée Supabase — SERVEUR UNIQUEMENT.
 *
 * Choix : appels HTTP directs à l'API REST de Supabase (PostgREST + Auth), sans SDK.
 * L'application n'a besoin que de quelques opérations côté serveur ; cela évite une
 * dépendance supplémentaire et garantit qu'aucune clé n'atteint le navigateur.
 *
 * Variables d'environnement (créées par l'intégration Vercel ↔ Supabase) :
 *  - SUPABASE_URL (ou NEXT_PUBLIC_SUPABASE_URL)
 *  - SUPABASE_SECRET_KEY (ou SUPABASE_SERVICE_ROLE_KEY)
 */
import 'server-only';

function config() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new DbError('Base de données non configurée (SUPABASE_URL / SUPABASE_SECRET_KEY).', 500);
  return { url: url.replace(/\/$/, ''), key };
}

export class DbError extends Error {
  constructor(message: string, readonly status: number, readonly code?: string) {
    super(message);
  }
}

function headers(extra?: Record<string, string>): Record<string, string> {
  const { key } = config();
  const h: Record<string, string> = { apikey: key, 'Content-Type': 'application/json', ...extra };
  // Les anciennes clés (JWT « service_role ») doivent aussi figurer dans Authorization ; les nouvelles (sb_secret_…) non.
  if (key.startsWith('eyJ')) h.Authorization = `Bearer ${key}`;
  return h;
}

async function call<T>(path: string, init: RequestInit & { headers?: Record<string, string> } = {}): Promise<T> {
  const { url } = config();
  const res = await fetch(`${url}${path}`, { ...init, headers: headers(init.headers), cache: 'no-store' });
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const msg = body?.message ?? body?.msg ?? body?.error_description ?? body?.error ?? res.statusText;
    throw new DbError(String(msg), res.status, body?.code ?? body?.error_code);
  }
  return body as T;
}

/** Table, colonne ou fonction absente : une migration SQL n'a pas encore été exécutée. */
export const isMissing = (e: unknown) => e instanceof DbError && ['PGRST202', 'PGRST204', 'PGRST205', '42P01', '42703', '42883'].includes(e.code ?? '');

/** Résultat de repli quand la migration indiquée manque : la page reste utilisable, le journal le signale. */
export async function optional<T>(p: Promise<T>, fallback: T, migration: string): Promise<T> {
  try {
    return await p;
  } catch (e) {
    if (!isMissing(e)) throw e;
    console.warn(`[base] migration ${migration} non appliquée`);
    return fallback;
  }
}

/** Encode une valeur pour un filtre PostgREST : eq.<valeur> */
export const eq = (v: string | number | boolean) => `eq.${encodeURIComponent(String(v))}`;
export const inList = (vs: (string | number)[]) => `in.(${vs.map((v) => `"${String(v).replace(/"/g, '')}"`).map(encodeURIComponent).join(',')})`;

type Filters = Record<string, string>;
const qs = (f: Filters) => Object.entries(f).map(([k, v]) => `${encodeURIComponent(k)}=${v}`).join('&');

export const db = {
  /** SELECT — `filters` au format PostgREST, ex. { user_id: eq(id), select: '*', order: 'added_at.desc' } */
  select<T>(table: string, filters: Filters = {}): Promise<T[]> {
    return call<T[]>(`/rest/v1/${table}?${qs({ select: '*', ...filters })}`);
  },
  async one<T>(table: string, filters: Filters): Promise<T | null> {
    const rows = await call<T[]>(`/rest/v1/${table}?${qs({ select: '*', ...filters, limit: '1' })}`);
    return rows[0] ?? null;
  },
  async count(table: string, filters: Filters = {}): Promise<number> {
    const { url } = config();
    const res = await fetch(`${url}/rest/v1/${table}?${qs({ select: 'count', ...filters })}`, { headers: headers({ Prefer: 'count=exact' }), method: 'HEAD', cache: 'no-store' });
    if (!res.ok) throw new DbError(`count ${table}: ${res.statusText}`, res.status);
    return Number(res.headers.get('content-range')?.split('/')[1] ?? 0);
  },
  insert<T>(table: string, rows: object | object[], opts: { upsert?: boolean; onConflict?: string } = {}): Promise<T[]> {
    const prefer = ['return=representation'];
    if (opts.upsert) prefer.push('resolution=merge-duplicates');
    const conflict = opts.onConflict ? `?on_conflict=${opts.onConflict}` : '';
    return call<T[]>(`/rest/v1/${table}${conflict}`, { method: 'POST', body: JSON.stringify(rows), headers: { Prefer: prefer.join(',') } });
  },
  update<T>(table: string, filters: Filters, patch: object): Promise<T[]> {
    return call<T[]>(`/rest/v1/${table}?${qs(filters)}`, { method: 'PATCH', body: JSON.stringify(patch), headers: { Prefer: 'return=representation' } });
  },
  remove(table: string, filters: Filters): Promise<null> {
    return call<null>(`/rest/v1/${table}?${qs(filters)}`, { method: 'DELETE' });
  },
  rpc<T>(fn: string, args: object = {}): Promise<T> {
    return call<T>(`/rest/v1/rpc/${fn}`, { method: 'POST', body: JSON.stringify(args) });
  },
};

/**
 * Authentification Supabase (comptes créés pendant la démonstration).
 * Le mot de passe est confié à Supabase Auth (haché par Supabase) ; l'application ne le conserve jamais.
 * Aucun e-mail n'est envoyé : le compte est confirmé d'office (adresses fictives recommandées).
 */
export const auth = {
  async createUser(email: string, password: string): Promise<{ id: string }> {
    return call<{ id: string }>('/auth/v1/admin/users', {
      method: 'POST',
      body: JSON.stringify({ email, password, email_confirm: true, app_metadata: { demo: true } }),
    });
  },
  /** Vérifie un couple e-mail / mot de passe ; renvoie l'identifiant du compte ou null. */
  async verifyPassword(email: string, password: string): Promise<string | null> {
    try {
      const r = await call<{ user?: { id: string } }>('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email, password }) });
      return r.user?.id ?? null;
    } catch (e) {
      if (e instanceof DbError && (e.status === 400 || e.status === 401)) return null;
      throw e;
    }
  },
};
