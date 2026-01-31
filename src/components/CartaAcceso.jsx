import { useState } from "react";
import { generarPDF, construirPDF } from "../scripts/generarPDF";
import "./CartaAcceso.scss";

export default function CartaAcceso({ sites, personal }) {
  const hoy = new Date().toISOString().split("T")[0];

  const [siteValue, setSiteValue] = useState("");
  const [fecha, setFecha] = useState(hoy);
  const [seleccionados, setSeleccionados] = useState([]);

  const togglePersonal = (p) => {
    setSeleccionados((prev) =>
      prev.some((x) => x.dni === p.dni)
        ? prev.filter((x) => x.dni !== p.dni)
        : [...prev, p]
    );
  };

  const obtenerSite = () => {
    return (
      sites.find((s) => s.SITE === siteValue.toUpperCase()) || {
        SITE: siteValue.toUpperCase(),
        DIRECCION: "",
      }
    );
  };

  const validar = () => {
    if (!siteValue || !fecha || seleccionados.length === 0) {
      alert("Completa todos los campos");
      return false;
    }
    return true;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validar()) return;

    const site = obtenerSite();
    await generarPDF(site, fecha, seleccionados);
  };

  const abrirPreview = () => {
    if (!validar()) return;

    const site = obtenerSite();
    const doc = construirPDF(site, fecha, seleccionados);
    const blob = doc.output("blob");
    const url = URL.createObjectURL(blob);

    window.open(url, "_blank");

    // liberar memoria luego
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  return (
    <div className="conteiner-content">
      <h2>GENERAR CARTA DE ACCESO</h2>

      <form onSubmit={submit}>
        <div className="fecha">
          <label>SITE :</label>
          <input
            placeholder="LIC0044"
            value={siteValue}
            onChange={(e) => setSiteValue(e.target.value)}
          />
        </div>

        <div className="fecha">
          <label>FECHA :</label>
          <input
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
          />
        </div>

        <div className="personal">
          <label>PERSONAL :</label>
          <div className="personal-seleccionable">
            {personal.map((p, i) => (
              <label key={i}>
                <input
                  type="checkbox"
                  checked={seleccionados.some((x) => x.dni === p.dni)}
                  onChange={() => togglePersonal(p)}
                />
                {p.name}
              </label>
            ))}
          </div>
        </div>

        <div className="botones-form">
          <button type="submit">Generar PDF</button>
          <button type="button" onClick={abrirPreview}>
            Vista previa
          </button>
        </div>
      </form>
    </div>
  );
}
