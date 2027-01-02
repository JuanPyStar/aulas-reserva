import { sanitizeTextContent } from "write-excel-file/utility";

// write-excel-file no trae gráficos, pero deja agregar archivos al .xlsx. Aquí se escribe el XML de un gráfico
// de Excel, no una imagen: se puede editar y cambia con las celdas de las que sale.
const C = "http://schemas.openxmlformats.org/drawingml/2006/chart";
const A = "http://schemas.openxmlformats.org/drawingml/2006/main";
const R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const ENCABEZADO = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';

const relleno = (color) => `<a:solidFill><a:srgbClr val="${color}"/></a:solidFill>`;
const letra = (color, negrita) => `<c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="900" b="${negrita ? 1 : 0}">${relleno(color)}<a:latin typeface="Arial"/></a:defRPr></a:pPr><a:endParaRPr lang="es-CO"/></a:p></c:txPr>`;
const puntos = (valores) => `<c:ptCount val="${valores.length}"/>${valores.map((valor, i) => `<c:pt idx="${i}"><c:v>${sanitizeTextContent(String(valor))}</c:v></c:pt>`).join("")}`;

// categorias y valores: { rango, datos }. Con fechas: true, las categorías son números de serie de Excel.
function graficoXml({ categorias, valores, horizontal, fechas }) {
  const total = valores.datos.length;
  const nombres = fechas
    ? `<c:numRef><c:f>${categorias.rango}</c:f><c:numCache><c:formatCode>d mmm</c:formatCode>${puntos(categorias.datos)}</c:numCache></c:numRef>`
    : `<c:strRef><c:f>${categorias.rango}</c:f><c:strCache>${puntos(categorias.datos)}</c:strCache></c:strRef>`;
  // Como en la pantalla: con más de 31 barras no caben los números, así que se muestra la escala.
  const conNumeros = total <= 31;
  return `${ENCABEZADO}<c:chartSpace xmlns:c="${C}" xmlns:a="${A}" xmlns:r="${R}"><c:roundedCorners val="0"/><c:chart><c:autoTitleDeleted val="1"/><c:plotArea><c:layout/>`
    + `<c:barChart><c:barDir val="${horizontal ? "bar" : "col"}"/><c:grouping val="clustered"/><c:varyColors val="0"/>`
    + `<c:ser><c:idx val="0"/><c:order val="0"/><c:tx><c:v>Reservas</c:v></c:tx><c:spPr>${relleno("E30513")}</c:spPr><c:invertIfNegative val="0"/>`
    // El formato «0;;» deja en blanco los días sin reservas.
    + (conNumeros ? `<c:dLbls><c:numFmt formatCode="0;;" sourceLinked="0"/><c:spPr><a:noFill/></c:spPr>${letra("3C3C3B", true)}<c:dLblPos val="outEnd"/><c:showLegendKey val="0"/><c:showVal val="1"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/></c:dLbls>` : "")
    + `<c:cat>${nombres}</c:cat><c:val><c:numRef><c:f>${valores.rango}</c:f><c:numCache><c:formatCode>General</c:formatCode>${puntos(valores.datos)}</c:numCache></c:numRef></c:val></c:ser>`
    + `<c:gapWidth val="${horizontal ? 70 : 60}"/><c:axId val="1"/><c:axId val="2"/></c:barChart>`
    + `<c:catAx><c:axId val="1"/><c:scaling><c:orientation val="${horizontal ? "maxMin" : "minMax"}"/></c:scaling><c:delete val="0"/><c:axPos val="${horizontal ? "l" : "b"}"/>`
    + `<c:numFmt formatCode="${fechas ? "d mmm" : "General"}" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="low"/><c:spPr><a:ln w="9525">${relleno("E5E5E3")}</a:ln></c:spPr>${letra("3C3C3B")}`
    + `<c:crossAx val="2"/><c:crosses val="autoZero"/><c:auto val="0"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/>${fechas ? `<c:tickLblSkip val="${Math.ceil(total / 12)}"/>` : ""}<c:noMultiLvlLbl val="1"/></c:catAx>`
    + `<c:valAx><c:axId val="2"/><c:scaling><c:orientation val="minMax"/><c:min val="0"/></c:scaling><c:delete val="${conNumeros ? 1 : 0}"/><c:axPos val="${horizontal ? "b" : "l"}"/>`
    + `<c:numFmt formatCode="0" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:spPr><a:ln><a:noFill/></a:ln></c:spPr>${letra("626260")}<c:crossAx val="1"/><c:crosses val="autoZero"/><c:crossBetween val="between"/><c:majorUnit val="${Math.ceil(Math.max(...valores.datos) / 5)}"/></c:valAx>`
    + `<c:spPr><a:noFill/></c:spPr></c:plotArea><c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart><c:spPr>${relleno("FFFFFF")}<a:ln><a:noFill/></a:ln></c:spPr></c:chartSpace>`;
}

// desde y hasta son [columna, fila], contando desde cero.
function anclaXml({ desde, hasta, descripcion }, i) {
  const punto = ([columna, fila]) => `<xdr:col>${columna}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${fila}</xdr:row><xdr:rowOff>0</xdr:rowOff>`;
  return `<xdr:twoCellAnchor><xdr:from>${punto(desde)}</xdr:from><xdr:to>${punto(hasta)}</xdr:to><xdr:graphicFrame macro=""><xdr:nvGraphicFramePr>`
    + `<xdr:cNvPr id="${i + 2}" name="Gráfico ${i + 1}" descr="${descripcion}"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm>`
    + `<a:graphic><a:graphicData uri="${C}"><c:chart xmlns:c="${C}" r:id="rId${i + 1}"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor>`;
}

// Pone los gráficos en la primera hoja y ajusta todas al ancho del papel.
export function conGraficos(graficos) {
  const hayGraficos = graficos.length > 0;
  return {
    files: {
      transform: {
        "[Content_Types].xml": {
          insert: () => (hayGraficos ? `<Override PartName="/xl/drawings/graficos.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>${graficos.map((_, i) => `<Override PartName="/xl/charts/chart${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>`).join("")}` : undefined),
        },
        "xl/worksheets/sheet{id}.xml": {
          transform: (xml, _, { sheetIndex }) => xml
            .replace(/<worksheet[^>]*>/, '$&<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>')
            .replace("<pageSetup ", '<pageSetup fitToWidth="1" fitToHeight="0" ')
            .replace("</worksheet>", sheetIndex === 0 && hayGraficos ? '<drawing r:id="rId-graficos"/></worksheet>' : "</worksheet>"),
        },
        "xl/worksheets/_rels/sheet{id}.xml.rels": {
          insert: (_, { sheetIndex }) => (sheetIndex === 0 && hayGraficos ? `<Relationship Id="rId-graficos" Type="${R}/drawing" Target="../drawings/graficos.xml"/>` : undefined),
        },
      },
      write: {
        files: () => (hayGraficos ? {
          "xl/drawings/graficos.xml": `${ENCABEZADO}<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="${A}" xmlns:r="${R}">${graficos.map(anclaXml).join("")}</xdr:wsDr>`,
          "xl/drawings/_rels/graficos.xml.rels": `${ENCABEZADO}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${graficos.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/chart" Target="../charts/chart${i + 1}.xml"/>`).join("")}</Relationships>`,
          ...Object.fromEntries(graficos.map((grafico, i) => [`xl/charts/chart${i + 1}.xml`, graficoXml(grafico)])),
        } : {}),
      },
    },
  };
}
