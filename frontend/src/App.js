import React, { useState, useEffect } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';

function App() {
  useEffect(() => {
    document.title = "MÓDULO CASH - IDF";
  }, []);  
  const [baseSeleccionada, setBaseSeleccionada] = useState('');
  const [inicio, setInicio] = useState('');
  const [fin, setFin] = useState('');
  const [proveedor, setProveedor] = useState('');
  const [proveedorNombre, setProveedorNombre] = useState('');
  const [proveedores, setProveedores] = useState([]);
  const [cuentas, setCuentas] = useState([]);
  const [cuentaSeleccionada, setCuentaSeleccionada] = useState('');
  const [pagos, setPagos] = useState([]);
  const [seleccionado, setSeleccionado] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const urlBase = baseSeleccionada === 'DB2' ? '/api/db2' : '/api/db1';

  useEffect(() => {
    if (baseSeleccionada) {
      axios.get(`${urlBase}/proveedores`)
        .then(res => setProveedores(res.data))
        .catch(() => setError('Error al cargar proveedores.'));
      // Limpiar datos anteriores
      setInicio('');
      setFin('');
      setProveedor('');
      setProveedorNombre('');
      setCuentas([]);
      setCuentaSeleccionada('');
      setPagos([]);
      setSeleccionado('');
      setError('');
    }
  }, [baseSeleccionada]);

  const handleProveedorChange = async (e) => {
    const value = e.target.value;
    setProveedor(value);
    setProveedorNombre(proveedores.find(p => p.codigo === value)?.nombre || '');
    setCuentaSeleccionada('');
    setCuentas([]);
    setPagos([]);
    setSeleccionado('');

    if (value) {
      try {
        const res = await axios.post(`${urlBase}/cuentas_bancarias`, { proveedor: value });
        setCuentas(res.data);
      } catch {
        setError('Error al cargar cuentas.');
      }
    }
  };

  const buscarPagos = async () => {
    try {
      const res = await axios.post(`${urlBase}/pagos`, { inicio, fin, proveedor });
      setPagos(res.data);
    } catch {
      setError('Error al buscar pagos.');
    }
  };

  const generarArchivo = async () => {
    setError('');
    setLoading(true);

    if (!seleccionado || !cuentaSeleccionada) {
      setError('Debes seleccionar un pago y una cuenta.');
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post(`${urlBase}/procesar_cash`, {
        pagos: [seleccionado],
        cuenta: cuentaSeleccionada
      }, { responseType: 'blob' });

      if (res.status === 204) {
        setError('No hay registros.');
        return;
      }

      const disposition = res.headers['content-disposition'];
      let filename = 'archivo_cash.txt';
      if (disposition && disposition.includes('filename=')) {
        const match = disposition.match(/filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/);
        if (match && match[1]) {
          filename = match[1].replace(/['"]/g, '');
        }
      }

      const blob = new Blob([res.data], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();

      buscarPagos();
      setSeleccionado('');
    } catch {
      setError('Error al generar archivo.');
    } finally {
      setLoading(false);
    }

    
  };
   
  


  //  Pantalla de selección de compañía (fondo degradado)
  //<img src="/logo-heinsohn.png" alt="Heinsohn" height="35" style={{ marginRight: '12px' }} />
  if (!baseSeleccionada) {
    return (
      <>
        <div className="navbar p-4" style={{ backgroundColor: ' #0d3189     ' }}>
          <div className="container d-flex align-items-center">
            <h6 className="text-white m-0 fw-bold">Módulo Cash</h6>
          </div>
        </div>
  
        <div
          className="min-vh-100 d-flex align-items-center justify-content-center"
          style={{
            backgroundColor: '#ffffff',
          }}
        >
          <div className="container text-black">
            <div className="text-center mb-5">
              <h2 className="fw-bold">Selecciona la compañía</h2>
              <p className="text-black">Elige una compañía para trabajar en el módulo cash.</p>
            </div>
  
            <div className="row justify-content-center gap-4">
              <div className="col-md-4">
                <div
                  className="card text-center p-4"
                  style={{
                    cursor: 'pointer',
                    backgroundColor: '#ffffff',
                    border: '1px solid #0d6efd',
                    borderRadius: '16px',
                    color: '#0d6efd',
                    backdropFilter: 'blur(10px)',
                    transition: 'all 0.3s ease-in-out',
                  }}
                  onClick={() => setBaseSeleccionada('DB1')}
                  onMouseEnter={(e) => e.currentTarget.classList.add('shadow-lg')}
                  onMouseLeave={(e) => e.currentTarget.classList.remove('shadow-lg')}
                >
                  <h4 className="fw-bold mb-3">
                    IDF IMPORTADORA  DIANA ELIZABETH FLORES TORRES
                  </h4>
                  <i className="bi bi-database fs-1"></i>
                </div>
              </div>
  
              <div className="col-md-4">
                <div
                  className="card text-center p-4"
                  style={{
                    cursor: 'pointer',
                    backgroundColor: '#ffffff',
                    border: '1px solid #198754',
                    borderRadius: '16px',
                    color: '#198754',
                    backdropFilter: 'blur(10px)',
                    transition: 'all 0.3s ease-in-out',
                  }}
                  onClick={() => setBaseSeleccionada('DB2')}
                  onMouseEnter={(e) => e.currentTarget.classList.add('shadow-lg')}
                  onMouseLeave={(e) => e.currentTarget.classList.remove('shadow-lg')}
                >
                  <h4 className="fw-bold mb-5">IDF CORP SAS</h4>
                  <i className="bi bi-database-check fs-1"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }
  

  //  Pantalla del módulo de pagos
  return (
    <div className="container mt-5">
      <div className="text-center mb-4">
        <h2 className="fw-bold">Módulo de Pagos Cash - {baseSeleccionada === 'DB2' ? 'IDF CORP SAS' : 'IDF IMPORTADORA'}</h2>
        <p className="text-muted">Seleccione un proveedor, fechas y cuenta para generar el archivo.</p>
       
      </div>

      <form className="row g-3 mb-4 align-items-end justify-content-center" onSubmit={(e) => {
        e.preventDefault();
        generarArchivo();
      }}>
        <div className="col-md-2">
          <label className="form-label">Fecha de Inicio</label>
          <input type="date" className="form-control" value={inicio} onChange={(e) => setInicio(e.target.value)} required />
        </div>
        <div className="col-md-2">
          <label className="form-label">Fecha de Fin</label>
          <input type="date" className="form-control" value={fin} onChange={(e) => setFin(e.target.value)} required />
        </div>
        <div className="col-md-3">
          <label className="form-label">Proveedor</label>
          <select className="form-select" value={proveedor} onChange={handleProveedorChange} required>
            <option value="">-- Selecciona proveedor --</option>
            {proveedores.map(p => (
              <option key={p.codigo} value={p.codigo}>{p.nombre} ({p.codigo})</option>
            ))}
          </select>
        </div>
        <div className="col-md-3">
          <label className="form-label">Cuenta Bancaria</label>
          <select className="form-select" value={cuentaSeleccionada} onChange={(e) => setCuentaSeleccionada(e.target.value)} required>
            <option value="">-- Selecciona cuenta --</option>
            {cuentas.map((c, i) => <option key={i} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="col-md-2 d-grid">
          <button type="button" className="btn btn-outline-primary" onClick={buscarPagos}>Buscar Pagos</button>
        </div>

        {pagos.length === 0 && (
          <div className="col-12 mt-4">
            <div className="alert alert-warning">
              No se encontraron pagos para los criterios seleccionados.
            </div>
          </div>
        )}

        {pagos.length > 0 && (
          <div className="col-12 mt-4">
            <h5 className="mb-3">
              Pagos encontrados para: <strong>{proveedorNombre} ({proveedor})</strong>
            </h5>
            <table className="table table-striped table-bordered">
              <thead className="table-light">
                <tr>
                  <th>Seleccionar</th>
                  <th>DocNum</th>
                  <th>Fecha</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {pagos.map(p => (
                  <tr key={p.DocNum}>
                    <td className="text-center">
                      <input
                        type="radio"
                        name="pago"
                        checked={seleccionado === p.DocNum}
                        onChange={() => setSeleccionado(p.DocNum)}
                      />
                    </td>
                    <td>{p.DocNum}</td>
                    <td>{p.DocDate}</td>
                    <td>${p.DocTotal.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="text-end">
              <button type="submit" className="btn btn-success" disabled={loading}>
                {loading ? 'Procesando...' : 'Generar Archivo'}
              </button>
            </div>
          </div>
        )}
      </form>

      {error && <div className="alert alert-danger mt-3">{error}</div>}
      <div> <button className="btn btn-sm btn-secondary mt-2" onClick={() => setBaseSeleccionada('')}>
    Cambiar Compañía
  </button></div> 
    </div>
  
  );
}

export default App;
