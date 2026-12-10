# X (Twitter)

Publique posts en X desde sus escenas (texto e imágenes).

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **X (Twitter)** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor.

## Configuración

La integración publica con su propia cuenta de X mediante la API de X (servicio en la nube, sin dispositivo local). Necesita una app de desarrollador de X:

1. Cree una app en el [portal de desarrolladores de X](https://developer.x.com/en/portal/dashboard).
2. En _User authentication settings_, dele el permiso de **lectura y escritura**.
3. Genere la **clave de API**, su **secreto**, el **token de acceso** y su **secreto** (después de cambiar el permiso) y péguelos en la pestaña **Configuración**.
4. Haga clic en **Probar la conexión**: la integración muestra la cuenta conectada.

Las credenciales se guardan como secretos y nunca se registran en los logs. La publicación está sujeta a los límites de su plan de la API de X.

## Escenas y paneles

- **Publicar un post en X** (acción de escena): `text` y una `image_url` opcional (https, JPEG, PNG, GIF o WebP, máx. 5 MB). Salidas: `post_id` y `post_url`.
- **Eliminar un post en X** (acción de escena): a partir de un `post_id`, por ejemplo la salida de la publicación. Salida: `deleted`.
- **Credenciales de X rechazadas** (disparador de escena): se emite una vez cuando X rechaza las credenciales (caducadas, revocadas, sin permiso de escritura). Variable: `reason`.
- **Widget X (Twitter)**: estado de la conexión, cuenta, último post publicado desde una escena, un botón para volver a comprobar y un enlace al último post.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-x-twitter/issues).
