# X (Twitter)

Veröffentlichen Sie X-Posts aus Szenen (Text und Bilder).

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **X (Twitter)** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist.

## Konfiguration

Die Integration veröffentlicht mit Ihrem eigenen X-Konto über die X-API (Cloud-Dienst, kein lokales Gerät). Sie benötigen eine X-Entwickler-App:

1. Erstellen Sie eine App im [X-Entwicklerportal](https://developer.x.com/en/portal/dashboard).
2. Geben Sie ihr in den _User authentication settings_ die Berechtigung **Lesen und Schreiben**.
3. Erzeugen Sie **API-Schlüssel**, **API-Geheimnis**, **Zugriffstoken** und **Token-Geheimnis** (nach der Änderung der Berechtigung) und tragen Sie sie im Tab **Konfiguration** ein.
4. Klicken Sie auf **Verbindung testen**: Die Integration zeigt das verbundene Konto an.

Die Zugangsdaten werden als Geheimnisse gespeichert und nie protokolliert. Das Veröffentlichen unterliegt den Limits Ihres X-API-Tarifs.

## Szenen und Dashboards

- **Post auf X veröffentlichen** (Szenenaktion): `text` und optional `image_url` (https, JPEG, PNG, GIF oder WebP, max. 5 MB). Ausgaben: `post_id` und `post_url`.
- **Post auf X löschen** (Szenenaktion): anhand einer `post_id`, z. B. der Ausgabe der Veröffentlichung. Ausgabe: `deleted`.
- **X-Zugangsdaten abgelehnt** (Szenenauslöser): einmal ausgelöst, wenn X die Zugangsdaten ablehnt (abgelaufen, widerrufen, ohne Schreibrecht). Variable: `reason`.
- **Widget X (Twitter)**: Verbindungsstatus, Konto, letzter aus einer Szene veröffentlichter Post, eine Schaltfläche zum erneuten Prüfen und ein Link zum letzten Post.

## Hilfe

Fragen oder Probleme? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-x-twitter/issues).
