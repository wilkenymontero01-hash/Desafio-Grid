/* Keny Store · el diseño lo hace CSS Grid; este archivo agrega filtros, orden,
   favoritos, vista rápida, bolsa y el «inspector de grid». */

const PRODUCTOS = [
  { id: "ameli",  nombre: "Ameli",         cat: "Totes",       precio: 20.00, img: "cartera1.webp", desc: "Tote estructurado con cierre y asas largas. Cabe el portátil y todo lo del día." },
  { id: "siena",  nombre: "Siena Leather", cat: "Bandoleras",  precio: 24.99, img: "cartera4.webp", desc: "Bolso cilíndrico de cuero con correa ajustable y cierre de metal." },
  { id: "bossa",  nombre: "Bossa Nova",    cat: "Totes",       precio: 30.00, img: "cartera3.webp", desc: "Shopper plisado, ligero y amplio, con asas que se sostienen con una mano." },
  { id: "milano", nombre: "Milano",        cat: "Mini bolsos", precio: 25.00, img: "cartera5.webp", desc: "Mini bolso plateado con cadena. El toque brillante para salir de noche." },
  { id: "roma",   nombre: "Roma Weekend",  cat: "Viaje",       precio: 42.00, img: "cartera2.webp", desc: "Bolso de viaje acolchado para escapadas de fin de semana." },
];
const PRECIO_MAX = Math.ceil(Math.max(...PRODUCTOS.map((p) => p.precio)) / 10) * 10;

const $ = (s) => document.querySelector(s);
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const est = { cat: "Todos", precio: PRECIO_MAX, buscar: "", orden: "destacados", vista: "grid", soloFav: false };
let favs = new Set(), carro = {};
try { favs = new Set(JSON.parse(localStorage.getItem("ks:favs")) || []); carro = JSON.parse(localStorage.getItem("ks:carro")) || {}; } catch { /* vacío */ }
const guardar = () => { try { localStorage.setItem("ks:favs", JSON.stringify([...favs])); localStorage.setItem("ks:carro", JSON.stringify(carro)); } catch { /* ignorar */ } };

/* ---------- Lista filtrada ---------- */
function filtrados() {
  const q = est.buscar.trim().toLowerCase();
  let l = PRODUCTOS.filter((p) =>
    (est.cat === "Todos" || p.cat === est.cat) && p.precio <= est.precio && (!est.soloFav || favs.has(p.id)) &&
    (!q || p.nombre.toLowerCase().includes(q) || p.cat.toLowerCase().includes(q)));
  if (est.orden === "menor") l = [...l].sort((a, b) => a.precio - b.precio);
  if (est.orden === "mayor") l = [...l].sort((a, b) => b.precio - a.precio);
  if (est.orden === "nombre") l = [...l].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  return l;
}

function pintarCategorias() {
  const cats = ["Todos", ...new Set(PRODUCTOS.map((p) => p.cat))];
  const cont = $("#categorias");
  cont.innerHTML = "";
  for (const c of cats) {
    const n = c === "Todos" ? PRODUCTOS.length : PRODUCTOS.filter((p) => p.cat === c).length;
    const b = document.createElement("button");
    b.type = "button"; b.className = "categoria" + (est.cat === c ? " on" : "");
    b.innerHTML = `<p>${c === "Todos" ? "Todos los bolsos" : c}</p><span>(${n})</span>`;
    b.addEventListener("click", () => { est.cat = c; pintar(); });
    cont.append(b);
  }
}

function pintar() {
  pintarCategorias();
  const lista = filtrados(), cont = $("#lista");
  cont.className = "lista v-" + est.vista;
  cont.innerHTML = "";
  lista.forEach((p, i) => {
    const a = document.createElement("article");
    // La primera tarjeta ocupa 2 columnas y 2 filas (solo en vista cuadrícula y cuando hay varias)
    a.className = "card" + (i === 0 && lista.length > 2 && est.orden === "destacados" && est.cat === "Todos" && !est.buscar ? " destacada" : "");
    a.innerHTML = `
      <button class="fav${favs.has(p.id) ? " on" : ""}" type="button" data-fav="${p.id}" aria-pressed="${favs.has(p.id)}" aria-label="${favs.has(p.id) ? "Quitar" : "Agregar"} ${p.nombre} ${favs.has(p.id) ? "de" : "a"} favoritos">${favs.has(p.id) ? "♥" : "♡"}</button>
      <button class="img" type="button" data-rapida="${p.id}" aria-label="Ver ${p.nombre} en detalle"><img src="assets/img/${p.img}" alt="Bolso ${p.nombre}" loading="lazy" width="600" height="600"></button>
      <div class="card-t"><span class="cat">${p.cat}</span><h4>${p.nombre}</h4><p class="precio">${usd.format(p.precio)}</p></div>
      <button class="comprar" type="button" data-add="${p.id}">Comprar</button>`;
    cont.append(a);
  });
  $("#vacio").hidden = lista.length > 0;
  $("#conteo").textContent = `${lista.length} de ${PRODUCTOS.length} productos` + (est.cat !== "Todos" ? ` · ${est.cat}` : "");
  actualizarInspector();
}

