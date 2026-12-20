segudab

## Cómo está organizado el código

- `index.html`, `productos.html`, `porque-elegirnos.html`, `contacto.html`: el contenido de cada página.
- `css/`: los estilos de cada página (`inicio.css`, `catalogo.css`, `porque-elegirnos.css`, `contacto.css`).
- `js/menu.js`: el menú del encabezado (compu y celu), compartido por todas las páginas.
- `js/catalogo.js`: catálogo, filtros, ventana de detalle, carrito y pedido por WhatsApp.
- `js/contacto.js`: formulario de contacto por WhatsApp.
- `productos/`: fotos de los productos, por carpeta (calzado, correajes, accesorios, Indumentaria).

Los productos se cargan en `productos.html`, cada uno en un bloque `product-card`.
El número de WhatsApp de los pedidos está en `js/catalogo.js` y `js/contacto.js` (`WHATSAPP_SEGUDAB`).
