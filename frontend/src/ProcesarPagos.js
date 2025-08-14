import React, { useState } from 'react';
import axios from 'axios';

function ProcesarPagos({ base, volver }) {
  const [cuentaSeleccionada, setCuentaSeleccionada] = useState('');
  const [docNum, setDocNum] = useState('');
  const [loading, setLoading] = useState(false);

  const endpoint = base === 'DB1'
    ? '/api/procesar_cash/IDF'
    : '/api/procesar_cash/IDFNUEVA';

  const handleProcesar = async () => {
    if (!cuentaSeleccionada || !docNum) {
      alert('Completa los campos.');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(endpoint, {
        pagos: [docNum],
        cuenta: cuentaSeleccionada
      }, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'archivo.txt');
      document.body.appendChild(link);
      link.click();
    } catch (err) {
      alert("Error al procesar.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h3>Procesar Pago - {base === 'DB1' ? 'IDF' : 'IDF NUEVA'}</h3>

      <div className="mb-3">
        <label>Cuenta</label>
        <input
          className="form-control"
          value={cuentaSeleccionada}
          onChange={(e) => setCuentaSeleccionada(e.target.value)}
        />
      </div>

      <div className="mb-3">
        <label>DocNum</label>
        <input
          className="form-control"
          value={docNum}
          onChange={(e) => setDocNum(e.target.value)}
        />
      </div>

      <div className="d-flex gap-2">
        <button className="btn btn-primary" onClick={handleProcesar} disabled={loading}>
          {loading ? 'Procesando...' : 'Procesar y Descargar'}
        </button>
        <button className="btn btn-secondary" onClick={volver}>
          Volver
        </button>
      </div>
    </div>
  );
}

export default ProcesarPagos;
