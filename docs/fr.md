# X (Twitter)

Publiez des posts X depuis vos scènes (texte et images).

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis la boutique des intégrations externes.
2. Cherchez **X (Twitter)** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur.

## Configuration

L'intégration publie avec votre propre compte X via l'API X (service cloud, aucun appareil local). Il faut une app développeur X :

1. Créez une app sur le [portail développeur X](https://developer.x.com/en/portal/dashboard).
2. Dans _User authentication settings_, donnez-lui la permission **Lecture et écriture**.
3. Générez la **clé d'API**, son **secret**, le **jeton d'accès** et son **secret** (après avoir changé la permission) et collez-les dans l'onglet **Configuration**.
4. Cliquez sur **Tester la connexion** : l'intégration affiche le compte connecté.

Les identifiants sont stockés comme secrets et jamais écrits dans les journaux. La publication est soumise aux limites de votre offre d'API X.

## Scènes et tableaux de bord

- **Publier un post sur X** (action de scène) : `text` et une `image_url` facultative (https, JPEG, PNG, GIF ou WebP, 5 Mo maximum). Sorties : `post_id` et `post_url`.
- **Supprimer un post sur X** (action de scène) : à partir d'un `post_id`, par exemple la sortie de l'action de publication. Sortie : `deleted`.
- **Identifiants X refusés** (déclencheur de scène) : émis une fois quand X refuse les identifiants (expirés, révoqués, sans permission d'écriture). Variable : `reason`.
- **Widget X (Twitter)** : état de la connexion, compte, dernier post publié depuis une scène, un bouton pour revérifier la connexion et un lien vers le dernier post.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-x-twitter/issues).
