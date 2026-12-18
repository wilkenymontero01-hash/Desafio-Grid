# 👜 Desafío CSS Grid · Keny Store

Tienda de bolsos maquetada con **CSS Grid**: layout por áreas con nombre, catálogo adaptable, tarjeta destacada y un *inspector de grid* que muestra cómo está armado.

👉 **Ver en vivo:** https://wilkenymontero01-hash.github.io/Desafio-Grid/

## ✨ Qué incluye

- Layout general con `grid-template-areas` (`nav`, `sidebar`, `productos`, `footer`) que se reorganiza en 3 puntos de quiebre.
- Catálogo con `repeat(auto-fill, minmax())`, `grid-auto-flow: dense` y una tarjeta que ocupa **2 columnas × 2 filas**.
- **Inspector de grid**: dibuja las áreas y muestra en vivo los valores calculados por el navegador.
- Filtros por categoría y precio, búsqueda, orden, vista cuadrícula/lista y favoritos.
- Vista rápida y bolsa de compras con `<dialog>`; todo se guarda en el navegador.

## 🛠️ Tecnologías

HTML5 · CSS Grid · CSS3 · JavaScript (módulos ES, `getComputedStyle`, `<dialog>`, `localStorage`)

Sin frameworks ni dependencias externas: se abre directamente desde GitHub Pages.

## 📂 Estructura

```text
index.html
assets/
├── css/style.css
├── js/app.js
└── img/*.webp
```

## ▶️ Probarlo en tu computador

Como usa módulos de JavaScript, ábrelo con un servidor local (no con doble click):

```bash
python3 -m http.server 8000
# luego entra a http://localhost:8000
```

## 📝 Notas

- Productos y precios (USD) son de demostración.

## 👩‍💻 Autora

**Wilkeny Montero** · [GitHub](https://github.com/wilkenymontero01-hash) · [LinkedIn](https://www.linkedin.com/in/wilkeny-montero-per%C3%A9z-9281b6388)
