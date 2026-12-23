/*
 * OMEGA · Banco de preguntas (solo datos)
 * =======================================
 *
 * Este archivo solo contiene datos: no hay código. Para añadir una pregunta,
 * copia otra parecida, cámbiale el "id" (que no se repita) y colócala donde
 * quieras que aparezca. Si cambias el banco, sube la "version".
 *
 * Cada pregunta lleva:
 *   id          identificador único (dentro de un bloque, único en el bloque)
 *   texto       la pregunta tal como se ve en pantalla
 *   etiqueta    (opcional) el nombre corto con el que sale en la ficha
 *   ayuda       (opcional) una explicación debajo de la pregunta
 *   obligatoria true o false
 *   tipo        "texto_corto" | "texto_largo" | "numero" | "opcion" | "varias"
 *               | "si_no" | "tabla" | "bloque"
 *   opciones    (para "opcion" y "varias") la lista de respuestas posibles
 *   columnas    (para "tabla") [{ id, titulo, tipo: "texto"|"numero"|"opcion", opciones }]
 *   entero, min, max   (para "numero")
 *   defecto     (opcional) la respuesta que se usa si no se contesta
 *   condicion   (opcional) cuándo aparece la pregunta. Si no la tiene, aparece siempre.
 *
 * Condiciones (son datos, nunca código):
 *   { pregunta: "id", es: "valor" }            la respuesta es ese valor
 *   { pregunta: "id", es: ["A", "B"] }         la respuesta es uno de esos valores
 *   { pregunta: "id", no_es: "valor" }         no es ese valor (o no se ha contestado)
 *   { pregunta: "id", incluye: "valor" }       (para "varias") se ha marcado ese valor
 *   { pregunta: "id", respondida: true }       se ha contestado (false: no se ha contestado)
 *   { pregunta: "id", mayor_que: 3 }           (para "numero")
 *   { todas: [cond, cond, …] }                 se cumplen todas
 *   { alguna: [cond, cond, …] }                se cumple al menos una
 *   { no: cond }                               no se cumple
 *   { bloque: "id", alguno: cond }             alguna repetición del bloque cumple cond
 *
 *   Una condición solo puede mirar preguntas que van ANTES que ella.
 *   Dentro de un bloque, las condiciones miran las respuestas de ese mismo bloque.
 *
 * Bloques que se repiten:
 *   { id, tipo: "bloque", repetir: "id de una pregunta numero", titulo: "Archivo {n}", preguntas: [...] }
 *   El bloque se repite tantas veces como diga la pregunta "repetir".
 *
 * Avisos automáticos (al final del archivo): salen en pantalla y en la ficha
 * cuando se cumple su condición.
 */
