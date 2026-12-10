// -----------------------------------------------------------------------------
// Dashboard widget: connection state, last post published from a scene, and
// shortcuts (recheck the connection, open the last post).
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { checkConnection } from './connection.js';
import { CONNECTION, state } from './state.js';
import { postUrl } from './x.js';

const logger = createLogger({ name: 'widgets' });

export const STATUS_WIDGET = 'x_status';
const ACTIONS = { CHECK: 'check_connection' };

const CONNECTION_VIEW = {
  [CONNECTION.OK]: {
    color: WIDGET_COLORS.SUCCESS,
    value: { en: 'Connected', fr: 'Connecté', de: 'Verbunden', es: 'Conectado' },
  },
  [CONNECTION.UNKNOWN]: {
    color: WIDGET_COLORS.NEUTRAL,
    value: { en: 'Checking', fr: 'Vérification', de: 'Prüfung', es: 'Comprobando' },
  },
  [CONNECTION.NOT_CONFIGURED]: {
    color: WIDGET_COLORS.WARNING,
    value: {
      en: 'Not set up',
      fr: 'Non configuré',
      de: 'Nicht eingerichtet',
      es: 'Sin configurar',
    },
  },
  [CONNECTION.REJECTED]: {
    color: WIDGET_COLORS.DANGER,
    value: { en: 'Refused', fr: 'Refusé', de: 'Abgelehnt', es: 'Rechazado' },
  },
  [CONNECTION.ERROR]: {
    color: WIDGET_COLORS.WARNING,
    value: { en: 'Unreachable', fr: 'Injoignable', de: 'Nicht erreichbar', es: 'No disponible' },
  },
};

const NONE = { en: 'None yet', fr: 'Aucun', de: 'Noch keiner', es: 'Ninguno' };

export const WIDGETS = {
  [STATUS_WIDGET]: {
    async get() {
      logger.debug(`onWidgetGet <- ${STATUS_WIDGET}`);
      const items = [
        {
          label: { en: 'Connection', fr: 'Connexion', de: 'Verbindung', es: 'Conexión' },
          icon: 'wifi',
          ...CONNECTION_VIEW[state.connection],
        },
        {
          label: { en: 'Account', fr: 'Compte', de: 'Konto', es: 'Cuenta' },
          icon: 'user',
          value: state.username ? `@${state.username}` : '-',
          color: WIDGET_COLORS.NEUTRAL,
        },
        {
          label: {
            en: 'Last post',
            fr: 'Dernier post',
            de: 'Letzter Post',
            es: 'Última publicación',
          },
          icon: 'send',
          value: state.lastPost ? state.lastPost.at.slice(0, 16).replace('T', ' ') : NONE,
          color: WIDGET_COLORS.NEUTRAL,
        },
      ];
      const components = [{ type: 'status', items }];
      components.push({
        type: 'button',
        label: { en: 'Check connection', fr: 'Vérifier', de: 'Prüfen', es: 'Comprobar' },
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: ACTIONS.CHECK },
      });
      if (state.lastPost) {
        components.push({
          type: 'button',
          label: {
            en: 'Open last post',
            fr: 'Ouvrir le post',
            de: 'Post öffnen',
            es: 'Abrir post',
          },
          icon: 'external-link',
          link: { url: postUrl(state.lastPost.id) },
        });
      }
      return { ttl_seconds: 300, components };
    },

    async action(gladys, { actionKey, config, fetchImpl }) {
      logger.info(`onWidgetAction <- ${STATUS_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.CHECK) {
        const { message } = await checkConnection(gladys, config, { fetchImpl });
        return message;
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull the widgets now (rate-limited core-side). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
