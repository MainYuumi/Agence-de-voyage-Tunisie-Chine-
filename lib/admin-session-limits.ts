/** Durées de la session admin, sans dépendance serveur : importable par le navigateur (AdminSessionGuard). */
/** An admin session also ends after this long without activity (the browser reports activity: see AdminSessionGuard). */
export const ADMIN_IDLE_MS = 30 * 60 * 1000;
/** The admin is warned this long before the idle limit. */
export const ADMIN_IDLE_WARNING_MS = 2 * 60 * 1000;
