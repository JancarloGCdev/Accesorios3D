# Accesorios 3D — prototipo de tienda

Prototipo de una tienda de collares, aretes, pulseras, anillos y bolsos con probador 3D:

- Historia al hacer scroll con un maniquí que va luciendo cada pieza.
- Probador 3D: vistas de cuerpo, rostro, perfil, espalda y 360°, con modo "Ver al tocar" o "Armar la pinta".
- "Crea tu modelo": tono de piel, ojos, cabello, peinado, cuerpo, estatura y vestido.
- Tienda tipo catálogo, looks listos con descuento y pedido por WhatsApp.
- Juego "Descubre tu brillo".

![Celular](capturas-movil.png)
![PC](capturas-pc.png)

## Verlo en local

```bash
python -m http.server 8200
```

Abrir http://localhost:8200

## Datos de ejemplo

El nombre de la marca, los precios, las etiquetas, el descuento y el número de WhatsApp son de muestra. Se editan en `productos.js`.

## Créditos

La modelo base se generó con [MakeHuman / MPFB](https://static.makehumancommunity.org/) (assets CC0) en Blender. Las joyas y los bolsos son procedurales (three.js).
