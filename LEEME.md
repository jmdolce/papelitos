# Papelitos

App para decidir de a dos: frascos con ideas, y la app saca una. Sin build ni dependencias que instalar.

- `index.html`: la app.
- `mundo3d.js`: el escenario en 3D (frascos, velas, bruma). Baja la calidad sola si el celu no llega; `?calidad=0`, `1` o `2` la fuerza.
- `arte/`: la pared, las velas, los libros, el sobre y el lacre, renderizados. Los que terminan en `_on` y `_off` son la misma imagen con las velas prendidas y apagadas. Si se cambia alguno, hay que cambiar el nombre de la caché en `sw.js`.
- `sonido.js`: los sonidos, generados en el momento.
- `vendor/`: Three.js 0.170 (licencia MIT). Si se actualiza, hay que cambiar el nombre de la caché en `sw.js`.

## Reglas del sorteo

- Lo que sale no vuelve a salir. Queda en «Ya salieron».
- Cada uno tiene un veto por sorteo. Después de dos vetos, lo que sale es definitivo.
- Un papelito vetado descansa ese día y vuelve a jugar desde el siguiente.
- Un plan que al final no se hizo se puede devolver al frasco a mano.
- El combo saca uno de cada frasco elegido. El veto cambia un solo papelito.
- Una sorpresa la lee solo quien la escribió hasta que sale.
- Los papelitos que llevan más tiempo esperando tienen más chances (hasta 5 veces más).
- Lo que espera algo, o está en un frasco cerrado, no entra en el sorteo. Con fecha, se libera solo.

## Datos

Usa la base de Firebase de Pipiland (`pipiland-juegos`), en `papelitos/p/<código>`. No hay cuentas: quien tenga el enlace puede ver y cambiar todo, así que no hay que compartirlo.

Las fotos van achicadas en `papelitos/fotos/<código>/<papelito>/<persona>`.

Las reglas de la base necesitan una parte `papelitos` con `p/$codigo` y `fotos/$codigo`, que solo se leen y escriben con un código de 20 letras o más. El archivo completo, `database.rules.json`, no se sube a GitHub porque incluye las reglas de Pipiland. Si se publican las reglas desde el repo de Pipiland, tienen que incluir esta parte.

## Avisos

`avisos/` es un Worker de Cloudflare (plan gratis). Guarda las suscripciones, avisa cuando el otro saca un papelito, confirma un plan o mete una sorpresa, y a las 11 de Argentina avisa lo que se libera ese día. La clave privada va como secreto `VAPID` y nunca en el código. La dirección del Worker se pone en `AVISOS`, en `index.html`.

## Probar en la compu

    python3 -m http.server 8000

## Ícono del iPhone

El manifiesto no lleva `start_url` a propósito: así el ícono guarda el enlace completo, con el código y la persona. En iPhone la app de inicio no comparte datos con Safari, y sin eso habría que entrar de nuevo.
