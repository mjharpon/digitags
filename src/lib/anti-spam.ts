// Filtre anti faux leads du formulaire de contact (/api/contact).
//
// Constat (déc. 2026) : le champ piège « site_web » ne suffit plus. Les faux
// leads reçus relevaient de 4 familles : robots à données générées (noms et
// sociétés fictifs, phrase absurde), robots qui recopient un texte du site,
// arnaques « partenariat d'agence » au nom de grandes marques (domaines .us…),
// démarchage commercial.
//
// Principe : aucun refus visible. Une soumission suspecte est quand même
// enregistrée, marquée « [Filtré : raison] » et déjà traitée (handled), sans
// email de notification. Un vrai lead filtré par erreur reste récupérable dans
// la table contact_submissions. Le robot reçoit la même réponse « ok ».

// Textes du site qu'un robot recopie dans le message (FR + EN).
const SITE_PHRASES = [
  'du poc à la production',
  'vérifiés et recommandés par leurs pairs',
  'composées de freelances vérifiés',
  'ni une plateforme, ni une esn',
  'from poc to production',
  'vetted and recommended by their peers',
  'neither a platform nor',
];

// Extensions de domaine très utilisées par les robots et les arnaques
// « partenariat » (domaines imitant une marque : kitchenaidglobal.us…).
const SUSPICIOUS_TLDS = ['.us', '.my.id', '.xyz', '.top', '.click', '.icu', '.buzz', '.cfd', '.sbs', '.shop', '.online', '.site', '.store', '.ru', '.cn'];

// Arnaque récurrente : une « marque » cherche une agence partenaire.
const PARTNERSHIP_SCAM = /\b(agency partnerships?|partnership with (an|a|your) (experienced )?(digital )?(marketing )?agency|long-term partnership|lead the marketing team)\b/i;

// Sociétés fictives des générateurs de fausses données (« Miller - Oberbrunner »,
// « Bernhard LLC »), associées à un message très court et sans rapport.
const FAKE_COMPANY = /^[A-Z][a-z]+(?: - [A-Z][a-z]+| LLC| Inc| Group|, [A-Z][a-z]+ and [A-Z][a-z]+)$/;

// Un vrai brief, même court, parle presque toujours de notre métier.
const BUSINESS_WORDS = /(freelance|mission|besoin|projet|project|design|d[ée]v|product|produit|marketing|seo|sea|ads|data|tech|site|app|need|looking|cherch|recherch|expert|consultant|équipe|team|devis|quote|budget)/i;

const MIN_DELAY_MS = 4000; // temps minimum entre l'affichage de la page et l'envoi

type Input = {
  email: string;
  societe: string;
  message: string;
  elapsed: string; // ms depuis l'affichage de la page (posé par le script du formulaire)
  interacted: string; // '1' si une vraie frappe ou un clic a eu lieu
};

/** Raison du filtrage, ou null si la soumission paraît légitime. */
export function spamReason({ email, societe, message, elapsed, interacted }: Input): string | null {
  // Envoi direct à l'API, sans passer par la page (le script pose ces champs).
  if (!elapsed) return 'envoi sans passer par le formulaire';
  const ms = Number(elapsed);
  if (!Number.isFinite(ms) || ms < MIN_DELAY_MS) return 'envoyé trop vite après l’ouverture de la page';
  if (interacted !== '1') return 'aucune frappe au clavier ni clic';

  const text = message.toLowerCase();
  if (SITE_PHRASES.some((p) => text.includes(p))) return 'message recopié depuis le site';
  if (PARTNERSHIP_SCAM.test(message)) return 'sollicitation « partenariat d’agence »';
  if (FAKE_COMPANY.test(societe) && message.length < 80 && !BUSINESS_WORDS.test(message)) return 'société et message générés par un robot';
  if ((message.match(/https?:\/\//gi) ?? []).length > 2) return 'trop de liens dans le message';

  const domain = email.split('@')[1]?.toLowerCase() ?? '';
  if (SUSPICIOUS_TLDS.some((t) => domain.endsWith(t))) return `domaine d’email suspect (${domain})`;

  return null;
}
