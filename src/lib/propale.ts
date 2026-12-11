// Fonctions communes à la page propale (/p/<token>) et à l'envoi d'une
// demande d'entretiens (/p/<token>/reponse). Côté serveur uniquement.

export const TOKEN_RE = /^[a-f0-9]{16,64}$/;

export const sha256hex = async (s: string) => {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
};

// Nom du cookie d'accès d'une propale protégée (valeur : sha256 token:mdp).
export const pwCookieName = (proposalId: string) => `pw_${proposalId.slice(0, 8)}`;

// Comparaison à durée constante (évite de deviner un secret caractère par caractère).
export function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Accès accordé : propale sans mot de passe, cookie valide, ou clé d'aperçu
// de l'équipe (?k=…, la même empreinte que le cookie, calculée dans /talents).
export async function hasAccess(
  proposal: { id: string; password?: string | null },
  token: string,
  cookie: string | undefined,
  previewKey?: string | null,
) {
  if (!proposal.password) return { ok: true, expected: null as string | null };
  const expected = await sha256hex(`${token}:${proposal.password}`);
  const ok = (!!cookie && safeEqual(cookie, expected)) || (!!previewKey && safeEqual(previewKey, expected));
  return { ok, expected };
}

// Lien de téléchargement d'un document : les fichiers privés (chemin nu
// « bucket/clé ») reçoivent un lien signé valable 7 jours ; une adresse
// http(s) complète est rendue telle quelle.
export async function docLink(url: string, key: string, value?: string | null) {
  if (!value) return null;
  if (/^https?:\/\//.test(value)) return value;
  const [bucket, ...rest] = value.split('/');
  if (!bucket || !rest.length) return null;
  try {
    const res = await fetch(`${url}/storage/v1/object/sign/${bucket}/${rest.map(encodeURIComponent).join('/')}`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ expiresIn: 7 * 24 * 3600 }),
    });
    if (!res.ok) return null;
    const { signedURL } = await res.json();
    return signedURL ? `${url}/storage/v1${signedURL}` : null;
  } catch {
    return null;
  }
}

// Jours : mêmes bornes que l'outil interne (0,5 à 365).
export const clampDays = (v: unknown, fallback = 10) => {
  const n = Number(String(v ?? '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? Math.min(365, Math.max(0.5, Math.round(n * 100) / 100)) : fallback;
};
