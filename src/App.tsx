import { useMemo, useState } from 'react';

const services = [
  { name: 'Corte clásico', duration: '35 min', price: 180 },
  { name: 'Corte y arreglo de barba', duration: '55 min', price: 290 },
  { name: 'Afeitado tradicional', duration: '30 min', price: 160 },
];
const times = ['10:00', '11:00', '12:30', '14:00', '15:30', '17:00'];

export function App() {
  const [service, setService] = useState('Corte clásico');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [step, setStep] = useState(1);
  const [confirmed, setConfirmed] = useState(false);
  const dates = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const day = new Date();
    day.setDate(day.getDate() + index + 1);
    return { value: day.toISOString().slice(0, 10), label: new Intl.DateTimeFormat('es-MX', { weekday: 'short', day: 'numeric', month: 'short' }).format(day) };
  }), []);
  const selected = services.find((item) => item.name === service)!;

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setConfirmed(true);
  }

  return (
    <div className="faro">
      <div className="faro-demo">Concepto de portafolio BuboLabs · Barbería ficticia · Reserva de prueba, sin envío de datos</div>
      <header className="faro-header">
        <a className="faro-brand" href="#inicio"><span className="faro-mark">EF</span><span>BARBERÍA <b>EL FARO</b></span></a>
        <nav aria-label="Navegación principal"><a href="#servicios">Servicios</a><a href="#reservar">Reservar</a><a href="#visitanos">Visítanos</a></nav>
        <a className="faro-nav-cta" href="#reservar">Agendar cita</a>
      </header>
      <main>
        <section id="inicio" className="faro-hero">
          <div className="faro-hero-copy">
            <p className="faro-eyebrow">BARBERÍA DE BARRIO · GUADALAJARA</p>
            <h1>Tu estilo, con buen oficio.</h1>
            <p>Cortes precisos, trato cercano y un espacio para bajar el ritmo. Elige tu servicio y reserva en unos pasos.</p>
            <a className="faro-button" href="#reservar">Reservar una cita <span aria-hidden="true">→</span></a>
            <p className="faro-small">Lun–Sáb · 10:00 a 19:00 · Ubicación de muestra</p>
          </div>
          <img className="faro-hero-art" src={`${import.meta.env.BASE_URL}images/barberia.webp`} alt="Barbero cortando el cabello a un cliente" width={1024} height={684} loading="eager" />
        </section>

        <section id="servicios" className="faro-section">
          <p className="faro-eyebrow">SERVICIOS Y PRECIOS</p><h2>Un buen corte cambia el día.</h2>
          <div className="faro-services">{services.map((item) => <article className="faro-service" key={item.name}><div><h3>{item.name}</h3><p>{item.duration} · atención con cita</p></div><b>${item.price} MXN</b></article>)}</div>
        </section>

        <section id="reservar" className="faro-booking-section">
          <div className="faro-section-heading"><p className="faro-eyebrow">AGENDA EN LÍNEA</p><h2>Reserva tu lugar.</h2><p>Elige servicio, horario y deja tus datos. La reserva solo se guarda en esta sesión de demostración.</p></div>
          <div className="faro-booking">
            {confirmed ? (
              <div className="faro-confirmation" role="status"><span>✓</span><h3>¡Cita de prueba confirmada!</h3><p>{service} · {date} a las {time}</p><p>No se enviaron datos a ningún negocio real.</p><button className="faro-button" onClick={() => { setConfirmed(false); setStep(1); setDate(''); setTime(''); }}>Hacer otra reserva</button></div>
            ) : (
              <>
                <div className="faro-steps" aria-label={`Paso ${step} de 3`}><span className={step >= 1 ? 'active' : ''}>1 Servicio</span><span className={step >= 2 ? 'active' : ''}>2 Horario</span><span className={step >= 3 ? 'active' : ''}>3 Tus datos</span></div>
                {step === 1 && <div><h3>¿Qué te gustaría hacerte?</h3><div className="faro-options">{services.map((item) => <button key={item.name} className={service === item.name ? 'faro-option selected' : 'faro-option'} onClick={() => setService(item.name)}><span><b>{item.name}</b><small>{item.duration}</small></span><b>${item.price}</b></button>)}</div><button className="faro-button" onClick={() => setStep(2)}>Elegir horario <span>→</span></button></div>}
                {step === 2 && <div><h3>Selecciona día y hora</h3><label className="faro-label" htmlFor="faro-date">Día disponible</label><select id="faro-date" value={date} onChange={(event) => { setDate(event.target.value); setTime(''); }}><option value="">Elige una fecha</option>{dates.map((day) => <option key={day.value} value={day.value}>{day.label}</option>)}</select><p className="faro-label">Horarios de muestra</p><div className="faro-times">{times.map((slot) => <button key={slot} className={time === slot ? 'selected' : ''} disabled={!date} onClick={() => setTime(slot)}>{slot}</button>)}</div><div className="faro-actions"><button className="faro-button secondary" onClick={() => setStep(1)}>Volver</button><button className="faro-button" disabled={!date || !time} onClick={() => setStep(3)}>Continuar <span>→</span></button></div></div>}
                {step === 3 && <form onSubmit={submit}><h3>¿A nombre de quién?</h3><p className="faro-small">Solo para mostrar el formulario; esta demo no envía ni guarda los datos.</p><label className="faro-label">Nombre<input required autoComplete="off" /></label><label className="faro-label">Teléfono<input type="tel" required autoComplete="off" /></label><div className="faro-summary"><span>{service}</span><b>${selected.price} MXN</b><span>{date} · {time}</span></div><div className="faro-actions"><button type="button" className="faro-button secondary" onClick={() => setStep(2)}>Volver</button><button className="faro-button" type="submit">Confirmar cita de prueba</button></div></form>}
              </>
            )}
          </div>
        </section>

        <section id="visitanos" className="faro-location"><div><p className="faro-eyebrow">NOS ENCUENTRAS</p><h2>Un lugar para volver.</h2><p>Guadalajara, Jalisco · punto de ubicación ilustrativo, sin dirección real.</p><p>Horario de ejemplo: lunes a sábado, 10:00 a 19:00.</p></div><div className="faro-map" aria-label="Mapa ilustrativo">MAPA DE MUESTRA<br /><span>Guadalajara, Jalisco</span></div></section>
      </main>
      <footer className="faro-footer">Barbería El Faro · Negocio ficticio · Demo BuboLabs · <a href="https://wa.me/523336265402">WhatsApp BuboLabs</a> · <a href="https://instagram.com/bubolabs.dev">@bubolabs.dev</a></footer>
    </div>
  );
}
