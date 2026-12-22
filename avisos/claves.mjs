/* Escribe una clave VAPID nueva (JWK privada) para cargar como secreto:
   node claves.mjs | npx wrangler secret put VAPID */
const k = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
process.stdout.write(JSON.stringify(await crypto.subtle.exportKey('jwk', k.privateKey)));
