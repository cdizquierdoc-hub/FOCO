/* ==========================================================================
   Constructores de las 7 láminas como listas de elementos editables
   ========================================================================== */

/* Ambiente fijo de cocina para refrigeradoras (la IA no siempre respeta la categoría) */
const COCINAS = [
  "cocina equipada con gabinetes, encimera de mármol, estufa y fregadero, sin muebles de sala",
  "cocina residencial con fregadero, estufa y gabinetes de cocina, no es un baño; interior de cocina moderna de noche, encimera de mármol oscuro, gabinetes de madera oscura y luz LED cálida bajo los gabinetes",
  "cocina residencial con fregadero, estufa y gabinetes de cocina, no es un baño; interior de cocina moderna de noche con encimera de mármol oscuro, grifo de bronce y estantes iluminados con plantas",
  "cocina equipada con isla de madera oscura, luz LED cálida y repisas con utensilios de cocina"
];
const LAVANDERIAS = [
  "cuarto de lavado minimalista de una casa, pared lisa azul medio, paleta de azul, blanco y madera clara, una percha de madera con una camisa blanca colgada de una barra en la pared, y una canasta de mimbre clara en el piso, piso claro, luz suave, sin electrodomésticos, no es sala, no está vacío",
  "cuarto de lavado minimalista de una casa, pared lisa azul medio, paleta de azul, blanco y madera clara, una canasta de mimbre clara llena de prendas blancas y azul claro en el piso, piso claro, luz suave, sin electrodomésticos, no es sala, no está vacío",
  "cuarto de lavado minimalista de una casa, pared lisa azul medio, paleta de azul, blanco y madera clara, una barra en la pared con dos perchas con prendas blancas y azul claro, piso claro, luz suave, sin electrodomésticos, no es sala, no está vacío"
];
/* Climatización (aires, ventiladores): solo un cuarto minimalista con una pared lisa, sin objetos */
const CLIMATIZACION = [
  "ambiente de climatización: cuarto minimalista de una casa, pared lisa de un solo color azul medio que ocupa casi toda la imagen, piso liso claro, luz suave, sin objetos ni muebles",
  "ambiente de climatización: cuarto minimalista de una casa, pared lisa azul medio con luz suave lateral, piso claro liso, sin objetos ni muebles",
  "ambiente de climatización: cuarto minimalista, pared azul medio lisa y sobria, piso claro, sin objetos"
];
function ambienteSeguro(ficha, descripcion, indice) {
  const cat = ((ficha.categoria || "") + " " + (ficha.modelo || "")).toLowerCase();
  if (/refri|congela|nevera|frigor|rf\d/.test(cat)) return COCINAS[indice] + ", vista frontal de la pared de la cocina, espacio libre y piso despejado frente al producto, sin isla ni mesa, iluminación luminosa";
  if (/aire|ventilad|climat|clima/.test(cat)) return CLIMATIZACION[indice % CLIMATIZACION.length];
  if (/lavad|secad|plancha|ropa/.test(cat)) return LAVANDERIAS[indice % LAVANDERIAS.length];
  return descripcion;
}

/* Encabezado: tipo del producto en mayúsculas + código SMC */
function encabezadoFicha(D) {
  return (D.tipo || "producto").toUpperCase() + " " + D.modelo;
}

/* Reparte el texto en líneas parejas (sin una palabra sola al final), con el mismo número de líneas */
function parejo(texto, peso, tam, w) {
  if (String(texto || "").includes("\n")) return texto;
  fuente(MEDIR, peso, tam);
  const n = envolver(MEDIR, texto, w).length;
  if (n < 2) return texto;
  let lineas = envolver(MEDIR, texto, w);
  for (let a = w; a > w * 0.5; a -= 6) { const l = envolver(MEDIR, texto, a); if (l.length > n) break; lineas = l; }
  return lineas.join("\n");
}

