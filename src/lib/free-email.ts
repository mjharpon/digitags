// Messageries gratuites / grand public : refusées sur le formulaire de contact
// client (on y attend un email professionnel). Partagé entre la page (contrôle
// immédiat) et /api/contact (contrôle serveur). Pas utilisé pour l'inscription
// freelance, où une adresse personnelle est normale.
const FREE_DOMAINS = [
  // Internationaux
  'gmail.com', 'googlemail.com', 'outlook.com', 'hotmail.com', 'live.com', 'msn.com',
  'yahoo.com', 'ymail.com', 'rocketmail.com', 'icloud.com', 'me.com', 'mac.com', 'aol.com',
  'gmx.com', 'gmx.net', 'mail.com', 'proton.me', 'protonmail.com', 'pm.me', 'tutanota.com',
  'zoho.com', 'yandex.com', 'yandex.ru', 'mail.ru', 'qq.com', '163.com', '126.com',
  // Déclinaisons nationales fréquentes
  'hotmail.fr', 'hotmail.co.uk', 'hotmail.it', 'hotmail.es', 'hotmail.de', 'hotmail.be',
  'outlook.fr', 'outlook.be', 'outlook.de', 'live.fr', 'live.be', 'live.co.uk',
  'yahoo.fr', 'yahoo.co.uk', 'yahoo.de', 'yahoo.es', 'yahoo.it', 'gmx.fr', 'gmx.de', 'web.de', 'libero.it',
  // Fournisseurs d'accès français
  'orange.fr', 'wanadoo.fr', 'free.fr', 'sfr.fr', 'neuf.fr', 'laposte.net', 'bbox.fr',
  'numericable.fr', 'club-internet.fr', 'aliceadsl.fr', 'cegetel.net', 'voila.fr',
];

export function isFreeEmail(email: string): boolean {
  const domain = email.trim().toLowerCase().split('@')[1] ?? '';
  return FREE_DOMAINS.includes(domain);
}
