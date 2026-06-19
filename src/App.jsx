import { useEffect, useState } from 'react'
import { supabase } from './services/supabase'
import AdminPanel from './AdminPanel'
import Dashboard from './Dashboard'
import AdminListado from './AdminListado'

function App() {
  const hoy = new Date().toISOString().split('T')[0];

  const [servicios, setServicios] = useState([])
  // NUEVO: El carrito ahora es un arreglo que guarda múltiples servicios
  const [carrito, setCarrito] = useState([]) 
  const [servicioParaModal, setServicioParaModal] = useState(null)

  const [vista, setVista] = useState('servicios') 
  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [fecha, setFecha] = useState('')
  const [hora, setHora] = useState('')
  const [cargando, setCargando] = useState(false)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [listadoCitas, setListadoCitas] = useState([])

  const obtenerServicios = async () => {
    const { data, error } = await supabase.from('servicios').select('*')
    if (!error) setServicios(data)
  }

  const obtenerCitasAdmin = async () => {
    const { data, error } = await supabase.from('citas').select('*').order('fecha', { ascending: true })
    if (!error) setListadoCitas(data)
  }

  useEffect(() => {
    obtenerServicios()
  }, [])

  // NUEVA FUNCIÓN: Agregar o quitar del carrito
  const alternarServicio = (servicio) => {
    const yaEstaEnCarrito = carrito.find(s => s.id === servicio.id)
    if (yaEstaEnCarrito) {
      setCarrito(carrito.filter(s => s.id !== servicio.id)) // Lo quita
    } else {
      setCarrito([...carrito, servicio]) // Lo agrega
    }
  }

  // CALCULADORAS: Suman el precio y el tiempo total
  const precioTotal = carrito.reduce((suma, s) => suma + s.precio, 0)
  const tiempoTotal = carrito.reduce((suma, s) => suma + s.duracion, 0)

  const guardarCita = async () => {
    setCargando(true)
    // Extraemos solo los IDs para guardarlos en la nueva columna de Supabase
    const idsParaGuardar = carrito.map(s => s.id)

    const { error } = await supabase
      .from('citas')
      .insert([
        { 
          servicios_ids: idsParaGuardar, // Usamos la nueva columna
          nombre_cliente: nombre, 
          telefono_cliente: telefono, 
          fecha: fecha, 
          hora: hora,
          estatus: 'Pendiente'
        }
      ])
    setCargando(false)

    if (error) alert('Error: ' + error.message)
    else setVista('exito')
  }

  const cambiarEstatusCita = async (idCita, nuevoEstatus) => {
    const { error } = await supabase.from('citas').update({ estatus: nuevoEstatus }).eq('id', idCita)
    if (error) alert('No se pudo actualizar: ' + error.message)
    else obtenerCitasAdmin()
  }

  const manejarLoginAdmin = async (e) => {
    e.preventDefault()
    setCargando(true)
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    setCargando(false)

    if (error) alert('Datos incorrectos.')
    else {
      obtenerCitasAdmin()
      setVista('admin')
      setEmail('')
      setPassword('')
    }
  }

  const cerrarSesion = async () => {
    await supabase.auth.signOut()
    setVista('servicios') 
  }

  return (
    <div style={{ backgroundColor: '#fafafa', minHeight: '100vh', display: 'flex', justifyContent: 'center', padding: 0, margin: 0 }}>
      <div style={{ width: '100%', maxWidth: '450px', backgroundColor: '#ffffff', minHeight: '100vh', boxShadow: '0 0 20px rgba(0,0,0,0.05)', padding: '2rem 1.5rem', boxSizing: 'border-box', position: 'relative', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
        
        {(vista === 'servicios' || vista === 'calendario') && (
          <button onClick={() => setVista('login')} style={{ position: 'absolute', top: '2.3rem', right: '1.5rem', background: 'none', border: 'none', fontSize: '1.2rem', cursor: 'pointer', opacity: 0.4 }}>🔒</button>
        )}

        {/* VISTA 1: SERVICIOS */}
        {vista === 'servicios' && (
          <>
            <header style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <span style={{ fontSize: '2.5rem' }}>💅</span>
              <h1 style={{ margin: '0.5rem 0 0 0', color: '#1e293b', fontSize: '1.8rem', fontWeight: '800' }}>Nailify</h1>
              <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.95rem' }}>Arma tu set ideal</p>
            </header>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', paddingBottom: '6rem' }}>
              {servicios.map((servicio) => {
                const esSeleccionado = carrito.some(s => s.id === servicio.id)
                return (
                  <div key={servicio.id} onClick={() => alternarServicio(servicio)} style={{ border: esSeleccionado ? '2px solid #db2777' : '1px solid #f1f5f9', borderRadius: '16px', padding: '1rem', display: 'flex', gap: '1rem', alignItems: 'center', backgroundColor: esSeleccionado ? '#fdf2f8' : '#ffffff', cursor: 'pointer', transition: 'all 0.2s ease' }}>
                    <img src={servicio.imagen_url || "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=150&auto=format&fit=crop&q=60"} alt={servicio.nombre} style={{ width: '70px', height: '70px', borderRadius: '12px', objectFit: 'cover' }} />
                    <div style={{ flex: 1 }}>
                      <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1rem', fontWeight: '700' }}>{servicio.nombre}</h3>
                      <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.8rem', lineHeight: '1.2' }}>{servicio.descripcion || "Diseño personalizado."}</p>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <span style={{ fontSize: '0.75rem', color: '#94a3b8', backgroundColor: '#f8fafc', padding: '0.2rem 0.5rem', borderRadius: '6px' }}>⏱ {servicio.duracion} min</span>
                          <span style={{ fontSize: '1rem', fontWeight: '800', color: esSeleccionado ? '#db2777' : '#059669' }}>${servicio.precio}</span>
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); setServicioParaModal(servicio); }} style={{ background: 'none', border: 'none', color: '#db2777', fontSize: '0.78rem', fontWeight: '700', cursor: 'pointer', padding: '0.3rem 0.5rem', borderRadius: '6px', backgroundColor: '#fdf2f8' }}>Ver referencias 🔍</button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* BARRITA FLOTANTE TIPO CARRITO */}
            {carrito.length > 0 && (
              <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, display: 'flex', justifyContent: 'center', padding: '1rem', background: 'linear-gradient(to top, rgba(255,255,255,1) 70%, rgba(255,255,255,0))', zIndex: 10 }}>
                <div style={{ width: '100%', maxWidth: '420px', backgroundColor: '#db2777', borderRadius: '16px', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 10px 25px -5px rgba(219, 39, 119, 0.4)' }}>
                  <div>
                    <p style={{ margin: 0, color: 'white', fontWeight: 'bold', fontSize: '0.9rem' }}>{carrito.length} {carrito.length === 1 ? 'servicio' : 'servicios'}</p>
                    <p style={{ margin: 0, color: '#fbcfe8', fontSize: '0.8rem' }}>Total: ${precioTotal} • ⏱ {tiempoTotal} min</p>
                  </div>
                  <button onClick={() => setVista('calendario')} style={{ backgroundColor: 'white', color: '#db2777', border: 'none', padding: '0.8rem 1.2rem', borderRadius: '10px', fontSize: '0.95rem', fontWeight: 'bold', cursor: 'pointer' }}>Agendar →</button>
                </div>
              </div>
            )}
          </>
        )}

        {/* VISTA 2: CALENDARIO */}
        {vista === 'calendario' && (
          <div>
            <button onClick={() => setVista('servicios')} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', marginBottom: '1.5rem', fontSize: '0.9rem' }}>← Modificar carrito</button>
            <h2 style={{ color: '#0f172a', marginTop: 0, fontSize: '1.5rem', fontWeight: '800' }}>Completa tu reserva</h2>
            
            <div style={{ backgroundColor: '#fdf2f8', padding: '1rem', borderRadius: '12px', marginBottom: '2rem', border: '1px solid #fbcfe8' }}>
              <p style={{ margin: '0 0 0.5rem 0', color: '#9d174d', fontWeight: 'bold' }}>Tu cita incluirá:</p>
              <ul style={{ margin: 0, paddingLeft: '1.2rem', color: '#be185d', fontSize: '0.9rem' }}>
                {carrito.map(s => <li key={s.id}>{s.nombre}</li>)}
              </ul>
              <div style={{ marginTop: '1rem', borderTop: '1px solid #fbcfe8', paddingTop: '0.5rem', display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                <span style={{ color: '#9d174d' }}>Total estimado:</span>
                <span style={{ color: '#db2777' }}>${precioTotal} (⏱ {tiempoTotal} min)</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontWeight: '600', color: '#334155', fontSize: '0.9rem' }}>Tu Nombre completo:</label>
                <input type="text" placeholder="Ej. Alejandra Silva" value={nombre} onChange={(e) => setNombre(e.target.value)} style={{ padding: '0.9rem', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '1rem', outline: 'none' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontWeight: '600', color: '#334155', fontSize: '0.9rem' }}>WhatsApp (para confirmación):</label>
                <input type="tel" placeholder="Ej. 5512345678" value={telefono} onChange={(e) => setTelefono(e.target.value)} style={{ padding: '0.9rem', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '1rem', outline: 'none' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontWeight: '600', color: '#334155', fontSize: '0.9rem' }}>Selecciona el día:</label>
                <input type="date" min={hoy} value={fecha} onChange={(e) => setFecha(e.target.value)} style={{ padding: '0.9rem', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '1rem', outline: 'none', color: '#334155' }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontWeight: '600', color: '#334155', fontSize: '0.9rem' }}>¿A qué hora?</label>
                <input type="time" min="09:00" max="19:00" step="1800" value={hora} onChange={(e) => setHora(e.target.value)} style={{ padding: '0.9rem', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '1rem', outline: 'none', color: '#334155' }} />
              </div>
            </div>

            {nombre && telefono && fecha && hora && (
              <button onClick={guardarCita} disabled={cargando} style={{ marginTop: '2.5rem', width: '100%', backgroundColor: cargando ? '#fbcfe8' : '#059669', color: 'white', border: 'none', padding: '1.1rem', borderRadius: '14px', fontSize: '1rem', fontWeight: 'bold', cursor: cargando ? 'wait' : 'pointer', boxShadow: '0 10px 15px -3px rgba(5, 150, 105, 0.2)' }}>
                {cargando ? 'Agendando...' : 'Confirmar Cita 📲'}
              </button>
            )}
          </div>
        )}

        {/* VISTA 3: ÉXITO */}
        {vista === 'exito' && (
          <div style={{ textAlign: 'center', paddingTop: '4rem' }}>
            <div style={{ width: '80px', height: '80px', backgroundColor: '#f0fdf4', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto' }}><span>✨</span></div>
            <h2 style={{ color: '#059669', fontSize: '1.6rem', fontWeight: '800', margin: '0 0 0.5rem 0' }}>¡Todo listo, {nombre.split(' ')[0]}!</h2>
            <p style={{ color: '#475569', fontSize: '1rem', margin: '0 0 2rem 0' }}>Tu cita para tus <strong>{carrito.length} servicios</strong> ha sido registrada el día <strong>{fecha}</strong> a las <strong>{hora}</strong>.</p>
            <button onClick={() => window.location.reload()} style={{ backgroundColor: 'transparent', color: '#db2777', border: '2px solid #db2777', padding: '0.9rem 2rem', borderRadius: '12px', fontSize: '0.95rem', fontWeight: 'bold', cursor: 'pointer', width: '100%' }}>Volver al inicio</button>
          </div>
        )}

        {/* VISTA 4: LOGIN REAL DEL ADMINISTRADOR */}
        {vista === 'login' && (
          <div>
            <button onClick={() => setVista('servicios')} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', marginBottom: '1.5rem', fontSize: '0.9rem' }}>← Cancelar</button>
            <h2 style={{ color: '#0f172a', fontSize: '1.5rem', fontWeight: '800', marginBottom: '2rem' }}>Acceso de Administrador 🔑</h2>
            <form onSubmit={manejarLoginAdmin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontWeight: '600', color: '#334155', fontSize: '0.9rem' }}>Correo electrónico:</label>
                <input type="email" placeholder="admin@estudio.com" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: '0.9rem', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '1rem', outline: 'none' }} required />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontWeight: '600', color: '#334155', fontSize: '0.9rem' }}>Contraseña:</label>
                <input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} style={{ padding: '0.9rem', borderRadius: '12px', border: '1px solid #cbd5e1', fontSize: '1rem', outline: 'none' }} required />
              </div>
              <button type="submit" disabled={cargando} style={{ width: '100%', backgroundColor: '#1e293b', color: 'white', border: 'none', padding: '1.1rem', borderRadius: '14px', fontSize: '1rem', fontWeight: 'bold', cursor: cargando ? 'wait' : 'pointer', marginTop: '1rem' }}>
                {cargando ? 'Verificando...' : 'Ingresar al panel →'}
              </button>
            </form>
          </div>
        )}