function laminaPortada(D, fi) {
  const E = [imagenEl(D.ambientes.portada, { fondo: true })];
  const tamT = Math.min(
    ajustarLinea(MEDIR, D.modelo, 800, 1150, 150, 60),
    ajustarLinea(MEDIR, D.portada.titulo, 800, 1150, 150, 60)
  );
  const desc = fit(D.portada.texto, 400, 1150, 200, 44, 26, 1.3);
  const altoDesc = desc.lineas.length * desc.tam * desc.lh;
  const yDesc = H - 60 - altoDesc;
  const yTit2 = yDesc - 26;
  E.push(productoEl(fi, 860, 1480, 1010));
  E.push(elem("rect", { x: 0, y: 0, w: W, h: H, fondo: true, relleno: { lineal: [0, 1, 0, 0.3], stops: [[0, "rgba(10,8,6,.85)"], [1, "rgba(10,8,6,0)"]] } }));
  E.push(elem("rect", { x: -100, y: 70, w: 530, h: 200, radio: 100, relleno: AZUL }));
  const lw = 290, lh = lw * D.logo.height / D.logo.width;
  E.push(imagenEl(D.logo, { x: 50, y: 70 + (200 - lh) / 2, w: lw, h: lh }));
  E.push(txt({ texto: D.portada.titulo, x: 110, y: yTit2 - 1.02 * tamT - 0.95 * tamT, w: 1150, tam: tamT, lh: 1, sombra: true }));
  E.push(txt({ texto: D.modelo, x: 110, y: yTit2 - 0.95 * tamT, w: 1150, tam: tamT, lh: 1, sombra: true }));
  E.push(txt({ texto: D.portada.texto, x: 110, y: yDesc, w: 1150, tam: desc.tam, lh: 1.3, sombra: true, peso: 400 }));
  return { nombre: NOMBRES_LAMINA[0], fondo: BLANCO, elementos: E };
}

/* Corta un texto en oraciones completas sin pasar del máximo de palabras */
function capPalabras(texto, max) {
  const oraciones = String(texto || "").match(/[^.!?]+[.!?]*/g) || [String(texto || "")];
  let salida = "", n = 0;
  for (const o of oraciones) {
    const t = o.trim(); if (!t) continue;
    const k = t.split(/\s+/).length;
    if (n + k > max && salida) break;
    salida += (salida ? " " : "") + t; n += k;
  }
  return salida;
}

/* Los datos de cada lámina: el espacio del refrigerador va con el del congelador, y la eficiencia
   (Clase A) solo aparece en la lámina del motor inverter / ahorro de energía */
const ENERGIA_RE = /inverter|energ|compresor|motor|consumo|eficien/i;
function datosDeLamina(D, idx) {
  const esEnergia = (i) => D.beneficios.slice(i * 2, i * 2 + 2).some((b) => ENERGIA_RE.test(b.titulo + " " + b.texto));
  const eficiencia = D.datos.filter((d) => /eficien|clase/i.test(d.etiqueta || ""));
  const pareja = D.datos.filter((d) => /refrigerad|congelad/i.test(d.etiqueta || "") && !/eficien|clase/i.test(d.etiqueta || ""));
  const otros = D.datos.filter((d) => !/eficien|clase|refrigerad|congelad/i.test(d.etiqueta || ""));
  const energiaIdx = [0, 1].find(esEnergia);
  if (energiaIdx === undefined) {
    const lista = [...pareja, ...otros];
    return [lista[idx * 2], lista[idx * 2 + 1]];
  }
  // La eficiencia va en la lámina del motor inverter; el par del refrigerador y congelador va en la otra
  if (idx === energiaIdx) return [eficiencia[0], otros[0]];
  return [...pareja, ...otros.slice(1)].slice(0, 2);
}

