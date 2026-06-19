export default function Dashboard({ cambiarVista, cerrarSesion }) {
  return (
    <div style={{ textAlign: 'center', paddingTop: '1rem' }}>
      <div style={{ width: '80px', height: '80px', backgroundColor: '#fdf2f8', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto' }}>
        <span style={{ fontSize: '2rem' }}>⚙️</span>
      </div>
      <h2 style={{ color: '#0f172a', fontSize: '1.6rem', fontWeight: '800', margin: '0 0 2.5rem 0' }}>Panel de Control</h2>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <button 
          onClick={() => cambiarVista('calendario-admin')} 
          style={{ padding: '1.2rem', borderRadius: '16px', border: '1px solid #fbcfe8', backgroundColor: '#fdf2f8', color: '#db2777', fontSize: '1.1rem', fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'all 0.2s' }}
        >
          <span>🗓️ Agenda Visual</span>
          <span>→</span>
        </button>
        
        <button 
          onClick={() => cambiarVista('listado-admin')} 
          style={{ padding: '1.2rem', borderRadius: '16px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc', color: '#334155', fontSize: '1.1rem', fontWeight: 'bold', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'all 0.2s' }}
        >
          <span>📋 Listado de Citas</span>
          <span>→</span>
        </button>
      </div>

      <button 
        onClick={cerrarSesion} 
        style={{ marginTop: '3.5rem', backgroundColor: '#fee2e2', color: '#b91c1c', border: 'none', padding: '0.9rem 2rem', borderRadius: '12px', fontSize: '0.95rem', fontWeight: 'bold', cursor: 'pointer', width: '100%' }}
      >
        Cerrar Sesión
      </button>
    </div>
  );
}