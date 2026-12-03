# La Aventura de Thiago e Irina

Juegos educativos para tablet: Irina (3 años) y Thiago (casi 5). Funciona sin internet una vez instalada.

- **Irina:** Animales, Burbujas de colores, Sombras mágicas, Merienda (contar) y Pintar.
- **Thiago:** Tren de los números, Memoria de dinosaurios, Cohete de las letras, Series de superhéroes y Pintar.
- **Juntos:** Cohete del equipo (pantalla partida), Memoria por turnos y Pintamos juntos.
- La dificultad se adapta sola. Una pegatina cada 5 estrellas (20 por niño).
- **Zona de padres:** mantener pulsado el candado 3 segundos (aviso de descanso, voz, niveles, borrar progreso).

## Publicar en GitHub Pages

1. En GitHub, crea un repositorio (por ejemplo `aventura`) o usa el tuyo.
2. Pulsa **Add file › Upload files** y arrastra *todo el contenido* de esta carpeta (index.html, css, js, icons, manifest.webmanifest, sw.js). `index.html` tiene que quedar en la raíz.
3. **Settings › Pages › Build and deployment**: Source = *Deploy from a branch*, Branch = `main` y carpeta `/ (root)`. Guarda.
4. En 1 o 2 minutos estará en `https://TU-USUARIO.github.io/aventura/`.

## Instalar en la tablet Android

1. Abre esa dirección en **Chrome**.
2. Menú ⋮ › **Instalar aplicación** (o «Añadir a pantalla de inicio»).
3. Ábrela una vez con internet; desde entonces funciona sin conexión.
4. Si la voz no habla en español: Ajustes › Sistema › Idioma › Salida de texto a voz › Google › instala Español (España).
5. Recomendado: Ajustes › Seguridad › **Fijar aplicación**, para que no salgan de los juegos.

## Actualizar

Sube los archivos nuevos y cambia `VERSION` en `sw.js` (por ejemplo `aventura-v2`) para que la tablet descargue la versión nueva.
El progreso de los niños se guarda en la tablet y no se pierde al actualizar.