{/* VISTA 5: PANEL DE CONTROL DE CITAS ACTUALIZADO */}
        {(vista === 'admin' || vista === 'calendario-admin' || vista === 'listado-admin') && (
          <div style={{ minHeight: '100vh', background: 'white', padding: '1.5rem' }}>
            
            {/* Si NO estamos en el menú principal (Admin), mostramos el botón de volver */}
            {vista !== 'admin' && (
              <button onClick={() => setVista('admin')} style={{ background: 'none', border: 'none', color: '#64748b', marginBottom: '1rem', cursor: 'pointer' }}>
                ← Volver al Menú
              </button>
            )}
            
            {/* Renderizado de las sub-vistas */}
            {vista === 'admin' && <Dashboard cambiarVista={setVista} cerrarSesion={cerrarSesion} />}
            {vista === 'calendario-admin' && <AdminPanel citas={listadoCitas} servicios={servicios} cerrarSesion={cerrarSesion} />}
            {vista === 'listado-admin' && <AdminListado citas={listadoCitas} servicios={servicios} cambiarEstatusCita={cambiarEstatusCita} />}
          </div>
        )}

        {/* MODAL FLOTANTE (SIN CAMBIOS) */}
        {servicioParaModal && (
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.6)', display: 'flex', justifyContent: 'center', alignItems: 'flex-end', zIndex: 50 }}>
            <div style={{ backgroundColor: '#ffffff', width: '100%', borderTopLeftRadius: '24px', borderTopRightRadius: '24px', padding: '1.5rem', boxSizing: 'border-box', maxHeight: '80vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.3rem', color: '#0f172a', fontWeight: '800' }}>{servicioParaModal.nombre}</h2>
                  <p style={{ margin: '0.2rem 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>Fotos de referencia</p>
                </div>
                <button onClick={() => setServicioParaModal(null)} style={{ backgroundColor: '#f1f5f9', border: 'none', borderRadius: '50%', width: '32px', height: '32px', fontSize: '1rem', cursor: 'pointer', color: '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '1rem' }}>
                {(!servicioParaModal.fotos_referencia || servicioParaModal.fotos_referencia.length === 0) ? (
                  <div style={{ gridColumn: 'span 2', textAlign: 'center', color: '#94a3b8', padding: '2rem' }}>Aún no hay fotos.</div>
                ) : (
                  servicioParaModal.fotos_referencia.map((url, index) => <img key={index} src={url} alt={`ref-${index}`} style={{ width: '100%', height: '140px', borderRadius: '12px', objectFit: 'cover' }} />)
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

export default App