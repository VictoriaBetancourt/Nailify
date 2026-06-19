import { useState } from 'react'
import { Calendar, momentLocalizer } from 'react-big-calendar'
import moment from 'moment'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import 'moment/locale/es'

// Configuramos el idioma
moment.locale('es')
const localizer = momentLocalizer(moment)

export default function AdminPanel({ citas, servicios }) {
  
  const [fechaActual, setFechaActual] = useState(new Date())
  const [vistaActual, setVistaActual] = useState('month')

  // Parseo inteligente de fechas y extracción de servicios
  const eventos = citas
    .filter(cita => cita.fecha && cita.hora)
    .map(cita => {
      const fechaInicio = moment(`${cita.fecha} ${cita.hora}`, ['YYYY-MM-DD HH:mm', 'YYYY-MM-DD HH:mm:ss'])
      const start = fechaInicio.toDate()
      const end = fechaInicio.clone().add(1, 'hour').toDate()
      
      // ¡NUEVO! Buscamos los nombres de los servicios usando los IDs de la cita
      const serviciosDeEstaCita = servicios.filter(s => cita.servicios_ids?.includes(s.id))
      const nombresServicios = serviciosDeEstaCita.map(s => s.nombre).join(' + ')
      
      return {
        id: cita.id,
        // Modificamos el título para que muestre Nombre + Servicios
        title: `${cita.nombre_cliente} | 💅 ${nombresServicios || 'Sin servicio'}`,
        start: start,
        end: end,
        estatus: cita.estatus
      }
    })
    .filter(evento => !isNaN(evento.start.getTime()))

  // Colores dinámicos en el calendario (CON TEXTO ARREGLADO)
  const estiloDeEventos = (evento) => {
    let backgroundColor = '#f59e0b'; // Naranja para 'Pendiente'
    if (evento.estatus === 'Confirmada') backgroundColor = '#10b981'; // Verde
    if (evento.estatus === 'Cancelada') backgroundColor = '#ef4444'; // Rojo

    return {
      style: {
        backgroundColor,
        borderRadius: '6px',
        opacity: 0.9,
        color: 'white',
        border: 'none',
        display: 'block',
        fontWeight: '600', // Un poco menos grueso para que lea mejor
        fontSize: '0.75rem', // Letra más pequeña
        lineHeight: '1.2', // Esto evita que las líneas se encimen
        padding: '3px 6px',
        overflow: 'hidden'
      }
    }
  }

  return (
    <div>
      <h2 style={{ color: '#0f172a', fontSize: '1.4rem', fontWeight: '800', margin: '0 0 1.5rem 0' }}>Tu Agenda Visual 🗓️</h2>
      
      <div style={{ height: '75vh', width: '100%', backgroundColor: 'white', borderRadius: '12px', padding: '1rem', boxSizing: 'border-box', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
        <Calendar
          localizer={localizer}
          events={eventos}
          startAccessor="start"
          endAccessor="end"
          date={fechaActual}
          onNavigate={(nuevaFecha) => setFechaActual(nuevaFecha)}
          view={vistaActual}
          onView={(nuevaVista) => setVistaActual(nuevaVista)}
          views={['month', 'week', 'day', 'agenda']}
          eventPropGetter={estiloDeEventos}
          messages={{ 
            next: 'Sig →', 
            previous: '← Ant', 
            today: 'Hoy', 
            day: 'Día', 
            week: 'Semana', 
            month: 'Mes', 
            agenda: 'Lista' 
          }}
          style={{ fontFamily: 'inherit' }}
        />
      </div>
    </div>
  )
}