# Portafolio

Sitio estático: no hay que instalar ni compilar nada.

| Quiero cambiar | Archivo |
|---|---|
| Textos de la portada | `index.html` |
| La página de cada proyecto | `caso-pagos.html`, `caso-beneficios.html`, etc. |
| Colores | las primeras líneas de `styles.css` |
| Imágenes | carpeta `img/` (mismo nombre = se reemplaza) |
| Animaciones | `script.js` |

## Agregar un proyecto

1. En `index.html`, copia un bloque `<article class="carta">` dentro de su empresa y cambia textos, temas (`data-temas`) e imagen. Su color se define en `styles.css`, en la lista «Colores por proyecto».
2. Duplica `caso-beneficios.html`, ponle otro nombre y enlázalo desde ese bloque.

## Antes de publicar

- [ ] Reemplazar `correo@ejemplo.com` y el nombre
- [ ] Completar «Lo que dejé fuera» en `caso-pagos.html` (está escondido)
- [ ] Quitar la línea `noindex` de las dos páginas para que Google las encuentre
- [ ] Revisar que no haya datos internos: en un repositorio público los ve cualquiera

## Publicar

En GitHub: **Settings > Pages > Deploy from a branch > main > / (root)**.