/* ---------- Eventos de filtros ---------- */
$("#buscar").addEventListener("input", (e) => { est.buscar = e.target.value; pintar(); });
$("#orden").addEventListener("change", (e) => { est.orden = e.target.value; pintar(); });
$("#precio").max = PRECIO_MAX; $("#precio").value = PRECIO_MAX; $("#precioOut").textContent = usd.format(PRECIO_MAX).replace(".00", "");
$("#precio").addEventListener("input", (e) => { est.precio = Number(e.target.value); $("#precioOut").textContent = "$" + e.target.value; pintar(); });
$("#soloFav").addEventListener("change", (e) => { est.soloFav = e.target.checked; pintar(); });
$("#limpiar").addEventListener("click", () => {
  Object.assign(est, { cat: "Todos", precio: PRECIO_MAX, buscar: "", orden: "destacados", soloFav: false });
  $("#buscar").value = ""; $("#orden").value = "destacados"; $("#precio").value = PRECIO_MAX; $("#precioOut").textContent = "$" + PRECIO_MAX; $("#soloFav").checked = false;
  pintar();
});
document.querySelector(".vista").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-v]"); if (!b) return;
  est.vista = b.dataset.v;
  document.querySelectorAll(".vista button").forEach((x) => x.classList.toggle("on", x === b)); pintar();
});

/* ---------- Favoritos, compra y vista rápida ---------- */
const porId = (id) => PRODUCTOS.find((p) => p.id === id);
function alternarFav(id) { favs.has(id) ? favs.delete(id) : favs.add(id); guardar(); pintar(); if ($("#rapida").open) pintarRapida(id); }
function avisar(txt) {
  const a = $("#aviso"); a.textContent = txt; a.hidden = false; a.classList.remove("ver"); void a.offsetWidth; a.classList.add("ver");
  clearTimeout(avisar.t); avisar.t = setTimeout(() => (a.hidden = true), 2000);
}
function agregar(id) {
  carro[id] = (carro[id] || 0) + 1; guardar(); pintarCarro();
  const b = $("#carroN"); b.classList.remove("rebota"); void b.offsetWidth; b.classList.add("rebota");
  avisar(`${porId(id).nombre} agregado a tu bolsa`);
}
$("#lista").addEventListener("click", (e) => {
  const f = e.target.closest("[data-fav]"), a = e.target.closest("[data-add]"), r = e.target.closest("[data-rapida]");
  if (f) alternarFav(f.dataset.fav); else if (a) agregar(a.dataset.add); else if (r) { pintarRapida(r.dataset.rapida); $("#rapida").showModal(); }
});
function pintarRapida(id) {
  const p = porId(id), d = $("#rapida");
  d.dataset.id = id;
  $("#rq-img").src = `assets/img/${p.img}`; $("#rq-img").alt = `Bolso ${p.nombre}`;
  $("#rq-cat").textContent = p.cat; $("#rq-nombre").textContent = p.nombre; $("#rq-desc").textContent = p.desc; $("#rq-precio").textContent = usd.format(p.precio);
  $("#rq-fav").textContent = favs.has(id) ? "♥ En favoritos" : "♡ Favorito";
}
$("#rq-add").addEventListener("click", () => agregar($("#rapida").dataset.id));
$("#rq-fav").addEventListener("click", () => alternarFav($("#rapida").dataset.id));

/* ---------- Bolsa ---------- */
function pintarCarro() {
  const ids = Object.keys(carro).filter((id) => porId(id) && carro[id] > 0);
  const n = ids.reduce((s, id) => s + carro[id], 0), total = ids.reduce((s, id) => s + carro[id] * porId(id).precio, 0);
  $("#carroN").hidden = n === 0; $("#carroN").textContent = n;
  $("#carroVacio").hidden = n > 0; $("#totalCarro").textContent = usd.format(total);
  $("#lineasCarro").innerHTML = ids.map((id) => {
    const p = porId(id);
    return `<li><img src="assets/img/${p.img}" alt="" width="52" height="52"><div><b>${p.nombre}</b><small>${usd.format(p.precio)}</small></div>
      <div class="q"><button type="button" data-a="-" data-id="${id}" aria-label="Quitar uno de ${p.nombre}">−</button><span>${carro[id]}</span><button type="button" data-a="+" data-id="${id}" aria-label="Agregar uno de ${p.nombre}">+</button></div></li>`;
  }).join("");
}
$("#lineasCarro").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-id]"); if (!b) return;
  carro[b.dataset.id] = Math.max(0, (carro[b.dataset.id] || 0) + (b.dataset.a === "+" ? 1 : -1));
  if (!carro[b.dataset.id]) delete carro[b.dataset.id];
  guardar(); pintarCarro();
});
$("#vaciar").addEventListener("click", () => { carro = {}; guardar(); pintarCarro(); });
$("#abrirCarro").addEventListener("click", () => $("#carro").showModal());
document.querySelectorAll("dialog").forEach((d) => {
  d.querySelector(".cerrar").addEventListener("click", () => d.close());
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
});

/* ---------- Inspector de grid ---------- */
const tienda = $("#tienda"), insp = $("#inspector"), btnGrid = $("#verGrid");
function actualizarInspector() {
  if (insp.hidden) return;
  const g = getComputedStyle(tienda), p = getComputedStyle($("#lista"));
  const areas = (g.gridTemplateAreas || "").replace(/" "/g, '"\n  "');
  $("#codigoGrid").textContent =
`.grid-container {
  display: grid;
  grid-template-areas:
  ${areas};
  grid-template-columns:
    ${g.gridTemplateColumns};
}
.lista {
  display: ${p.display};
  grid-template-columns:
    ${p.gridTemplateColumns.split(" ").length} col. (${p.gridTemplateColumns.split(" ")[0]})
  gap: ${p.gap};
}`;
}
btnGrid.addEventListener("click", () => {
  const on = btnGrid.getAttribute("aria-pressed") !== "true";
  btnGrid.setAttribute("aria-pressed", on); document.body.classList.toggle("debug", on); insp.hidden = !on; actualizarInspector();
});
let rz; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(actualizarInspector, 120); });

pintarCarro();
pintar();
