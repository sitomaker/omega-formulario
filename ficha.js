/*
 * OMEGA · respuestas → ficha.md
 * =============================
 *
 * Funciones puras: con las mismas respuestas devuelven siempre la misma ficha,
 * byte a byte. No usan la fecha, ni el azar, ni APIs del navegador (funciona
 * igual abriendo el formulario con doble clic y desde Node).
 *
 *   OmegaFicha.generarFicha(banco, respuestas)  → texto markdown de la ficha
 *   OmegaFicha.normalizar(banco, respuestas)    → respuestas limpias (solo las que aplican)
 *   OmegaFicha.codigoFicha(banco, respuestas)   → huella SHA-256 abreviada
 *
 * La ficha solo lleva datos (el qué). Cómo se construye el programa está en /omega.
 */
(function (raiz) {
  "use strict";

  /* ------------------------------------------------------------ utilidades */

  function esObjeto(v) {
    return v !== null && typeof v === "object" && !Array.isArray(v);
  }

  function aTexto(v) {
    if (typeof v === "number" && isFinite(v)) return String(v);
    if (typeof v !== "string") return undefined;
    return typeof v.normalize === "function" ? v.normalize("NFC") : v;
  }

  // Una línea: sin espacios al principio ni al final y sin saltos de línea.
  function textoCorto(v) {
    var s = aTexto(v);
    if (s === undefined) return undefined;
    s = s.replace(/\s+/g, " ").trim();
    return s === "" ? undefined : s;
  }

  // Varias líneas: saltos "\n", sin espacios al final de cada línea,
  // como mucho una línea en blanco seguida y nada al principio ni al final.
  function textoLargo(v) {
    var s = aTexto(v);
    if (s === undefined) return undefined;
    s = s.replace(/\r\n?/g, "\n");
    s = s
      .split("\n")
      .map(function (l) {
        return l.replace(/\s+$/, "");
      })
      .join("\n");
    s = s.replace(/\n{3,}/g, "\n\n").trim();
    return s === "" ? undefined : s;
  }

  function numero(v, p) {
    var n;
    if (typeof v === "number") {
      n = v;
    } else if (typeof v === "string") {
      var s = v.replace(/\s/g, "");
      if (!/^-?\d+([.,]\d+)?$/.test(s)) return undefined;
      n = parseFloat(s.replace(",", "."));
    } else {
      return undefined;
    }
    if (!isFinite(n)) return undefined;
    if (p.entero && Math.floor(n) !== n) return undefined;
    if (p.min !== undefined && n < p.min) return undefined;
    if (p.max !== undefined && n > p.max) return undefined;
    return n === 0 ? 0 : n; // quita el -0
  }

  function siNo(v) {
    if (v === true) return "Sí";
    if (v === false) return "No";
    var s = textoCorto(v);
    if (s === undefined) return undefined;
    s = s.toLowerCase();
    if (s === "sí" || s === "si") return "Sí";
    if (s === "no") return "No";
    return undefined;
  }

  function opcion(v, opciones) {
    var s = textoCorto(v);
    return s !== undefined && opciones.indexOf(s) >= 0 ? s : undefined;
  }

  // Las opciones marcadas, sin repetir y en el orden del banco.
  function varias(v, opciones) {
    if (!Array.isArray(v)) return undefined;
    var marcadas = v.map(textoCorto);
    var res = opciones.filter(function (o) {
      return marcadas.indexOf(o) >= 0;
    });
    return res.length ? res : undefined;
  }

  function celda(v, col) {
    if (col.tipo === "numero") return numero(v, {});
    if (col.tipo === "opcion") return opcion(v, col.opciones || []);
    return textoCorto(v);
  }

  // Filas de una tabla: se quitan las filas vacías; el orden se respeta.
  function tabla(v, columnas) {
    if (!Array.isArray(v)) return undefined;
    var filas = [];
    v.forEach(function (fila) {
      if (!esObjeto(fila)) return;
      var limpia = {};
      var alguna = false;
      columnas.forEach(function (col) {
        var c = celda(fila[col.id], col);
        if (c !== undefined) {
          limpia[col.id] = c;
          alguna = true;
        }
      });
      if (alguna) filas.push(limpia);
    });
    return filas.length ? filas : undefined;
  }

  function normalizarValor(p, v) {
    switch (p.tipo) {
      case "texto_corto":
        return textoCorto(v);
      case "texto_largo":
        return textoLargo(v);
      case "numero":
        return numero(v, p);
      case "opcion":
        return opcion(v, p.opciones || []);
      case "varias":
        return varias(v, p.opciones || []);
      case "si_no":
        return siNo(v);
      case "tabla":
        return tabla(v, p.columnas || []);
      default:
        throw new Error("Tipo de pregunta desconocido: " + p.tipo + " (" + p.id + ")");
    }
  }

  /* ------------------------------------------------------------ condiciones */

  function lista(v) {
    return Array.isArray(v) ? v : [v];
  }

  // Evalúa una condición (datos, nunca código) sobre unas respuestas ya limpias.
  function cumple(cond, valores) {
    if (!cond) return true;
    valores = valores || {};
    if (cond.todas) {
      return cond.todas.every(function (c) {
        return cumple(c, valores);
      });
    }
    if (cond.alguna) {
      return cond.alguna.some(function (c) {
        return cumple(c, valores);
      });
    }
    if (cond.no) return !cumple(cond.no, valores);
    if (cond.bloque) {
      var reps = valores[cond.bloque];
      return (
        Array.isArray(reps) &&
        reps.some(function (r) {
          return cumple(cond.alguno, r);
        })
      );
    }
    var v = valores[cond.pregunta];
    if ("es" in cond) return v !== undefined && !Array.isArray(v) && lista(cond.es).indexOf(v) >= 0;
    if ("no_es" in cond) return v === undefined || Array.isArray(v) || lista(cond.no_es).indexOf(v) < 0;
    if ("incluye" in cond) return Array.isArray(v) && v.indexOf(cond.incluye) >= 0;
    if ("respondida" in cond) return (v !== undefined) === !!cond.respondida;
    if ("mayor_que" in cond) return typeof v === "number" && v > cond.mayor_que;
    throw new Error("Condición no reconocida: " + JSON.stringify(cond));
  }

  /* ------------------------------------------------------------ normalizar */

  function todasLasPreguntas(banco) {
    var res = [];
    banco.secciones.forEach(function (s) {
      (s.preguntas || []).forEach(function (p) {
        res.push(p);
      });
    });
    return res;
  }

  // Recorre las preguntas en orden. Las que no aplican se descartan, aunque
  // traigan respuesta. Las que aplican y no se han contestado usan su "defecto".
  function normalizarPreguntas(preguntas, crudas) {
    crudas = esObjeto(crudas) ? crudas : {};
    var res = {};
    preguntas.forEach(function (p) {
      if (!cumple(p.condicion, res)) return;
      if (p.tipo === "bloque") {
        var n = typeof res[p.repetir] === "number" ? res[p.repetir] : 0;
        var listaCruda = Array.isArray(crudas[p.id]) ? crudas[p.id] : [];
        var reps = [];
        for (var i = 0; i < n; i++) reps.push(normalizarPreguntas(p.preguntas, listaCruda[i]));
        if (reps.length) res[p.id] = reps;
        return;
      }
      var v = normalizarValor(p, crudas[p.id]);
      if (v === undefined && p.defecto !== undefined) v = normalizarValor(p, p.defecto);
      if (v !== undefined) res[p.id] = v;
    });
    return res;
  }

  // Acepta las respuestas solas o el archivo guardado por el formulario
  // ({ formulario: "OMEGA", version_banco, respuestas: {...} }).
  function extraerRespuestas(datos) {
    if (esObjeto(datos) && esObjeto(datos.respuestas) && datos.formulario === "OMEGA") return datos.respuestas;
    return esObjeto(datos) ? datos : {};
  }

  function normalizar(banco, respuestas) {
    return normalizarPreguntas(todasLasPreguntas(banco), extraerRespuestas(respuestas));
  }

  /* ------------------------------------------------------------ huella */

  // JSON con las claves ordenadas: el orden de las claves de entrada no influye.
  function canonico(v) {
    if (Array.isArray(v)) return "[" + v.map(canonico).join(",") + "]";
    if (esObjeto(v)) {
      return (
        "{" +
        Object.keys(v)
          .sort()
          .map(function (k) {
            return JSON.stringify(k) + ":" + canonico(v[k]);
          })
          .join(",") +
        "}"
      );
    }
    return JSON.stringify(v);
  }

  function utf8(s) {
    var out = [];
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
        var d = s.charCodeAt(i + 1);
        if (d >= 0xdc00 && d <= 0xdfff) {
          c = 0x10000 + ((c - 0xd800) << 10) + (d - 0xdc00);
          i++;
        }
      }
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return out;
  }

  var K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  function ror(x, n) {
    return (x >>> n) | (x << (32 - n));
  }

  // SHA-256 escrito en JS, sin depender de crypto del navegador.
  function sha256Hex(texto) {
    var bytes = utf8(texto);
    var largo = bytes.length;
    var bitsAlto = Math.floor(largo / 0x20000000);
    var bitsBajo = (largo * 8) >>> 0;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    bytes.push(
      (bitsAlto >>> 24) & 255, (bitsAlto >>> 16) & 255, (bitsAlto >>> 8) & 255, bitsAlto & 255,
      (bitsBajo >>> 24) & 255, (bitsBajo >>> 16) & 255, (bitsBajo >>> 8) & 255, bitsBajo & 255
    );
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var W = new Array(64);
    for (var off = 0; off < bytes.length; off += 64) {
      var t;
      for (t = 0; t < 16; t++) {
        var j = off + 4 * t;
        W[t] = (bytes[j] << 24) | (bytes[j + 1] << 16) | (bytes[j + 2] << 8) | bytes[j + 3];
      }
      for (t = 16; t < 64; t++) {
        var x = W[t - 15];
        var y = W[t - 2];
        var s0 = ror(x, 7) ^ ror(x, 18) ^ (x >>> 3);
        var s1 = ror(y, 17) ^ ror(y, 19) ^ (y >>> 10);
        W[t] = (W[t - 16] + s0 + W[t - 7] + s1) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (t = 0; t < 64; t++) {
        var S1 = ror(e, 6) ^ ror(e, 11) ^ ror(e, 25);
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[t] + W[t]) | 0;
        var S0 = ror(a, 2) ^ ror(a, 13) ^ ror(a, 22);
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0;
        d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(function (v) {
      return ("00000000" + (v >>> 0).toString(16)).slice(-8);
    }).join("");
  }

  // Código de ficha: los 16 primeros caracteres de la huella, en grupos de 4.
  function codigoFicha(banco, respuestas) {
    var norm = normalizar(banco, respuestas);
    var huella = sha256Hex(canonico({ banco: banco.version, respuestas: norm })).toUpperCase();
    return huella.slice(0, 4) + "-" + huella.slice(4, 8) + "-" + huella.slice(8, 12) + "-" + huella.slice(12, 16);
  }

  /* ------------------------------------------------------------ avisos */

  function calcularAvisos(banco, norm) {
    return (banco.avisos || [])
      .filter(function (a) {
        return cumple(a.condicion, norm);
      })
      .map(function (a) {
        return { id: a.id, seccion: a.seccion, texto: a.texto };
      });
  }

  function etiqueta(p) {
    return p.etiqueta || p.texto;
  }

  // Preguntas obligatorias que aplican y no tienen respuesta.
  function faltanObligatorias(banco, norm) {
    var res = [];
    banco.secciones.forEach(function (s, i) {
      if (s.revisar) return;
      var lugar = i + 1 + ". " + s.titulo;
      (function recorrer(preguntas, valores, donde) {
        preguntas.forEach(function (p) {
          if (!cumple(p.condicion, valores)) return;
          if (p.tipo === "bloque") {
            (valores[p.id] || []).forEach(function (rep, k) {
              recorrer(p.preguntas, rep, donde + ", " + p.titulo.replace("{n}", String(k + 1)));
            });
            return;
          }
          if (p.obligatoria && valores[p.id] === undefined) {
            res.push({ seccion: s.id, lugar: donde, etiqueta: etiqueta(p) });
          }
        });
      })(s.preguntas || [], norm, lugar);
    });
    return res;
  }

  /* ------------------------------------------------------------ ficha */

  function celdaTabla(v) {
    if (v === undefined) return "";
    return String(v).replace(/\|/g, "\\|");
  }

  function pintarValor(p, v, L) {
    var et = etiqueta(p);
    if (p.tipo === "texto_largo") {
      L.push("**" + et + ":**", "", v, "");
    } else if (p.tipo === "varias") {
      L.push("**" + et + ":**", "");
      v.forEach(function (x) {
        L.push("- " + x);
      });
      L.push("");
    } else if (p.tipo === "tabla") {
      var cols = p.columnas;
      L.push("**" + et + ":**", "");
      L.push("| " + cols.map(function (c) { return celdaTabla(c.titulo); }).join(" | ") + " |");
      L.push("|" + cols.map(function () { return " --- "; }).join("|") + "|");
      v.forEach(function (fila) {
        L.push("| " + cols.map(function (c) { return celdaTabla(fila[c.id]); }).join(" | ") + " |");
      });
      L.push("");
    } else {
      L.push("**" + et + ":** " + String(v), "");
    }
  }

  function pintarPreguntas(preguntas, valores, L) {
    preguntas.forEach(function (p) {
      if (!cumple(p.condicion, valores)) return;
      if (p.tipo === "bloque") {
        (valores[p.id] || []).forEach(function (rep, k) {
          L.push("### " + p.titulo.replace("{n}", String(k + 1)), "");
          pintarPreguntas(p.preguntas, rep, L);
        });
        return;
      }
      var v = valores[p.id];
      if (v === undefined) {
        if (p.obligatoria) L.push("**" + etiqueta(p) + ":** (sin respuesta)", "");
        return;
      }
      pintarValor(p, v, L);
    });
  }

  function generarFicha(banco, respuestas) {
    var norm = normalizar(banco, respuestas);
    var L = [];
    L.push("# Ficha OMEGA: " + (norm["proceso.nombre"] || "(sin nombre)"), "");
    L.push("- Versión del banco de preguntas: " + banco.version);
    L.push("- Código de ficha: " + codigoFicha(banco, respuestas), "");

    L.push("## Avisos", "");
    var avisos = calcularAvisos(banco, norm);
    var faltan = faltanObligatorias(banco, norm);
    if (!avisos.length && !faltan.length) {
      L.push("Ninguno.", "");
    } else {
      avisos.forEach(function (a) {
        L.push("- " + a.texto);
      });
      faltan.forEach(function (f) {
        L.push("- Falta una respuesta obligatoria: «" + f.etiqueta + "» (" + f.lugar + ").");
      });
      L.push("");
    }

    banco.secciones.forEach(function (s, i) {
      if (s.revisar) return;
      L.push("## " + (i + 1) + ". " + s.titulo, "");
      var antes = L.length;
      pintarPreguntas(s.preguntas || [], norm, L);
      if (L.length === antes) L.push("Sin datos.", "");
    });

    while (L.length && L[L.length - 1] === "") L.pop();
    return L.join("\n") + "\n";
  }

  /* ------------------------------------------------------------ guardar */

  // Respuestas en el orden del banco (para guardar un respuestas.json legible).
  // Se guardan tal cual, también las de preguntas que ahora no aplican, para
  // no perder nada si se cambia una respuesta y se vuelve atrás.
  function ordenarRespuestas(banco, respuestas) {
    var crudas = extraerRespuestas(respuestas);
    function ordenar(preguntas, origen) {
      var res = {};
      origen = esObjeto(origen) ? origen : {};
      preguntas.forEach(function (p) {
        if (!(p.id in origen)) return;
        if (p.tipo === "bloque" && Array.isArray(origen[p.id])) {
          res[p.id] = origen[p.id].map(function (rep) {
            return ordenar(p.preguntas, rep);
          });
        } else {
          res[p.id] = origen[p.id];
        }
      });
      Object.keys(origen)
        .sort()
        .forEach(function (k) {
          if (!(k in res)) res[k] = origen[k];
        });
      return res;
    }
    return ordenar(todasLasPreguntas(banco), crudas);
  }

  function archivoRespuestas(banco, respuestas) {
    return (
      JSON.stringify(
        { formulario: "OMEGA", version_banco: banco.version, respuestas: ordenarRespuestas(banco, respuestas) },
        null,
        2
      ) + "\n"
    );
  }

  var OmegaFicha = {
    generarFicha: generarFicha,
    normalizar: normalizar,
    codigoFicha: codigoFicha,
    calcularAvisos: calcularAvisos,
    faltanObligatorias: faltanObligatorias,
    cumple: cumple,
    canonico: canonico,
    sha256Hex: sha256Hex,
    extraerRespuestas: extraerRespuestas,
    ordenarRespuestas: ordenarRespuestas,
    archivoRespuestas: archivoRespuestas,
    todasLasPreguntas: todasLasPreguntas
  };

  if (typeof module !== "undefined" && module.exports) module.exports = OmegaFicha;
  else raiz.OmegaFicha = OmegaFicha;
})(this);