function laminaBeneficios(D, idx, fi) {
  const amb = idx === 0 ? D.ambientes.b1 : D.ambientes.b2;
  const E = [panelChevron(amb)];
  E.push(productoEl(fi, 860, 1540, 1010));

  const enc = encabezadoFicha(D);
  const e = fit(enc, 800, 680, 60, 40, 24, 1.2);
  E.push(txt({ texto: enc, x: 90, y: 110 - e.tam * 0.95, w: 680, tam: e.tam, peso: 800, color: AZUL, lh: 1.2 }));
  // Subtítulo propio de estas dos características, que llena el espacio superior
  const subT = (D.subtitulos && D.subtitulos[idx]) || D.subtitulo || "Tecnología, frescura y comodidad en un solo lugar.";
  const sub = fit(subT, 600, 680, 70, 30, 20, 1.2);
  E.push(txt({ texto: subT, x: 90, y: 140, w: 680, tam: sub.tam, peso: 600, color: AZUL, lh: 1.2 }));
  E.push(txt({ texto: "BENEFICIOS:", x: 90, y: 262 - 28 * 0.95, w: 640, tam: 28, peso: 800, color: AZUL, alin: "center" }));

  // Detalle técnico de cada característica (aquí sí cabe más texto)
  const X = 90, CW = 640, CH = 300, ys = [350, 720];
  // Las dos tarjetas usan el mismo tamaño de título y de texto
  const dos = D.beneficios.slice(idx * 2, idx * 2 + 2), altoB = CH - 62 - 32;
  const textoB = (b) => String(b.texto || "").includes("\n") ? b.texto : capPalabras(b.texto, 26);
  const tamTitB = Math.min(...dos.map((b) => fit(b.titulo, 800, CW - 60, 90, 36, 26, 1.1).tam));
  const altoTitB = (b) => fit(b.titulo, 800, CW - 60, 9999, tamTitB, tamTitB, 1.1).lineas.length * tamTitB * 1.1;
  const tamTxB = Math.min(...dos.map((b) => fit(textoB(b), 400, CW - 60, altoB - altoTitB(b) - 14, 26, 20, 1.3).tam));
  dos.forEach((b, i) => {
    const y = ys[i], cx = X + CW / 2;
    E.push(elem("rect", { x: X, y, w: CW, h: CH, radio: 46, relleno: BLANCO, borde: { color: AZUL, ancho: 3 } }));
    E.push(elem("circulo", { x: cx - 62, y: y - 62, w: 124, h: 124, relleno: AZUL }));
    E.push(elem("icono", { x: cx - 44, y: y - 44, w: 88, h: 88, clave: D.iconos[idx * 2 + i], color: BLANCO }));
    // Título y texto centrados en el espacio bajo el icono, con la misma separación arriba y abajo
    const topA = y + 62 + 16, AH = CH - 62 - 32;
    const tit = fit(b.titulo, 800, CW - 60, 9999, tamTitB, tamTitB, 1.1);
    const hT = tit.lineas.length * tit.tam * tit.lh;
    // Con viñetas (un modo por línea) no se recorta: cada línea es un modo
    const tx = textoB(b);
    const cu = fit(tx, 400, CW - 60, 9999, tamTxB, tamTxB, 1.3);
    const hC = cu.lineas.length * cu.tam * cu.lh;
    const yT = topA + (AH - hT - 14 - hC) / 2;
    E.push(txt({ texto: parejo(b.titulo, 800, tamTitB, CW - 60), x: X + 30, y: yT, w: CW - 60, tam: tit.tam, peso: 800, color: AZUL, alin: "center", lh: tit.lh }));
    E.push(txt({ texto: parejo(tx, 400, tamTxB, CW - 60), x: X + 30, y: yT + hT + 14, w: CW - 60, tam: cu.tam, peso: 400, color: AZUL, alin: "center", lh: cu.lh }));
  });

  // Cifras de características adicionales (no son las 4 principales), dos por lámina
  const datosLamina = datosDeLamina(D, idx);
  [0, 1].forEach((i) => {
    const dato = datosLamina[i];
    if (!dato || !dato.valor) return;
    const bx = 1760, by = i === 0 ? 250 : 800;
    E.push(elem("circulo", { x: bx - 125, y: by - 125, w: 250, h: 250, relleno: AZUL, sombra: true }));
    E.push(elem("circulo", { x: bx - 103, y: by - 103, w: 206, h: 206, relleno: BLANCO }));
    const tv = fit(dato.valor, 800, 150, 90, 56, 26, 1.05);
    const te = fit(dato.etiqueta || "", 400, 150, 60, 22, 16, 1.1);
    const altoV = tv.lineas.length * tv.tam * tv.lh, altoE = te.lineas.length * te.tam * te.lh;
    const yV = by - (altoV + 8 + altoE) / 2;
    E.push(txt({ texto: dato.valor, x: bx - 75, y: yV, w: 150, tam: tv.tam, peso: 800, color: AZUL, alin: "center", lh: tv.lh }));
    E.push(txt({ texto: dato.etiqueta || "", x: bx - 75, y: yV + altoV + 8, w: 150, tam: te.tam, peso: 400, color: AZUL, alin: "center", lh: te.lh }));
  });
  return { nombre: NOMBRES_LAMINA[idx + 1], fondo: BLANCO, elementos: E };
}

