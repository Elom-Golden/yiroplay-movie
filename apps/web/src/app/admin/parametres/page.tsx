import { Suspense } from 'react';
import { Check, CircleAlert, RotateCcw } from 'lucide-react';
import { db, eq } from '@/services/db';
import { requireAdmin } from '@/services/guards';
import { resetDemo } from '@/app/admin/actions';
import { PageHead, Panel, fmtDateTime } from '@/ui/dashboard';
import { Button } from '@/ui/primitives';

export const metadata = { title: 'Paramètres et démo' };

export default function SettingsPage(props: PageProps<'/admin/parametres'>) {
  return (
    <>
      <PageHead title="Paramètres et démonstration" sub="Réinitialisation de la démonstration et informations techniques" />
      <Suspense fallback={<div className="h-80 animate-pulse rounded-[16px] bg-white/5" />}><Settings {...props} /></Suspense>
    </>
  );
}

async function Settings({ searchParams }: PageProps<'/admin/parametres'>) {
  await requireAdmin('/admin/parametres');
  const sp = await searchParams;
  const meta = await db.one<{ value: string }>('demo_meta', { key: eq('last_reset') });
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <Panel title="Réinitialiser la démonstration">
        {sp.reinitialise === '1' && <p role="status" className="mb-3 flex items-center gap-2 rounded-xl border border-green/40 bg-green/8 p-3 text-[13px] text-green-text"><Check className="size-4" />Démonstration réinitialisée.</p>}
        {sp.erreur === 'confirmation' && <p role="alert" className="mb-3 flex items-center gap-2 rounded-xl border border-danger/40 bg-danger/8 p-3 text-[13px] text-danger-text"><CircleAlert className="size-4" />Saisissez exactement REINITIALISER pour confirmer.</p>}
        <p className="text-[13px] text-sand">Remet la base partagée dans son état de départ, pour tous les appareils :</p>
        <ul className="my-3 list-disc pl-5 text-[13px] text-sand marker:text-amber">
          <li>comptes et productions créés pendant la démonstration supprimés ;</li>
          <li>Ma liste, progression, réactions et goûts des comptes de démo restaurés, demandes de langues effacées ;</li>
          <li>productions d’exemple à chaque statut et demande de producteur en attente recréées ;</li>
          <li>réglages du catalogue, tarifs, pays, genres et campagnes publicitaires remis à leur valeur de départ.</li>
        </ul>
        <p className="mb-4 text-[12px] text-taupe">Dernière réinitialisation : {meta ? fmtDateTime(String(meta.value)) : '—'}</p>
        <form action={resetDemo} className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="confirm" className="text-[12.5px] font-semibold text-sand">Pour confirmer, saisissez REINITIALISER</label>
            <input id="confirm" name="confirm" autoComplete="off" className="h-[42px] w-60 rounded-field border border-line-2 bg-white/4 px-4 text-[14px] uppercase outline-none focus:border-ember" />
          </div>
          <Button type="submit" variant="danger" size="sm"><RotateCcw className="size-4" /> Réinitialiser</Button>
        </form>
      </Panel>
      <Panel title="Données et sécurité">
        <dl className="grid grid-cols-[minmax(0,10rem)_1fr] gap-x-4 gap-y-2.5 text-[13px]">
          <dt className="text-taupe">Base de données</dt><dd>Supabase (partagée entre appareils)</dd>
          <dt className="text-taupe">Accès</dt><dd>Serveur uniquement ; clé publique sans aucun droit (sécurité au niveau des lignes)</dd>
          <dt className="text-taupe">Session</dt><dd>Cookie signé ; rôle relu en base à chaque requête</dd>
          <dt className="text-taupe">Paiements</dt><dd>Simulés, aucune donnée bancaire</dd>
          <dt className="text-taupe">Vidéos</dt><dd>Envoi simulé, aucun fichier transmis</dd>
          <dt className="text-taupe">Indexation</dt><dd>Désactivée (noindex)</dd>
        </dl>
      </Panel>
    </div>
  );
}
