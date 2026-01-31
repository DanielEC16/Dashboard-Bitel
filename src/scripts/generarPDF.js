import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

let fileHandle = null;

// 🔹 Construye el PDF (para preview y guardado)
export function construirPDF(site, fecha, personal) {
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text("SOLICITUD DE ACCESO", 105, 15, { align: "center" });

  doc.setFontSize(10);

  let y = 30;

  doc.text(`BTS: ${site.SITE}`, 14, y);
  y += 8;

  doc.text(`FECHA: ${fecha}`, 14, y);
  y += 8;

  const text = `ATENCION: ${site["NOMBRE PROPIETARIO"]}`;
  const lines = doc.splitTextToSize(text, 180);

  doc.text(lines, 14, y);
  
  y += lines.length * 6; // 6 ≈ altura por línea

  if (site.DIRECCION) {
    doc.text(`DIRECCIÓN: ${site.DIRECCION}`, 14, y, { maxWidth: 180 });
    y += 10;
  }

  doc.text(
    "Es grato dirigirnos a Usted a nombre de VIETTEL PERÚ S.A.C, para poder coordinar y tener un buen control en cuanto al ingreso y salida del personal a la antena de Bitel, solicitamos permitir el acceso al personal indicado líneas abajo para trabajos programados.",
    14,
    y,
    { maxWidth: 180, lineHeightFactor: 1.5 },
  );

  y += 25;

  autoTable(doc, {
    startY: y,
    head: [["CARGO", "NOMBRE", "DNI"]],
    body: personal.map((p) => [p.cargo, p.name, p.dni]),
    styles: { fontSize: 9 },
  });

  y = doc.lastAutoTable.finalY + 15;

  doc.text(
    "La presente carta solo servirá para brindar el acceso en la fecha indicada.",
    14,
    y,
  );

  y += 12;

  doc.text(
    `Lima, ${new Date(fecha).toLocaleDateString("es-PE", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    })}`,
    14,
    y,
  );

  y += 10;

  doc.text("VIETTEL PERÚ S.A.C.", 14, y);

  return doc;
}

// 🔹 Guarda el PDF (sobrescribe si es posible)
export async function generarPDF(site, fecha, personal) {
  const doc = construirPDF(site, fecha, personal);

  if ("showSaveFilePicker" in window) {
    const blob = doc.output("blob");

    if (!fileHandle) {
      fileHandle = await window.showSaveFilePicker({
        suggestedName: `Acceso_${site.SITE}.pdf`,
        types: [
          {
            description: "PDF",
            accept: { "application/pdf": [".pdf"] },
          },
        ],
      });
    }

    const writable = await fileHandle.createWritable();
    await writable.write(blob);
    await writable.close();
  } else {
    doc.save(`Acceso_${site.SITE}.pdf`);
  }
}
