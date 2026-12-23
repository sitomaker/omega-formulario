/*
 * OMEGA · Crea un ZIP en el navegador (sin subir nada a ningún sitio).
 *
 * OmegaZip.crear([{ ruta: "carpeta/archivo.pdf", datos: Uint8Array, fecha: Date }]) -> Uint8Array
 *
 * Sin comprimir (los Excel, PDF y Word ya van comprimidos) y con los nombres en UTF-8,
 * para que las tildes y la ñ lleguen bien.
 */
(function (raiz) {
  "use strict";

  var TABLA = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(datos) {
    var c = 0xffffffff;
    for (var i = 0; i < datos.length; i++) c = TABLA[(c ^ datos[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function utf8(texto) {
    if (typeof TextEncoder !== "undefined") return new TextEncoder().encode(texto);
    return Uint8Array.from(Buffer.from(texto, "utf8"));
  }

  // Ruta segura dentro del ZIP: barras normales, sin «..», sin unidad ni barra inicial.
  function limpiarRuta(ruta) {
    return String(ruta).replace(/\\/g, "/").split("/")
      .filter(function (p) { return p && p !== "." && p !== ".."; })
      .map(function (p) { return p.replace(/[\u0000-\u001f]/g, "").replace(/^[A-Za-z]:$/, ""); })
      .filter(Boolean)
      .join("/");
  }

  function fechaDos(d) {
    d = d instanceof Date && !isNaN(d) ? d : new Date(2026, 0, 1);
    var año = Math.max(1980, Math.min(2107, d.getFullYear()));
    return {
      hora: (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2),
      dia: ((año - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()
    };
  }

  function crear(entradas) {
    var partes = [];
    var central = [];
    var desplazamiento = 0;
    var vistas = {};
    entradas.forEach(function (e) {
      var ruta = limpiarRuta(e.ruta);
      if (!ruta || vistas[ruta]) return;
      vistas[ruta] = true;
      var nombre = utf8(ruta);
      var datos = e.datos instanceof Uint8Array ? e.datos : new Uint8Array(e.datos || 0);
      var crc = crc32(datos);
      var f = fechaDos(e.fecha);

      var local = new DataView(new ArrayBuffer(30));
      local.setUint32(0, 0x04034b50, true);
      local.setUint16(4, 20, true);          // versión necesaria
      local.setUint16(6, 0x0800, true);      // nombres en UTF-8
      local.setUint16(8, 0, true);           // sin comprimir
      local.setUint16(10, f.hora, true);
      local.setUint16(12, f.dia, true);
      local.setUint32(14, crc, true);
      local.setUint32(18, datos.length, true);
      local.setUint32(22, datos.length, true);
      local.setUint16(26, nombre.length, true);
      local.setUint16(28, 0, true);
      partes.push(new Uint8Array(local.buffer), nombre, datos);

      var cd = new DataView(new ArrayBuffer(46));
      cd.setUint32(0, 0x02014b50, true);
      cd.setUint16(4, 20, true);
      cd.setUint16(6, 20, true);
      cd.setUint16(8, 0x0800, true);
      cd.setUint16(10, 0, true);
      cd.setUint16(12, f.hora, true);
      cd.setUint16(14, f.dia, true);
      cd.setUint32(16, crc, true);
      cd.setUint32(20, datos.length, true);
      cd.setUint32(24, datos.length, true);
      cd.setUint16(28, nombre.length, true);
      cd.setUint32(42, desplazamiento, true);
      central.push(new Uint8Array(cd.buffer), nombre);

      desplazamiento += 30 + nombre.length + datos.length;
    });
    var tamCentral = central.reduce(function (s, p) { return s + p.length; }, 0);
    var fin = new DataView(new ArrayBuffer(22));
    fin.setUint32(0, 0x06054b50, true);
    fin.setUint16(8, central.length / 2, true);
    fin.setUint16(10, central.length / 2, true);
    fin.setUint32(12, tamCentral, true);
    fin.setUint32(16, desplazamiento, true);
    var todo = partes.concat(central, [new Uint8Array(fin.buffer)]);
    var total = todo.reduce(function (s, p) { return s + p.length; }, 0);
    var salida = new Uint8Array(total);
    var pos = 0;
    todo.forEach(function (p) { salida.set(p, pos); pos += p.length; });
    return salida;
  }

  var api = { crear: crear, limpiarRuta: limpiarRuta, crc32: crc32 };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else raiz.OmegaZip = api;
})(typeof window !== "undefined" ? window : this);