function laminaCuatro(D, fi) {
  const E = [panelChevron(D.ambientes.c4)];
  E.push(productoEl(fi, 820, 1600, 1020));
  const tit = "CARACTERÍSTICAS PRINCIPALES";
  const t = fit(tit, 800, 700, 80, 64, 40, 1.1);
  E.push(txt({ texto: tit, x: 90, y: 90, w: 700, tam: t.tam, peso: 800, color: AZUL, lh: 1.1 }));
  const s = fit(D.modelo, 600, 700, 40, 28, 20, 1.2);
  E.push(txt({ texto: D.modelo, x: 90, y: 90 + t.tam * 1.1 + 6, w: 700, tam: s.tam, peso: 600, color: AZUL, lh: 1.2 }));

  const cols = [90, 460], filas = [310, 670], CW = 340, CH = 258;
  // Todas las tarjetas usan el mismo tamaño de título y de texto, para que los espacios sean uniformes
  const cuatro = D.beneficios.slice(0, 4), ANCHO = 304, ALTO = CH - 56 - 24;
  const tamTit = Math.min(...cuatro.map((b) => fit(b.titulo, 800, ANCHO, 68, 26, 20, 1.1).tam));
  const altoTit = (b) => fit(b.titulo, 800, ANCHO, 9999, tamTit, tamTit, 1.1).lineas.length * tamTit * 1.1;
  const tamTx = Math.min(...cuatro.map((b) => fit(b.corto || b.texto, 400, ANCHO, ALTO - altoTit(b) - 12, 24, 18, 1.3).tam));
  cuatro.forEach((b, i) => {
    const x = cols[i % 2], y = filas[Math.floor(i / 2)], cx = x + CW / 2;
    E.push(elem("rect", { x, y, w: CW, h: CH, radio: 40, relleno: BLANCO, borde: { color: AZUL, ancho: 3 } }));
    E.push(elem("circulo", { x: cx - 56, y: y - 56, w: 112, h: 112, relleno: AZUL }));
    E.push(elem("icono", { x: cx - 36, y: y - 36, w: 72, h: 72, clave: D.iconos[i], color: BLANCO }));
    // Título y explicación centrados en la tarjeta
    const topA = y + 56 + 12, AH = ALTO;
    const tt = fit(b.titulo, 800, ANCHO, 9999, tamTit, tamTit, 1.1);
    const hT = tt.lineas.length * tt.tam * tt.lh;
    const tx = b.corto || b.texto;
    const cu = fit(tx, 400, ANCHO, 9999, tamTx, tamTx, 1.3);
    const hC = cu.lineas.length * cu.tam * cu.lh;
    const yT = topA + (AH - hT - 12 - hC) / 2;
    E.push(txt({ texto: parejo(b.titulo, 800, tamTit, ANCHO), x: x + 18, y: yT, w: ANCHO, tam: tt.tam, peso: 800, color: AZUL, alin: "center", lh: tt.lh }));
    E.push(txt({ texto: parejo(tx, 400, tamTx, ANCHO), x: x + 18, y: yT + hT + 12, w: ANCHO, tam: cu.tam, peso: 400, color: AZUL, alin: "center", lh: cu.lh }));
  });
  return { nombre: NOMBRES_LAMINA[3], fondo: BLANCO, elementos: E };
}

