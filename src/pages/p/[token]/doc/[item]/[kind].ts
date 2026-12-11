// Document d'un profil (CV, portfolio PDF) affiché dans la visionneuse de la propale.
// Le fichier ne quitte le stockage privé que par ici : accès vérifié (cookie de la
// propale), profil appartenant bien à cette propale, aucune URL de fichier exposée.
// Le client le consulte dans la page (rendu PDF.js), sans bouton de téléchargement.
import type { APIRoute } from 'astro';
import { serverEnv, PRIVATE_PAGE_HEADERS } from '../../../../../lib/form-guards';
import { TOKEN_RE, hasAccess, pwCookieName } from '../../../../../lib/propale';

export const prerender = false;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_BYTES = 25 * 1024 * 1024;

export const GET: APIRoute = async ({ params, locals, cookies }) => {
  const fail = (status: number) => new Response(null, { status, headers: PRIVATE_PAGE_HEADERS });
  const { SUPABASE_URL: url, SUPABASE_SERVICE_KEY: key } = serverEnv(locals);
  const token = String(params.token ?? '');
  const itemId = String(params.item ?? '');
  const kind = String(params.kind ?? '');
  if (!url || !key) return fail(500);
  if (!TOKEN_RE.test(token) || !UUID_RE.test(itemId) || !['cv', 'portfolio'].includes(kind)) return fail(404);
  const H = { apikey: key, Authorization: `Bearer ${key}` };
  const rest = async (path: string) => {
    const r = await fetch(`${url}/rest/v1/${path}`, { headers: H });
    return r.ok ? r.json() : [];
  };

  const [proposal] = await rest(`proposals?select=id,password&token=eq.${token}&archived=eq.false&limit=1`);
  if (!proposal) return fail(404);
  const access = await hasAccess(proposal, token, cookies.get(pwCookieName(proposal.id))?.value);
  if (!access.ok) return fail(403);

  const [item] = await rest(`proposal_items?select=profiles(cv_url,cv_anonyme_url,portfolio_pdf_url)&id=eq.${itemId}&proposal_id=eq.${proposal.id}&limit=1`);
  const p = item?.profiles;
  if (!p) return fail(404);
  // Formats consultables dans la visionneuse : PDF (PDF.js) et images.
  // Même choix que la page propale : le CV de la fiche, sinon celui déposé depuis l'outil.
  const TYPES: Record<string, string> = { pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' };
  const extOf = (v?: string | null) => (String(v ?? '').split('?')[0].match(/\.([a-z0-9]+)$/i)?.[1] ?? '').toLowerCase();
  const candidates: (string | null)[] = kind === 'cv' ? [p.cv_url, p.cv_anonyme_url] : [p.portfolio_pdf_url];
  const value = candidates.find((v) => v && TYPES[extOf(v)]) ?? null;
  const ext = extOf(value);
  if (!value) return fail(404);

  // Chemin nu « bucket/clé » (stockage privé), ou URL publique de notre propre stockage.
  let src: string;
  if (/^https:\/\//i.test(value)) {
    if (!value.startsWith(`${url}/storage/v1/`)) return fail(404);
    src = value;
  } else {
    const [bucket, ...restPath] = value.split('/');
    if (!bucket || !restPath.length) return fail(404);
    src = `${url}/storage/v1/object/authenticated/${bucket}/${restPath.map(encodeURIComponent).join('/')}`;
  }
  const file = await fetch(src, { headers: H });
  if (!file.ok || !file.body) return fail(404);
  const size = Number(file.headers.get('content-length') ?? 0);
  if (size > MAX_BYTES) return fail(413);

  return new Response(file.body, {
    status: 200,
    headers: {
      ...PRIVATE_PAGE_HEADERS,
      'Content-Type': TYPES[ext],
      'Content-Disposition': 'inline',
      'X-Robots-Tag': 'noindex, nofollow',
      ...(size ? { 'Content-Length': String(size) } : {}),
    },
  });
};
