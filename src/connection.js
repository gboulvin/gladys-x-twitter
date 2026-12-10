// -----------------------------------------------------------------------------
// Connection check: ask X who the credentials belong to, remember the answer,
// report it to Gladys, and fire the `credentials_rejected` scene trigger when
// X refuses the credentials (once per transition, not on every check).
//
// The trigger is fired by this observation only, never as a consequence of a
// scene action: a scene bound to it would otherwise loop.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { hasCredentials } from './config.js';
import { createXClient } from './x.js';
import { CONNECTION, state } from './state.js';

const logger = createLogger({ name: 'connection' });

export const CREDENTIALS_REJECTED_TRIGGER = 'credentials_rejected';
export const SCENE_TRIGGER_KEYS = [CREDENTIALS_REJECTED_TRIGGER];

const MESSAGES = {
  notConfigured: {
    en: 'Fill in the four X credentials first.',
    fr: "Renseignez d'abord les quatre identifiants X.",
    de: 'Tragen Sie zuerst die vier X-Zugangsdaten ein.',
    es: 'Introduzca primero las cuatro credenciales de X.',
  },
  rejected: {
    en: 'X refused the credentials: check the keys and that the app has Read and write permission.',
    fr: "X a refusé les identifiants : vérifiez les clés et que l'app a la permission Lecture et écriture.",
    de: 'X hat die Zugangsdaten abgelehnt: Schlüssel prüfen und ob die App Lese- und Schreibrechte hat.',
    es: 'X rechazó las credenciales: compruebe las claves y que la app tenga permiso de lectura y escritura.',
  },
  error: {
    en: 'X could not be reached, try again later.',
    fr: "X n'est pas joignable, réessayez plus tard.",
    de: 'X ist nicht erreichbar, versuchen Sie es später erneut.',
    es: 'No se pudo contactar con X, inténtelo más tarde.',
  },
};

/**
 * Check the credentials. Resolves the new connection state and a message
 * (multi-language) for the Configuration screen.
 */
export async function checkConnection(gladys, config, { fetchImpl } = {}) {
  const previous = state.connection;
  let message;
  let reason = null;

  if (!hasCredentials(config)) {
    state.connection = CONNECTION.NOT_CONFIGURED;
    state.username = null;
    message = MESSAGES.notConfigured;
  } else {
    try {
      const account = await createXClient(config, { fetchImpl }).verify();
      state.connection = CONNECTION.OK;
      state.username = account.username;
      message = {
        en: `Connected as @${account.username}.`,
        fr: `Connecté en tant que @${account.username}.`,
        de: `Verbunden als @${account.username}.`,
        es: `Conectado como @${account.username}.`,
      };
    } catch (err) {
      state.username = null;
      if (err.status === 401 || err.status === 403) {
        state.connection = CONNECTION.REJECTED;
        message = MESSAGES.rejected;
        reason = err.message;
      } else {
        state.connection = CONNECTION.ERROR;
        message = MESSAGES.error;
        logger.warn(`Connection check failed: ${err.message}`);
      }
    }
  }

  const connected = state.connection === CONNECTION.OK;
  await gladys.setConnectionStatus(connected, connected ? undefined : message).catch(() => {});

  if (state.connection === CONNECTION.REJECTED && previous !== CONNECTION.REJECTED) {
    await gladys
      .publishSceneEvent(CREDENTIALS_REJECTED_TRIGGER, { reason })
      .catch((err) => logger.warn(`Could not fire the trigger: ${err.message}`));
  }
  return { connection: state.connection, message };
}