function laminaDespacho(D, fi) {
  const E = [];
  E.push(elem("poli", { x: 1130, y: 0, w: 790, h: H, pts: [[0.1519, 0], [1, 0], [1, 1], [0.405, 1], [0, 0.5]], relleno: AZUL }));

  // Título: "Ficha para" regular + "PEDIDOS Y DESPACHOS" en negrita
  const p1 = "Ficha para ", p2 = "PEDIDOS Y DESPACHOS";
  let tam = 84;
  for (; tam > 40; tam -= 2) {
    fuente(MEDIR, 400, tam); const a = MEDIR.measureText(p1).width;
    fuente(MEDIR, 800, tam); const b = MEDIR.measureText(p2).width;
    if (a + b <= 1080) break;
  }
  fuente(MEDIR, 400, tam); const anchoA = MEDIR.measureText(p1).width;
  fuente(MEDIR, 800, tam); const anchoB = MEDIR.measureText(p2).width;
  E.push(txt({ texto: p1, x: 90, y: 170 - tam * 0.95, w: anchoA + 10, tam, peso: 400, color: AZUL }));
  E.push(txt({ texto: p2, x: 90 + anchoA, y: 170 - tam * 0.95, w: anchoB + 10, tam, peso: 800, color: AZUL }));

  // Especificaciones en 3 columnas, con el mismo tamaño de letra y centradas verticalmente
  const items = D.despacho.slice(0, 15);
  // Cuadrícula ordenada: filas y columnas alineadas, se lee de izquierda a derecha y de arriba abajo
  const nCols = items.length <= 3 ? 1 : items.length <= 6 ? 2 : 3;
  const nFilas = Math.ceil(items.length / nCols);
  const separacion = 1020 / nCols;
  const columnasX = Array.from({ length: nCols }, (_, c) => 60 + c * separacion);
  const yIni = 225, yFin = 990;
  const ic = 62, anchoT = Math.round(separacion - ic - 26);
  // Etiqueta con "/" separado por espacios: puede partirse en dos líneas sin invadir la columna de al lado
  const etiquetaDe = (t) => String(t || "").replace(/\//g, " / ").replace(/\s+/g, " ").trim();
  const medirItem = (it, s) => {
    const et = fit(etiquetaDe(it.etiqueta), 800, anchoT, 9999, 28 * s, 28 * s, 1.12);
    const va = fit(it.valor, 400, anchoT, 9999, 24 * s, 24 * s, 1.2);
    const altoE = et.lineas.length * 28 * s * 1.12, altoV = va.lineas.length * 24 * s * 1.2;
    return { et, va, altoE, altoV, h: Math.max(ic, altoE + 6 + altoV) };
  };
  // La palabra más larga también debe caber en su columna
  const anchoPalabra = (s) => {
    let mayor = 0;
    items.forEach((it) => {
      [[etiquetaDe(it.etiqueta), 800, 28 * s], [it.valor, 400, 24 * s]].forEach(([t, peso, tam]) => {
        fuente(MEDIR, peso, tam);
        String(t || "").split(String(t).includes("\n") ? "\n" : /\s+/).forEach((w) => { mayor = Math.max(mayor, MEDIR.measureText(w).width); });
      });
    });
    return mayor;
  };
  // La letra crece lo necesario para llenar la celda, sin pasar del alto de fila ni del ancho de columna
  let escalaD = 3;
  // Cada fila mide lo que ocupa su dato más alto y la separación entre filas es siempre la misma
  const altosFila = (s) => Array.from({ length: nFilas }, (_, f) => Math.max(...items.slice(f * nCols, f * nCols + nCols).map((it) => medirItem(it, s).h)));
  const sumar = (l) => l.reduce((t, v) => t + v, 0);
  while (escalaD > 0.9 && (sumar(altosFila(escalaD)) + (nFilas - 1) * 40 > yFin - yIni || anchoPalabra(escalaD) > anchoT)) escalaD -= 0.05;
  const altosF = altosFila(escalaD), huecoF = Math.min(90, (yFin - yIni - sumar(altosF)) / Math.max(1, nFilas - 1));
  const ySup = yIni + (yFin - yIni - sumar(altosF) - huecoF * (nFilas - 1)) / 2;
  const yFila = altosF.map((_, f) => ySup + sumar(altosF.slice(0, f)) + huecoF * f);
  const tamE = 28 * escalaD, tamV = 24 * escalaD;
  items.forEach((item, i) => {
    const x = columnasX[i % nCols], fila = Math.floor(i / nCols);
    const m = medirItem(item, escalaD);
    const y = yFila[fila];
    E.push(elem("icono", { x, y: y + tamE * 0.5 - ic / 2, w: ic, h: ic, clave: ICONO_DESPACHO[item.icono] || claveIcono(item.etiqueta), color: AZUL }));
    E.push(txt({ texto: etiquetaDe(item.etiqueta), x: x + ic + 20, y, w: anchoT, tam: tamE, peso: 800, color: AZUL, lh: 1.12 }));
    E.push(txt({ texto: item.valor, x: x + ic + 20, y: y + m.altoE + 6, w: anchoT, tam: tamV, peso: 400, color: AZUL, lh: 1.2 }));
  });
  E.push(productoEl(fi, 860, 1560, 1030));

  // Píldoras de garantía, más pequeñas para no tapar el producto. La de 10 años solo si es inverter
  const pastillas = [{ y: 420, n: "1 AÑO", t: ["de garantía en todo el producto"] }];
  if (D.inverter) pastillas.push({ y: 680, n: "10 AÑOS", t: ["de garantía total", "en el compresor."] });
  pastillas.forEach((p) => {
    const px = 1130, pw = 480, ph = 124;
    E.push(elem("rect", { x: px, y: p.y, w: pw, h: ph, radio: ph / 2, sombra: true, relleno: { lineal: [0, 0, 1, 0], stops: [[0, MARINO], [1, "#3F5FB8"]] } }));
    let tamN = 56;
    fuente(MEDIR, 800, tamN);
    while (MEDIR.measureText(p.n).width > 190 && tamN > 36) { tamN -= 2; fuente(MEDIR, 800, tamN); }
    const anchoN = MEDIR.measureText(p.n).width;
    E.push(txt({ texto: p.n, x: px + 26, y: p.y + ph / 2 - tamN * 0.6, w: anchoN + 20, tam: tamN, peso: 800, color: BLANCO, lh: 1.1 }));
    const xT = px + 26 + anchoN + 20, maxT = px + pw - 26 - xT;
    const det = fit(p.t.join("\n"), 400, maxT, ph - 20, 34, 24, 1.15);
    const altoT = det.lineas.length * det.tam * det.lh;
    E.push(txt({ texto: p.t.join("\n"), x: xT, y: p.y + (ph - altoT) / 2, w: maxT, tam: det.tam, peso: 400, color: BLANCO, lh: det.lh }));
  });
  return { nombre: NOMBRES_LAMINA[4], fondo: BLANCO, elementos: E };
}

function laminaFija(indice, img) {
  return { nombre: NOMBRES_LAMINA[indice], fondo: BLANCO, elementos: [imagenEl(img, { fondo: true })] };
}

function construirLaminas(D) {
  const n = estado.productos.length;
  const f = (i) => i % n;
  // Un icono distinto para cada una de las 4 características principales
  D.iconos = asignarIconos(D.beneficios.map((b) => b.titulo));
  return [
    laminaPortada(D, f(0)),
    laminaCuatro(D, f(1)),
    laminaBeneficios(D, 0, f(2)),
    laminaBeneficios(D, 1, f(3)),
    laminaDespacho(D, f(4)),
    laminaFija(5, estado.fijas.respaldo),
    laminaFija(6, estado.fijas.cierre)
  ];
}
