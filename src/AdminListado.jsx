export default function AdminListado({ citas, servicios, cambiarEstatusCita }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ color: '#0f172a', fontSize: '1.4rem', fontWeight: '800', margin: 0 }}>Listado de Citas 📋</h2>
      </div>

      <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Tienes {citas.length} reservaciones registradas:</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '70vh', overflowY: 'auto', paddingBottom: '2rem' }}>
        {citas.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#94a3b8', marginTop: '2rem' }}>No hay citas agendadas aún.</p>
        ) : (
          citas.map((cita) => {
            const serviciosDeEstaCita = servicios.filter(s => cita.servicios_ids?.includes(s.id))
            const nombresServicios = serviciosDeEstaCita.map(s => s.nombre).join(' + ')

            const esPendiente = cita.estatus === 'Pendiente'
            const esConfirmada = cita.estatus === 'Confirmada'

            // --- PLANTILLAS CON EMOJIS SEGUROS ---
            const msjConfirmacionExitosa = `¡Hola, ${cita.nombre_cliente.split(' ')[0]}! 💅 Te escribo de Nailify para *confirmarte* que tu cita para *${nombresServicios || 'tu set de uñas'}* el día *${cita.fecha}* a las *${cita.hora}* ha sido agendada con éxito. ¡Te esperamos con mucho gusto! ✨`;
            
            const msjGeneral = `Estimada ${cita.nombre_cliente.split(' ')[0]}, el equipo de Nailify te saluda y quiere comunicarse contigo respecto a tu cita del día ${cita.fecha}. 💅`;

            // FUNCIÓN MÁGICA USANDO LA API COMPLETA DE WHATSAPP
            const confirmarYNotificar = () => {
              cambiarEstatusCita(cita.id, 'Confirmada');
              const urlSegura = `https://api.whatsapp.com/send?phone=${cita.telefono_cliente}&text=${encodeURIComponent(msjConfirmacionExitosa)}`;
              window.open(urlSegura, '_blank');
            }

            const abrirChatGeneral = () => {
              const urlSegura = `https://api.whatsapp.com/send?phone=${cita.telefono_cliente}&text=${encodeURIComponent(msjGeneral)}`;
              window.open(urlSegura, '_blank');
            }

            return (
              <div key={cita.id} style={{ border: '1px solid #e2e8f0', borderRadius: '16px', padding: '1rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.01)', backgroundColor: '#ffffff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <h4 style={{ margin: 0, fontSize: '1rem', color: '#0f172a', fontWeight: '700' }}>{cita.nombre_cliente}</h4>
                  <span style={{ fontSize: '0.75rem', fontWeight: '700', padding: '0.2rem 0.6rem', borderRadius: '999px', backgroundColor: esPendiente ? '#fef3c7' : esConfirmada ? '#dcfce7' : '#ffeeec', color: esPendiente ? '#d97706' : esConfirmada ? '#15803d' : '#e11d48' }}>
                    {cita.estatus}
                  </span>
                </div>

                <p style={{ margin: 0, color: '#475569', fontSize: '0.85rem', fontWeight: 'bold' }}>💅 {nombresServicios || 'Servicio no especificado'}</p>
                <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>📅 {cita.fecha} a las {cita.hora} hs</p>
                <p style={{ margin: '0.25rem 0 0 0', color: '#db2777', fontSize: '0.85rem', fontWeight: '600' }}>📲 Tel: {cita.telefono_cliente}</p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
                  
                  {esPendiente && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      <button onClick={confirmarYNotificar} style={{ backgroundColor: '#dcfce7', color: '#15803d', border: 'none', padding: '0.8rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: '800', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                        ✅ Confirmar Cita y Enviar WhatsApp
                      </button>
                      <button onClick={() => cambiarEstatusCita(cita.id, 'Cancelada')} style={{ backgroundColor: '#fee2e2', color: '#b91c1c', border: 'none', padding: '0.6rem', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '700', cursor: 'pointer' }}>
                        Cancelar Cita ✕
                      </button>
                    </div>
                  )}

                  <button onClick={abrirChatGeneral} style={{ backgroundColor: '#e0f2fe', color: '#0369a1', border: 'none', padding: '0.8rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: esPendiente ? '0.5rem' : '0' }}>
                    💬 Enviar Mensaje (Dudas / Imprevistos)
                  </button>

                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}