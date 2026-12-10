# X (Twitter)

Publish X posts from scenes (text and images).

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **X (Twitter)** and click **Install**.
3. Wait for the container to start.

## Configuration

The integration posts with your own X account through the X API (cloud service, no local device). It needs an X developer app:

1. Create an app on the [X developer portal](https://developer.x.com/en/portal/dashboard).
2. In _User authentication settings_, give it **Read and write** permission.
3. Generate the **API key**, **API key secret**, **access token** and **access token secret** (after changing the permission) and paste them in the **Configuration** tab.
4. Click **Test the connection**: the integration shows the account it is connected as.

The credentials are stored as secrets and never logged. Posting is subject to the limits of your X API plan.

## Scenes and dashboards

- **Publish a post on X** (scene action): `text` and an optional `image_url` (https, JPEG, PNG, GIF or WebP, 5 MB at most). Outputs: `post_id` and `post_url`.
- **Delete a post on X** (scene action): from a `post_id`, for instance the output of the publish action. Output: `deleted`.
- **X credentials rejected** (scene trigger): fired once when X refuses the credentials (expired, revoked, missing write permission). Variable: `reason`.
- **X (Twitter) widget**: connection state, account, last post published from a scene, a button to recheck the connection and a link to the last post.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-x-twitter/issues).