var OMEGA_BANCO = {
  version: "0.2.0",

  secciones: [
    /* ------------------------------------------------------------ 1 */
    {
      id: "proceso",
      titulo: "El proceso",
      intro: "Qué proceso es, para qué sirve y cuánto cuesta hacerlo a mano.",
      preguntas: [
        {
          id: "proceso.nombre",
          texto: "¿Cómo se llama el proceso?",
          etiqueta: "Nombre del proceso",
          ayuda: "Un nombre corto que todo el mundo entienda. Por ejemplo: «Informe mensual de resultados».",
          tipo: "texto_corto",
          obligatoria: true
        },
        {
          id: "proceso.para_que",
          texto: "¿Para qué sirve? ¿Qué problema resuelve?",
          etiqueta: "Para qué sirve",
          tipo: "texto_largo",
          obligatoria: true
        },
        {
          id: "proceso.quien",
          texto: "¿Quién lo hace hoy?",
          etiqueta: "Quién lo hace hoy",
          ayuda: "Un puesto o un departamento. No hace falta el nombre de la persona.",
          tipo: "texto_corto",
          obligatoria: true
        },
        {
          id: "proceso.frecuencia",
          texto: "¿Cada cuánto se hace?",
          etiqueta: "Frecuencia",
          tipo: "opcion",
          opciones: ["Cada día", "Cada semana", "Cada mes", "Cada trimestre", "Cada año", "Cuando hace falta"],
          obligatoria: true
        },
        {
          id: "proceso.tiempo",
          texto: "¿Cuánto se tarda a mano cada vez?",
          etiqueta: "Tiempo a mano",
          ayuda: "Aproximado. Por ejemplo: «3 horas».",
          tipo: "texto_corto",
          obligatoria: true
        }
      ]
    },

    /* ------------------------------------------------------------ 2 */
    {
      id: "entrada",
      titulo: "Qué entra",
      intro: "Los archivos con los datos de partida. Primero el tipo de cada uno; después, cómo son por dentro.",
      preguntas: [
        {
          id: "entrada.num_archivos",
          texto: "¿Cuántos archivos entran?",
          etiqueta: "Número de archivos de entrada",
          ayuda: "Cuenta solo los que hacen falta para sacar la salida.",
          tipo: "numero",
          entero: true,
          min: 1,
          max: 10,
          defecto: 1,
          obligatoria: true
        },
        {
          id: "entrada.archivos",
          tipo: "bloque",
          repetir: "entrada.num_archivos",
          titulo: "Archivo de entrada {n}",
          preguntas: [
            {
              id: "tipo",
              texto: "¿De qué tipo es?",
              etiqueta: "Tipo",
              ayuda: "Si es un texto con los datos separados por ; , | o tabulador, elige CSV aunque acabe en .txt. Elige «Texto (TXT) de posiciones fijas» cuando cada dato ocupa siempre las mismas columnas de la línea.",
              tipo: "opcion",
              opciones: ["Excel", "CSV", "Texto (TXT) de posiciones fijas", "PDF", "Word", "Otro"],
              obligatoria: true
            },
            {
              id: "tipo_otro",
              texto: "¿Qué tipo de archivo es?",
              etiqueta: "Tipo (otro)",
              tipo: "texto_corto",
              obligatoria: true,
              condicion: { pregunta: "tipo", es: "Otro" }
            },
            {
              id: "cantidad",
              texto: "¿Es un solo archivo o una carpeta con varios archivos parecidos?",
              etiqueta: "Uno o varios",
              ayuda: "Por ejemplo, una carpeta con todas las facturas del mes, una por archivo.",
              tipo: "opcion",
              opciones: ["Un solo archivo", "Una carpeta con varios archivos del mismo tipo"],
              defecto: "Un solo archivo",
              obligatoria: true
            },
            {
              id: "contenido",
              texto: "¿Qué datos trae, en pocas palabras?",
              etiqueta: "Qué datos trae",
              ayuda: "Por ejemplo: «las ventas del mes, una fila por línea de albarán».",
              tipo: "texto_largo",
              obligatoria: true
            },

            /* Excel */
            {
              id: "excel.hojas",
              texto: "¿Qué hojas tiene?",
              etiqueta: "Hojas",
              ayuda: "Pon todas, también las que no se usan: así el programa sabe cuáles ignorar.",
              tipo: "tabla",
              columnas: [
                { id: "hoja", titulo: "Hoja", tipo: "texto" },
                { id: "se_usa", titulo: "¿Se usa?", tipo: "opcion", opciones: ["Sí", "No"] },
                { id: "cabecera", titulo: "Fila de la cabecera", tipo: "numero" },
                { id: "contenido", titulo: "Qué contiene", tipo: "texto" }
              ],
              obligatoria: true,
              condicion: { pregunta: "tipo", es: "Excel" }
            },
            {
              id: "excel.columnas",
              texto: "¿Qué columnas usa el proceso?",
              etiqueta: "Columnas que se usan",
              ayuda: "Solo las que hacen falta para la salida. Las demás se ignoran y no hace falta describirlas.",
              tipo: "tabla",
              columnas: [
                { id: "hoja", titulo: "Hoja", tipo: "texto" },
                { id: "columna", titulo: "Columna", tipo: "texto" },
                { id: "contenido", titulo: "Qué contiene", tipo: "texto" },
                {
                  id: "tipo_dato",
                  titulo: "Tipo de dato",
                  tipo: "opcion",
                  opciones: ["Texto", "Número", "Importe en euros", "Porcentaje", "Fecha", "Sí/No"]
                },
                { id: "obligatoria", titulo: "¿Siempre tiene que venir?", tipo: "opcion", opciones: ["Sí", "No"] },
                { id: "ejemplo", titulo: "Ejemplo", tipo: "texto" }
              ],
              obligatoria: true,
              condicion: { pregunta: "tipo", es: "Excel" }
            },
            {
              id: "excel.otras_columnas",
              texto: "¿Trae más columnas que el proceso no usa?",
              etiqueta: "Trae otras columnas que no se usan",
              tipo: "si_no",
              obligatoria: true,
              condicion: { pregunta: "tipo", es: "Excel" }
            },
            {
              id: "excel.cuantas_otras",
              texto: "¿Cuántas, más o menos?",
              etiqueta: "Columnas que no se usan (aprox.)",
              tipo: "texto_corto",
              obligatoria: false,
              condicion: {
                todas: [
                  { pregunta: "tipo", es: "Excel" },
                  { pregunta: "excel.otras_columnas", es: "Sí" }
                ]
              }
            },
            {
              id: "excel.localizar",
              texto: "¿Cómo se encuentran las columnas?",
              etiqueta: "Cómo se encuentran las columnas",
              tipo: "opcion",
              opciones: [
                "Por el nombre de la cabecera (pueden cambiar de sitio)",
                "Por su posición (siempre en la misma letra)"
              ],
              obligatoria: true,
              condicion: { pregunta: "tipo", es: "Excel" }
            },

            /* CSV */
            {
              id: "csv.separador",
              texto: "¿Qué separa las columnas?",
              etiqueta: "Separador",
              tipo: "opcion",
              opciones: ["Punto y coma (;)", "Coma (,)", "Tabulador", "Otro"],
              obligatoria: true,
              condicion: { pregunta: "tipo", es: "CSV" }
            },
            {
              id: "csv.decimales",
              texto: "¿Los decimales van con coma o con punto?",
              etiqueta: "Decimales",
              tipo: "opcion",
              opciones: ["Coma (1.234,56)", "Punto (1,234.56)"],
              obligatoria: true,
              condicion: { pregunta: "tipo", es: "CSV" }
            },
            {
              id: "csv.codificacion",
              texto: "¿Qué codificación tiene?",
              etiqueta: "Codificación",
              ayuda: "Si no lo sabes, elige «No lo sé»: se mira en el ejemplo.",
              tipo: "opcion",
              opciones: ["UTF-8", "Windows (ANSI / Latin-1)", "No lo sé"],
              obligatoria: true,
              condicion: { pregunta: "tipo", es: "CSV" }
            },
            {
              id: "csv.cabecera",
              texto: "¿La primera fila trae los nombres de las columnas?",
              etiqueta: "Primera fila con nombres de columna",
              tipo: "si_no",
              obligatoria: true,
              condicion: { pregunta: "tipo", es: "CSV" }
            },
            {
              id: "csv.columnas",
              texto: "¿Qué columnas usa el proceso?",
              etiqueta: "Columnas que se usan",
              ayuda: "Solo las que hacen falta para la salida.",
              tipo: "tabla",
              columnas: [
                { id: "columna", titulo: "Columna", tipo: "texto" },
                { id: "contenido", titulo: "Qué contiene", tipo: "texto" },
                {
                  id: "tipo_dato",
                  titulo: "Tipo de dato",
                  tipo: "opcion",
                  opciones: ["Texto", "Número", "Importe en euros", "Porcentaje", "Fecha", "Sí/No"]
                },
                { id: "obligatoria", titulo: "¿Siempre tiene que venir?", tipo: "opcion", opciones: ["Sí", "No"] },
                { id: "ejemplo", titulo: "Ejemplo", tipo: "texto" }
              ],
              obligatoria: true,
              condicion: { pregunta: "tipo", es: "CSV" }
            },

            /* Texto de posiciones fijas */
            {
              id: "txt.lineas",
              texto: "¿Qué tipos de línea tiene y cómo se reconoce cada uno?",
              etiqueta: "Tipos de línea",
              ayuda: "Por ejemplo: «empieza por 0: cabecera», «empieza por 1: un movimiento», «empieza por 9: totales».",
              tipo: "tabla",
              columnas: [
                { id: "reconoce", titulo: "Cómo se reconoce", tipo: "texto" },
                { id: "que", titulo: "Qué es", tipo: "texto" },
                { id: "se_usa", titulo: "¿Se usa?", tipo: "opcion", opciones: ["Sí", "No"] }
              ],
              obligatoria: true,
              condicion: { pregunta: "tipo", es: "Texto (TXT) de posiciones fijas" }
            },
            {
              id: "txt.campos",
              texto: "¿Qué datos hay en cada tipo de línea y en qué posiciones?",
              etiqueta: "Datos y posiciones",
              ayuda: "Las posiciones se cuentan desde 1, el primer carácter de la línea. Pon solo los datos que se usan.",
              tipo: "tabla",
              columnas: [
                { id: "linea", titulo: "Tipo de línea", tipo: "texto" },
                { id: "dato", titulo: "Dato", tipo: "texto" },
                { id: "desde", titulo: "Desde", tipo: "numero" },
                { id: "hasta", titulo: "Hasta", tipo: "numero" },
                {
                  id: "tipo_dato",
                  titulo: "Tipo de dato",
                  tipo: "opcion",
                  opciones: ["Texto", "Código", "Número", "Importe en euros", "Fecha"]
                },
                { id: "formato", titulo: "Formato", tipo: "texto" },
                { id: "ejemplo", titulo: "Ejemplo", tipo: "texto" }
              ],
              obligatoria: true,
              condicion: { pregunta: "tipo", es: "Texto (TXT) de posiciones fijas" }
            },
            {
              id: "txt.codificacion",
              texto: "¿Qué codificación tiene?",
              etiqueta: "Codificación",
              ayuda: "Si no lo sabes, elige «No lo sé»: se mira en el ejemplo.",
              tipo: "opcion",
              opciones: ["UTF-8", "Windows (ANSI / Latin-1)", "No lo sé"],
              obligatoria: true,
              condicion: { pregunta: "tipo", es: "Texto (TXT) de posiciones fijas" }
            },

            /* PDF */
            {
              id: "pdf.origen",
              texto: "¿El PDF es digital o escaneado?",
              etiqueta: "PDF digital o escaneado",
              ayuda: "Digital: el texto se puede seleccionar con el ratón. Escaneado: es una foto del papel.",
              tipo: "opcion",
              opciones: ["Digital", "Escaneado"],
              obligatoria: true,
              condicion: { pregunta: "tipo", es: "PDF" }
            },
            {
              id: "pdf.disenos",
              texto: "¿Todos los PDF tienen el mismo diseño?",
              etiqueta: "Mismo diseño",
              tipo: "opcion",
              opciones: ["Sí, todos iguales", "No, cambia según quién lo hace (por ejemplo, cada proveedor el suyo)"],
              obligatoria: true,
              condicion: { pregunta: "tipo", es: "PDF" }
            },
            {
              id: "pdf.disenos_cuales",
              texto: "¿Qué diseños hay y en qué se diferencian?",
              etiqueta: "Diseños que hay",
              ayuda: "Por ejemplo: «unos ponen Nº factura y otros Factura número; unos ponen la fecha como 05/11/2026 y otros como 5 de noviembre de 2026».",
              tipo: "texto_largo",
              obligatoria: true,
              condicion: { pregunta: "pdf.disenos", es: "No, cambia según quién lo hace (por ejemplo, cada proveedor el suyo)" }
            },
            {
              id: "pdf.datos",
              texto: "¿Qué datos hay que sacar del PDF?",
              etiqueta: "Datos que hay que sacar",
              tipo: "tabla",
              columnas: [
                { id: "dato", titulo: "Dato", tipo: "texto" },
                { id: "donde", titulo: "Dónde aparece", tipo: "texto" },
                { id: "ejemplo", titulo: "Ejemplo", tipo: "texto" }
              ],
              obligatoria: true,
              condicion: { pregunta: "tipo", es: "PDF" }
            },

            /* Word y otros */
            {
              id: "word.datos",
              texto: "¿Qué datos hay que sacar del Word y dónde están?",
              etiqueta: "Datos que hay que sacar",
              tipo: "texto_largo",
              obligatoria: true,
              condicion: { pregunta: "tipo", es: "Word" }
            },
            {
              id: "otro.datos",
              texto: "¿Qué datos hay que sacar y cómo están organizados?",
              etiqueta: "Datos que hay que sacar",
              tipo: "texto_largo",
              obligatoria: true,
              condicion: { pregunta: "tipo", es: "Otro" }
            },

            /* Para todos */
            {
              id: "fechas.formato",
              texto: "¿Cómo vienen las fechas?",
              etiqueta: "Formato de las fechas",
              tipo: "opcion",
              opciones: [
                "Fecha de Excel (celda con formato de fecha)",
                "Texto dd/mm/aaaa",
                "Texto aaaa-mm-dd",
                "Mezcladas: fecha de Excel y texto dd/mm/aaaa",
                "Otro formato",
                "No trae fechas"
              ],
              obligatoria: true
            },
            {
              id: "fechas.otro",
              texto: "Escribe el formato de las fechas con un ejemplo.",
              etiqueta: "Formato de las fechas (otro)",
              tipo: "texto_corto",
              obligatoria: true,
              condicion: { pregunta: "fechas.formato", es: "Otro formato" }
            },
            {
              id: "nombre",
              texto: "¿Cómo se llama el archivo? (un ejemplo real)",
              etiqueta: "Nombre del archivo",
              ayuda: "Por ejemplo: «ventas_noviembre_2026.xlsx».",
              tipo: "texto_corto",
              obligatoria: true
            },
            {
              id: "nombre_importa",
              texto: "¿Importa cómo se llame el archivo?",
              etiqueta: "Importa el nombre",
              tipo: "opcion",
              opciones: [
                "No, puede llamarse de cualquier forma",
                "Sí, siempre se llama igual",
                "Sí, sigue un patrón"
              ],
              obligatoria: true
            },
            {
              id: "nombre_patron",
              texto: "¿Qué patrón sigue el nombre?",
              etiqueta: "Patrón del nombre",
              ayuda: "Por ejemplo: «ventas_AAAA-MM.xlsx», donde AAAA es el año y MM el mes.",
              tipo: "texto_corto",
              obligatoria: true,
              condicion: { pregunta: "nombre_importa", es: "Sí, sigue un patrón" }
            },
            {
              id: "formato_cambia",
              texto: "¿Puede cambiar de formato de una vez a otra (columnas que cambian de sitio, hojas nuevas…)?",
              etiqueta: "Puede cambiar de formato",
              tipo: "si_no",
              obligatoria: true
            },
            {
              id: "formato_cambia_como",
              texto: "¿Qué puede cambiar?",
              etiqueta: "Qué puede cambiar",
              tipo: "texto_largo",
              obligatoria: true,
              condicion: { pregunta: "formato_cambia", es: "Sí" }
            }
          ]
        }
      ]
    },

    /* ------------------------------------------------------------ 3 */
    {
      id: "salida",
      titulo: "Qué sale",
      intro: "El archivo que tiene que generar el programa. Primero el tipo; después, cómo es.",
      preguntas: [
        {
          id: "salida.tipo",
          texto: "¿Qué tipo de archivo sale?",
          etiqueta: "Tipo",
          tipo: "opcion",
          opciones: ["Excel", "PDF", "Word", "CSV", "Otro"],
          obligatoria: true
        },
        {
          id: "salida.tipo_otro",
          texto: "¿Qué tipo de archivo es?",
          etiqueta: "Tipo (otro)",
          tipo: "texto_corto",
          obligatoria: true,
          condicion: { pregunta: "salida.tipo", es: "Otro" }
        },
        {
          id: "salida.contenido",
          texto: "¿Qué muestra, en pocas palabras?",
          etiqueta: "Qué muestra",
          tipo: "texto_largo",
          obligatoria: true
        },
        {
          id: "salida.plantilla",
          texto: "¿Hay que rellenar una plantilla que ya existe?",
          etiqueta: "Rellena una plantilla",
          ayuda: "Por ejemplo, un modelo oficial (como los de la CNMV) o un Excel de la empresa con las casillas ya preparadas.",
          tipo: "si_no",
          obligatoria: true
        },
        {
          id: "salida.plantilla_archivo",
          texto: "¿Cómo se llama el archivo de la plantilla?",
          etiqueta: "Archivo de la plantilla",
          ayuda: "Guárdalo en la carpeta del caso, dentro de «plantilla/». /omega lo copiará junto al programa.",
          tipo: "texto_corto",
          obligatoria: true,
          condicion: { pregunta: "salida.plantilla", es: "Sí" }
        },
        {
          id: "salida.plantilla_casillas",
          texto: "¿Qué va en cada casilla de la plantilla?",
          etiqueta: "Casillas de la plantilla",
          tipo: "tabla",
          columnas: [
            { id: "casilla", titulo: "Hoja y casilla (o campo)", tipo: "texto" },
            { id: "dato", titulo: "Qué va", tipo: "texto" },
            { id: "origen", titulo: "De dónde sale", tipo: "texto" }
          ],
          obligatoria: true,
          condicion: { pregunta: "salida.plantilla", es: "Sí" }
        },

        /* Excel */
        {
          id: "salida.excel.hojas",
          texto: "¿Qué hojas tiene, en orden?",
          etiqueta: "Hojas",
          tipo: "tabla",
          columnas: [
            { id: "hoja", titulo: "Hoja", tipo: "texto" },
            { id: "contenido", titulo: "Qué contiene", tipo: "texto" }
          ],
          obligatoria: true,
          condicion: { todas: [{ pregunta: "salida.tipo", es: "Excel" }, { pregunta: "salida.plantilla", no_es: "Sí" }] }
        },
        {
          id: "salida.excel.columnas",
          texto: "¿Qué columnas lleva cada hoja, en orden?",
          etiqueta: "Columnas",
          tipo: "tabla",
          columnas: [
            { id: "hoja", titulo: "Hoja", tipo: "texto" },
            { id: "columna", titulo: "Columna", tipo: "texto" },
            { id: "contenido", titulo: "Qué contiene", tipo: "texto" },
            { id: "formato", titulo: "Formato", tipo: "texto" }
          ],
          obligatoria: true,
          condicion: { todas: [{ pregunta: "salida.tipo", es: "Excel" }, { pregunta: "salida.plantilla", no_es: "Sí" }] }
        },
        {
          id: "salida.excel.orden",
          texto: "¿En qué orden van las filas?",
          etiqueta: "Orden de las filas",
          tipo: "texto_largo",
          obligatoria: true,
          condicion: { todas: [{ pregunta: "salida.tipo", es: "Excel" }, { pregunta: "salida.plantilla", no_es: "Sí" }] }
        },
        {
          id: "salida.excel.totales",
          texto: "¿Lleva totales? ¿Dónde?",
          etiqueta: "Totales",
          tipo: "texto_largo",
          obligatoria: true,
          condicion: { todas: [{ pregunta: "salida.tipo", es: "Excel" }, { pregunta: "salida.plantilla", no_es: "Sí" }] }
        },
        {
          id: "salida.excel.formato",
          texto: "¿Algún formato especial? (negritas, colores, anchos de columna…)",
          etiqueta: "Formato",
          ayuda: "En esta versión el comparador solo comprueba los valores, no los estilos.",
          tipo: "texto_largo",
          obligatoria: false,
          condicion: { pregunta: "salida.tipo", es: "Excel" }
        },

        /* PDF */
        {
          id: "salida.pdf.diseno",
          texto: "¿Cómo es el diseño? (tamaño de página, orientación, colores, tipo de letra…)",
          etiqueta: "Diseño",
          tipo: "texto_largo",
          obligatoria: true,
          condicion: { pregunta: "salida.tipo", es: "PDF" }
        },
        {
          id: "salida.pdf.logo",
          texto: "¿Lleva logo?",
          etiqueta: "Logo",
          tipo: "si_no",
          obligatoria: true,
          condicion: { pregunta: "salida.tipo", es: "PDF" }
        },
        {
          id: "salida.pdf.logo_archivo",
          texto: "¿Cómo se llama el archivo del logo?",
          etiqueta: "Archivo del logo",
          ayuda: "Guárdalo en la carpeta del caso, dentro de «plantilla/».",
          tipo: "texto_corto",
          obligatoria: true,
          condicion: { todas: [{ pregunta: "salida.tipo", es: "PDF" }, { pregunta: "salida.pdf.logo", es: "Sí" }] }
        },
        {
          id: "salida.pdf.secciones",
          texto: "¿Qué apartados lleva, en orden?",
          etiqueta: "Apartados, en orden",
          tipo: "tabla",
          columnas: [
            { id: "apartado", titulo: "Apartado", tipo: "texto" },
            { id: "contenido", titulo: "Qué contiene", tipo: "texto" }
          ],
          obligatoria: true,
          condicion: { pregunta: "salida.tipo", es: "PDF" }
        },

        /* Word y CSV */
        {
          id: "salida.word.contenido",
          texto: "¿Cómo es el documento? (apartados, tablas, formato)",
          etiqueta: "Cómo es el documento",
          tipo: "texto_largo",
          obligatoria: true,
          condicion: { pregunta: "salida.tipo", es: "Word" }
        },
        {
          id: "salida.csv.formato",
          texto: "¿Qué separador, decimales y codificación lleva?",
          etiqueta: "Formato del CSV",
          tipo: "texto_largo",
          obligatoria: true,
          condicion: { pregunta: "salida.tipo", es: "CSV" }
        },

        /* Para todos */
        {
          id: "salida.frases",
          texto: "¿Lleva frases que cambian según los datos?",
          etiqueta: "Frases que cambian según los datos",
          ayuda: "Escribe cada frase con los huecos entre corchetes: «El beneficio fue de [beneficio] €». Di qué pasa en los casos especiales.",
          tipo: "tabla",
          columnas: [
            { id: "donde", titulo: "Dónde va", tipo: "texto" },
            { id: "frase", titulo: "Frase, con [huecos]", tipo: "texto" },
            { id: "especiales", titulo: "Casos especiales", tipo: "texto" }
          ],
          obligatoria: false
        },
        {
          id: "salida.numeros",
          texto: "¿Cómo se escriben los números?",
          etiqueta: "Formato de los números",
          tipo: "opcion",
          opciones: ["1.234,56 (español)", "1,234.56 (inglés)", "No lleva números"],
          obligatoria: true
        },
        {
          id: "salida.estilo",
          texto: "¿Qué estilo tiene que tener?",
          etiqueta: "Estilo",
          ayuda: "Por ejemplo: «sobrio, como lo haría una persona de administración; sin emojis ni frases de relleno».",
          tipo: "texto_largo",
          obligatoria: false
        },
        {
          id: "salida.nombre",
          texto: "¿Cómo se llama el archivo de salida?",
          etiqueta: "Nombre del archivo de salida",
          ayuda: "Puedes usar el nombre de la entrada: «<nombre de la entrada>_resultados.pdf».",
          tipo: "texto_corto",
          obligatoria: true
        }
      ]
    },

    /* ------------------------------------------------------------ 4 */
    {
      id: "reglas",
      titulo: "Reglas de en medio",
      intro: "Lo que hay que hacer con los datos para llegar a la salida, paso a paso.",
      preguntas: [
        {
          id: "reglas.pasos",
          texto: "¿Qué pasos hay que hacer, en orden?",
          etiqueta: "Pasos, en orden",
          ayuda: "Un paso por fila: cálculos, filtros, agrupaciones y orden. Por ejemplo: «Calcular el importe: kilos × precio».",
          tipo: "tabla",
          columnas: [
            { id: "tipo", titulo: "Tipo", tipo: "opcion", opciones: ["Calcular", "Filtrar", "Agrupar", "Ordenar", "Otro"] },
            { id: "que", titulo: "Qué se hace", tipo: "texto" },
            { id: "ejemplo", titulo: "Ejemplo", tipo: "texto" }
          ],
          obligatoria: true
        },
        {
          id: "reglas.decimales",
          texto: "¿Con cuántos decimales se trabaja el dinero?",
          etiqueta: "Decimales del dinero",
          tipo: "numero",
          entero: true,
          min: 0,
          max: 10,
          defecto: 2,
          obligatoria: true
        },
        {
          id: "reglas.otros_decimales",
          texto: "¿Hay otros números que lleven otros decimales?",
          etiqueta: "Otros decimales",
          ayuda: "Por ejemplo: «participaciones: 6», «valor liquidativo: 6», «porcentajes: 2».",
          tipo: "tabla",
          columnas: [
            { id: "dato", titulo: "Dato", tipo: "texto" },
            { id: "decimales", titulo: "Decimales", tipo: "numero" }
          ],
          obligatoria: false
        },
        {
          id: "reglas.redondeo",
          texto: "¿Cómo se redondea?",
          etiqueta: "Cómo se redondea",
          tipo: "opcion",
          opciones: [
            "Lo normal: de 5 para arriba sube (0,125 → 0,13)",
            "Bancario: el 5 va al par (0,125 → 0,12)",
            "Siempre hacia abajo (se corta)",
            "Siempre hacia arriba"
          ],
          defecto: "Lo normal: de 5 para arriba sube (0,125 → 0,13)",
          obligatoria: true
        },
        {
          id: "reglas.cuando_redondear",
          texto: "¿Cuándo se redondea?",
          etiqueta: "Cuándo se redondea",
          tipo: "opcion",
          opciones: ["En cada fila, antes de sumar", "Solo al final, en lo que se muestra", "Otro"],
          obligatoria: true
        },
        {
          id: "reglas.cuando_otro",
          texto: "Explica cuándo se redondea.",
          etiqueta: "Cuándo se redondea (otro)",
          tipo: "texto_largo",
          obligatoria: true,
          condicion: { pregunta: "reglas.cuando_redondear", es: "Otro" }
        },
        {
          id: "reglas.desempate",
          texto: "Si al ordenar dos filas empatan, ¿cuál va primero?",
          etiqueta: "Desempate al ordenar",
          ayuda: "Hace falta para que el orden sea siempre el mismo. Por ejemplo: «por orden alfabético».",
          tipo: "texto_corto",
          obligatoria: true
        },
        {
          id: "reglas.otras",
          texto: "¿Algo más que haya que saber de las reglas?",
          etiqueta: "Otras reglas",
          tipo: "texto_largo",
          obligatoria: false
        }
      ]
    },

    /* ------------------------------------------------------------ 5 */
    {
      id: "raros",
      titulo: "Casos raros",
      intro: "Qué hacer cuando los datos no son los de siempre.",
      preguntas: [
        {
          id: "raros.vacias",
          texto: "Si falta un dato necesario (una celda vacía), ¿qué se hace?",
          etiqueta: "Celdas vacías",
          tipo: "opcion",
          opciones: ["Parar y avisar", "Saltar la fila y avisar", "Contar como 0", "Otro"],
          obligatoria: true
        },
        {
          id: "raros.vacias_otro",
          texto: "Explica qué se hace con las celdas vacías.",
          etiqueta: "Celdas vacías (otro)",
          tipo: "texto_largo",
          obligatoria: true,
          condicion: { pregunta: "raros.vacias", es: "Otro" }
        },
        {
          id: "raros.filas_vacias",
          texto: "¿Y si una fila está vacía del todo?",
          etiqueta: "Filas vacías del todo",
          tipo: "opcion",
          opciones: ["Se ignora sin avisar", "Se ignora y se avisa", "Parar y avisar"],
          defecto: "Se ignora sin avisar",
          obligatoria: true
        },
        {
          id: "raros.duplicados",
          texto: "Si dos filas son iguales, ¿qué se hace?",
          etiqueta: "Filas repetidas",
          tipo: "opcion",
          opciones: ["Contar las dos", "Contar las dos y avisar", "Contar solo una y avisar", "Parar y avisar"],
          obligatoria: true
        },
        {
          id: "raros.duplicados_criterio",
          texto: "¿Cuándo se consideran iguales dos filas?",
          etiqueta: "Cuándo son iguales",
          tipo: "opcion",
          opciones: ["Cuando coincide la fila entera, todas las columnas", "Cuando coinciden las columnas que se usan", "Otro"],
          obligatoria: true,
          condicion: { pregunta: "raros.duplicados", no_es: "Contar las dos" }
        },
        {
          id: "raros.negativos",
          texto: "¿Qué se hace con los valores negativos?",
          etiqueta: "Valores negativos",
          tipo: "opcion",
          opciones: [
            "Cuentan: son devoluciones o abonos y restan",
            "Saltar la fila y avisar",
            "Parar y avisar",
            "No puede haber negativos"
          ],
          obligatoria: true
        },
        {
          id: "raros.imposibles",
          texto: "¿Qué valores son imposibles y qué se hace con ellos?",
          etiqueta: "Valores imposibles",
          ayuda: "Por ejemplo: «un IVA que no sea 0, 4, 10 o 21: saltar la fila y avisar».",
          tipo: "texto_largo",
          obligatoria: true
        },
        {
          id: "raros.fechas_mal",
          texto: "Si una fecha está mal escrita, ¿qué se hace?",
          etiqueta: "Fechas mal escritas",
          tipo: "opcion",
          opciones: ["Parar y avisar", "Saltar la fila y avisar", "Otro", "No aplica: no hay fechas"],
          obligatoria: true
        },
        {
          id: "raros.fechas_fuera",
          texto: "Si una fecha es de otro periodo (otro mes, otro año…), ¿qué se hace?",
          etiqueta: "Fechas de otro periodo",
          tipo: "opcion",
          opciones: ["Cuenta igual", "Saltar la fila y avisar", "Parar y avisar", "No aplica"],
          obligatoria: true
        },
        {
          id: "raros.donde_avisar",
          texto: "¿Dónde se avisa de las filas saltadas o raras?",
          etiqueta: "Dónde se avisa",
          tipo: "opcion",
          opciones: [
            "Dentro de la salida, al final",
            "En pantalla, al terminar",
            "En un archivo aparte",
            "Dentro de la salida y en pantalla"
          ],
          obligatoria: true
        },
        {
          id: "raros.otros",
          texto: "¿Hay otros casos raros?",
          etiqueta: "Otros casos raros",
          tipo: "texto_largo",
          obligatoria: false
        }
      ]
    },

    /* ------------------------------------------------------------ 6 */
    {
      id: "mal",
      titulo: "Si la entrada viene mal",
      intro: "Cuando el archivo no se puede usar (no es lo que se espera), lo normal es parar y avisar sin generar nada.",
      preguntas: [
        {
          id: "mal.accion",
          texto: "Si el archivo de entrada viene mal, ¿qué se hace?",
          etiqueta: "Qué se hace",
          tipo: "opcion",
          opciones: ["Parar y avisar con un mensaje claro, sin generar salida", "Otro"],
          defecto: "Parar y avisar con un mensaje claro, sin generar salida",
          obligatoria: true
        },
        {
          id: "mal.accion_otro",
          texto: "Explica qué se hace.",
          etiqueta: "Qué se hace (otro)",
          tipo: "texto_largo",
          obligatoria: true,
          condicion: { pregunta: "mal.accion", es: "Otro" }
        },
        {
          id: "mal.casos",
          texto: "¿Qué cuenta como «viene mal»?",
          etiqueta: "Qué cuenta como «viene mal»",
          tipo: "varias",
          opciones: [
            "No es el tipo de archivo esperado",
            "No se puede abrir (dañado o con contraseña)",
            "Falta una hoja necesaria",
            "Falta una columna necesaria",
            "No queda ningún dato válido"
          ],
          defecto: [
            "No es el tipo de archivo esperado",
            "No se puede abrir (dañado o con contraseña)",
            "Falta una hoja necesaria",
            "Falta una columna necesaria",
            "No queda ningún dato válido"
          ],
          obligatoria: true
        },
        {
          id: "mal.otros",
          texto: "¿Algo más?",
          etiqueta: "Otros",
          tipo: "texto_largo",
          obligatoria: false
        }
      ]
    },

    /* ------------------------------------------------------------ 7 */
    {
      id: "uso",
      titulo: "Cómo se usa",
      intro: "Quién lo va a usar, cómo lo lanza y dónde queda el resultado.",
      preguntas: [
        {
          id: "uso.forma",
          texto: "¿Cómo se va a lanzar?",
          etiqueta: "Cómo se lanza",
          tipo: "opcion",
          opciones: ["Arrastrando el archivo sobre un icono", "Con doble clic, eligiendo el archivo", "De las dos formas"],
          obligatoria: true
        },
        {
          id: "uso.quien",
          texto: "¿Quién lo va a usar?",
          etiqueta: "Quién lo usa",
          tipo: "texto_corto",
          obligatoria: true
        },
        {
          id: "uso.equipo",
          texto: "¿En qué ordenador?",
          etiqueta: "Ordenador",
          tipo: "opcion",
          opciones: ["Windows", "Mac", "Linux"],
          defecto: "Windows",
          obligatoria: true
        },
        {
          id: "uso.donde",
          texto: "¿Dónde se guarda la salida?",
          etiqueta: "Dónde se guarda la salida",
          tipo: "opcion",
          opciones: ["Junto al archivo de entrada", "En una carpeta fija"],
          obligatoria: true
        },
        {
          id: "uso.carpeta",
          texto: "¿En qué carpeta?",
          etiqueta: "Carpeta de salida",
          tipo: "texto_corto",
          obligatoria: true,
          condicion: { pregunta: "uso.donde", es: "En una carpeta fija" }
        },
        {
          id: "uso.si_existe",
          texto: "Si ya existe un archivo de salida con ese nombre, ¿qué se hace?",
          etiqueta: "Si la salida ya existe",
          tipo: "opcion",
          opciones: ["Se sustituye", "Se avisa y no se toca", "Se guarda con otro nombre"],
          defecto: "Se sustituye",
          obligatoria: true
        }
      ]
    },

    /* ------------------------------------------------------------ 8 */
    {
      id: "ejemplo",
      titulo: "El ejemplo",
      intro: "Un archivo de entrada real y su salida correcta, hecha a mano. Es lo que garantiza que el programa hace lo que tiene que hacer.",
      preguntas: [
        {
          id: "ejemplo.entrada_hay",
          texto: "¿Tienes al menos un archivo de entrada real?",
          etiqueta: "Hay archivo de entrada de ejemplo",
          tipo: "si_no",
          obligatoria: true
        },
        {
          id: "ejemplo.entrada_nombres",
          texto: "¿Cómo se llaman? (uno por línea)",
          etiqueta: "Archivos de entrada del ejemplo",
          ayuda: "Van en la carpeta del caso, dentro de «ejemplo/entrada/».",
          tipo: "texto_largo",
          obligatoria: true,
          condicion: { pregunta: "ejemplo.entrada_hay", es: "Sí" }
        },
        {
          id: "ejemplo.salida_hay",
          texto: "¿Tienes la salida correcta de ese ejemplo, hecha o revisada a mano?",
          etiqueta: "Hay salida correcta de ejemplo",
          tipo: "si_no",
          obligatoria: true
        },
        {
          id: "ejemplo.salida_nombre",
          texto: "¿Cómo se llama?",
          etiqueta: "Archivo de salida del ejemplo",
          ayuda: "Va en la carpeta del caso, dentro de «ejemplo/salida/».",
          tipo: "texto_corto",
          obligatoria: true,
          condicion: { pregunta: "ejemplo.salida_hay", es: "Sí" }
        },
        {
          id: "ejemplo.raros",
          texto: "¿Qué casos raros trae el ejemplo?",
          etiqueta: "Casos raros que trae el ejemplo",
          ayuda: "Ayuda a comprobar que el programa los trata bien.",
          tipo: "texto_largo",
          obligatoria: false
        }
      ]
    },

    /* ------------------------------------------------------------ 9 */
    {
      id: "revisar",
      titulo: "Revisar",
      intro: "Así queda la ficha que se va a descargar.",
      revisar: true,
      preguntas: []
    }
  ],

  /* Avisos automáticos. "seccion" indica dónde se ven en pantalla. */
  avisos: [
    {
      id: "pdf_escaneado",
      seccion: "entrada",
      texto: "Hay un PDF escaneado: no se puede garantizar que los datos se lean siempre bien.",
      condicion: { bloque: "entrada.archivos", alguno: { pregunta: "pdf.origen", es: "Escaneado" } }
    },
    {
      id: "pdf_varios_disenos",
      seccion: "entrada",
      texto: "Los PDF cambian de diseño: el programa solo sabrá leer los diseños que vengan en el ejemplo. Si llega uno nuevo, avisará y no lo leerá.",
      condicion: {
        bloque: "entrada.archivos",
        alguno: { pregunta: "pdf.disenos", es: "No, cambia según quién lo hace (por ejemplo, cada proveedor el suyo)" }
      }
    },
    {
      id: "reglas_vacias",
      seccion: "reglas",
      texto: "No hay reglas: el programa no sabrá qué hacer entre la entrada y la salida.",
      condicion: { pregunta: "reglas.pasos", respondida: false }
    },
    {
      id: "sin_ejemplo_entrada",
      seccion: "ejemplo",
      texto: "Falta el archivo de entrada de ejemplo: /omega no puede construir el programa sin él.",
      condicion: { pregunta: "ejemplo.entrada_hay", no_es: "Sí" }
    },
    {
      id: "sin_ejemplo_salida",
      seccion: "ejemplo",
      texto: "Falta el ejemplo de salida: sin ejemplo no hay garantía.",
      condicion: { pregunta: "ejemplo.salida_hay", no_es: "Sí" }
    }
  ]
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = OMEGA_BANCO;
}
