// Demande d'entretiens envoyée par le client depuis sa propale (/p/<token>).
// Placée sous /p/<token>/ pour recevoir le cookie d'accès des propales protégées.
// Enregistre la demande (table proposal_responses) et prévient l'équipe par email.
import type { APIRoute } from 'astro';
import { serverEnv, isEmail, PRIVATE_PAGE_HEADERS } from '../../../lib/form-guards';
import { TOKEN_RE, hasAccess, pwCookieName, clampDays } from '../../../lib/propale';

export const prerender = false;

// Destinataires des demandes d'entretiens (décision de MJ, 9 déc. 2026).
const TEAM_TO = ['hugo@digitags.work', 'mj@donutz.fr'];

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const euro = (n: number) => n.toLocaleString('fr-FR', { maximumFractionDigits: 2 });

export const POST: APIRoute = async ({ params, request, locals, cookies }) => {
  const json = (status: number, body: object) =>
    new Response(JSON.stringify(body), { status, headers: { ...PRIVATE_PAGE_HEADERS, 'Content-Type': 'application/json' } });
  const { SUPABASE_URL: url, SUPABASE_SERVICE_KEY: key, RESEND_API_KEY: resendKey } = serverEnv(locals);
  const token = String(params.token ?? '');
  if (!url || !key) return json(500, { ok: false, error: 'Service momentanément indisponible.' });
  if (!TOKEN_RE.test(token)) return json(404, { ok: false, error: 'Proposition introuvable.' });
  const H = { apikey: key, Authorization: `Bearer ${key}` };
  const rest = async (path: string) => {
    const r = await fetch(`${url}/rest/v1/${path}`, { headers: H });
    return r.ok ? r.json() : [];
  };

  let body: any;
  try { body = await request.json(); } catch { return json(400, { ok: false, error: 'Requête invalide.' }); }
  // Piège anti-robots : champ caché qui doit rester vide.
  if (body?.website) return json(200, { ok: true });

  const [proposal] = await rest(`proposals?select=id,title,password,client_name,client_can_edit_days,contact_first_name,contact_last_name,contact_email,clients(name)&token=eq.${token}&archived=eq.false&limit=1`);
  if (!proposal) return json(404, { ok: false, error: 'Cette proposition n\'est plus disponible.' });
  const access = await hasAccess(proposal, token, cookies.get(pwCookieName(proposal.id))?.value);
  if (!access.ok) return json(403, { ok: false, error: 'Accès expiré — rechargez la page et saisissez à nouveau le mot de passe.' });

  // Champs vides : contact saisi par l'équipe à la création de la propale.
  const name = String(body?.name ?? '').trim()
    || [proposal.contact_first_name, proposal.contact_last_name].filter(Boolean).join(' ').trim();
  const email = String(body?.email ?? '').trim() || String(proposal.contact_email ?? '').trim();
  const message = String(body?.message ?? '').replace(/\r\n?/g, '\n').trim();
  const start = /^\d{4}-\d{2}-\d{2}$/.test(String(body?.start ?? '')) ? String(body.start) : null;
  if (!name || name.length > 120) return json(400, { ok: false, error: 'Indiquez votre nom.' });
  if (!isEmail(email)) return json(400, { ok: false, error: 'Adresse email invalide.' });
  if (message.length > 3000) return json(400, { ok: false, error: 'Message trop long (3 000 caractères maximum).' });

  // Profils retenus : uniquement ceux de cette propale ; montants recalculés ici.
  const items: any[] = await rest(`proposal_items?select=id,role_label,tjm,days_week,sort,profiles(name,job)&proposal_id=eq.${proposal.id}&order=sort`);
  const posted = new Map<string, unknown>(
    (Array.isArray(body?.items) ? body.items : []).slice(0, 50).map((x: any) => [String(x?.id ?? ''), x?.days]),
  );
  const chosen = items
    .map((it, i) => ({ it, n: i + 1 }))
    .filter(({ it }) => posted.has(it.id))
    .map(({ it, n }) => {
      const days = proposal.client_can_edit_days === false
        ? clampDays(it.days_week)
        : clampDays(posted.get(it.id), clampDays(it.days_week));
      const tjm = Number(it.tjm) > 0 ? Number(it.tjm) : 0;
      return { item_id: it.id, consultant: n, role: it.role_label || it.profiles?.job || '', name: it.profiles?.name ?? '', days, tjm };
    });
  if (!chosen.length) return json(400, { ok: false, error: 'Cochez au moins un profil.' });
  const total = chosen.reduce((s, c) => s + c.tjm * c.days, 0);

  // Une demande par minute et 20 par jour au plus pour une même propale.
  const since = new Date(Date.now() - 24 * 3600e3).toISOString();
  const recent: any[] = await rest(`proposal_responses?select=created_at&proposal_id=eq.${proposal.id}&created_at=gte.${since}&order=created_at.desc&limit=20`);
  if (recent.length >= 20 || (recent[0] && Date.now() - new Date(recent[0].created_at).getTime() < 60e3)) {
    return json(429, { ok: false, error: 'Votre demande a bien été reçue. Patientez une minute avant d\'en envoyer une autre.' });
  }

  const ins = await fetch(`${url}/rest/v1/proposal_responses`, {
    method: 'POST',
    headers: { ...H, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({
      proposal_id: proposal.id,
      contact_name: name,
      contact_email: email,
      message: message || null,
      start_date: start,
      // Le nom réel reste côté équipe : il n'est jamais renvoyé au client.
      items: chosen,
      total: total || null,
    }),
  });
  if (!ins.ok) return json(500, { ok: false, error: 'L\'envoi a échoué — réessayez, ou écrivez-nous à hello@digitags.work.' });

  // Notification de l'équipe (best effort : la demande est déjà enregistrée).
  // En développement seulement, PROPALE_TEST_TO redirige l'email vers une seule adresse de test.
  const testTo = import.meta.env.DEV ? (import.meta.env.PROPALE_TEST_TO as string | undefined) : undefined;
  if (resendKey) {
    const client = proposal.clients?.name ?? proposal.client_name ?? '';
    const startFr = start ? new Date(start).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'non précisé';
    const rows = chosen.map((c) => `<tr>
        <td style="padding:6px 12px 6px 0;">Consultant ${c.consultant}</td>
        <td style="padding:6px 12px 6px 0;"><strong>${esc(c.name)}</strong>${c.role ? ` · ${esc(c.role)}` : ''}</td>
        <td style="padding:6px 12px 6px 0;">${euro(c.days)} j</td>
        <td style="padding:6px 0;">${c.tjm ? `${euro(c.tjm)} €/j` : 'sur devis'}</td>
      </tr>`).join('');
    try {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: 'digitags.work <talents@digitags.work>',
          to: testTo ? [testTo] : TEAM_TO,
          reply_to: email,
          subject: `${testTo ? '[TEST] ' : ''}Demande d'entretiens — ${proposal.title}${client ? ` (${client})` : ''}`,
          html: `<div style="font-family:sans-serif;font-size:14px;color:#111c3f;">
            <h2 style="margin:0 0 12px;">Demande d'entretiens</h2>
            <p style="margin:0 0 14px;"><strong>${esc(name)}</strong> (<a href="mailto:${esc(email)}">${esc(email)}</a>)${client ? ` — ${esc(client)}` : ''} souhaite rencontrer ${chosen.length > 1 ? `${chosen.length} profils` : '1 profil'} de la propale « ${esc(proposal.title)} ».</p>
            <table style="border-collapse:collapse;font-size:14px;margin-bottom:14px;">${rows}</table>
            <p style="margin:0 0 6px;">Démarrage souhaité : ${esc(startFr)}</p>
            <p style="margin:0 0 14px;">Budget estimé : ${total ? `${euro(total)} € HT` : 'sur devis'}</p>
            ${message ? `<p style="white-space:pre-wrap;border-left:3px solid #2b46f0;padding-left:12px;margin:0 0 14px;">${esc(message)}</p>` : ''}
            <p style="margin:0 0 8px;"><a href="https://www.digitags.work/talents#reponses=${proposal.id}" style="display:inline-block;background:#111c3f;color:#fff;text-decoration:none;font-weight:700;padding:10px 16px;border-radius:8px;">Voir la demande dans la propale →</a></p>
            <p style="margin:0;"><a href="https://www.digitags.work/talents#edit=${proposal.id}">Modifier la propale</a> · <a href="https://www.digitags.work/p/${token}">Page client</a> — répondez directement à cet email pour écrire au client.</p>
          </div>`,
        }),
      });
    } catch { /* la notification ne doit jamais faire échouer la demande */ }
  }

  return json(200, { ok: true });
};
