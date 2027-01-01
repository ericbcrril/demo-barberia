import { useEffect, useMemo, useState } from 'react';

const services = [
  { name: 'Corte clásico', duration: '35 min', price: 180 },
  { name: 'Arreglo de barba', duration: '25 min', price: 160 },
  { name: 'Corte + barba', duration: '55 min', price: 290 },
  { name: 'Diseño y contorno', duration: '40 min', price: 220 },
  { name: 'Corte infantil', duration: '30 min', price: 150 },
  { name: 'Ritual de afeitado', duration: '45 min', price: 240 },
] as const;

const barbers = [
  { id: 'dani', name: 'Dani', specialty: 'Cortes clásicos y degradados', days: 'Lun · Mar · Jue · Sáb', image: 'img/g163-480.webp' },
  { id: 'mateo', name: 'Mateo', specialty: 'Barba y afeitado tradicional', days: 'Mar · Mié · Vie · Sáb', image: 'img/g164-480.webp' },
  { id: 'leo', name: 'Leo', specialty: 'Textura y estilo contemporáneo', days: 'Lun · Mié · Jue · Vie', image: 'img/g166-480.webp' },
] as const;

const times = ['10:00', '11:00', '12:30', '14:00', '15:30', '17:00'];
const gallery = [
  { image: 'g163', alt: 'Detalle de un corte clásico durante el servicio' },
  { image: 'g164', alt: 'Perfil de un corte con acabado limpio' },
  { image: 'g166', alt: 'Trabajo de precisión en una barbería' },
  { image: 'g168', alt: 'Acabado de corte y arreglo de barba' },
];
const whatsappUrl = `https://wa.me/523336265402?text=${encodeURIComponent('Hola BuboLabs, quiero un sitio con reservas como la demo de Barbería El Faro.')}`;

function Icon({ name }: { name: 'clock' | 'arrow' | 'check' | 'pin' }) {
  const paths = {
    clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3 2" /></>,
    arrow: <><path d="M4.5 12h14" /><path d="m13 6.5 5.5 5.5-5.5 5.5" /></>,
    check: <path d="m5 12.5 4.5 4L19 7" />,
    pin: <><path d="M19 10.2c0 5-7 11-7 11s-7-6-7-11a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2.2" /></>,
  };
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function asset(path: string) {
  return `${import.meta.env.BASE_URL}${path}`;
}

function localDateValue(date: Date) {
  const local = new Date(date);
  local.setMinutes(local.getMinutes() - local.getTimezoneOffset());
  return local.toISOString().slice(0, 10);
}

export function App() {
  const [service, setService] = useState<string>(services[0].name);
  const [barber, setBarber] = useState<string>(barbers[0].id);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [step, setStep] = useState(1);
  const [folio, setFolio] = useState('');
  const [stickyBooking, setStickyBooking] = useState(false);
  const dates = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const day = new Date();
    day.setHours(12, 0, 0, 0);
    day.setDate(day.getDate() + index + 1);
    return {
      value: localDateValue(day),
      offset: index + 1,
      label: new Intl.DateTimeFormat('es-MX', { weekday: 'short', day: 'numeric', month: 'short' }).format(day),
    };
  }), []);
  useEffect(() => {
    const hero = document.getElementById('inicio');
    const booking = document.getElementById('reservar');
    if (!hero || !booking) return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      });
      setStickyBooking(!visible.has(hero) && !visible.has(booking));
    }, { threshold: 0.1 });
    observer.observe(hero);
    observer.observe(booking);
    return () => observer.disconnect();
  }, []);
  const selectedService = services.find((item) => item.name === service) ?? services[0];
  const selectedBarber = barbers.find((item) => item.id === barber) ?? barbers[0];
  const selectedDate = dates.find((item) => item.value === date);
  const whatsappDate = date
    ? new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${date}T12:00:00`))
    : '';
  const confirmationUrl = `https://wa.me/523336265402?text=${encodeURIComponent(`Hola BuboLabs, quiero un sistema de reservas como el de Barbería El Faro. Elegí ${service} con ${selectedBarber.name} para ${whatsappDate} a las ${time}.`)}`;

  function chooseService(name: string) {
    setService(name);
    setStep(1);
    document.getElementById('reservar')?.scrollIntoView({ behavior: 'auto' });
  }

  function isOccupied(slot: string) {
    if (selectedDate?.offset === 3 && barber === 'mateo') return slot === '10:00' || slot === '14:00';
    if (selectedDate?.offset === 5 && barber === 'dani') return slot === '11:00' || slot === '17:00';
    return false;
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFolio(`FARO-${Date.now().toString(36).slice(-5).toUpperCase()}`);
  }

  function resetBooking() {
    setFolio('');
    setStep(1);
    setDate('');
    setTime('');
    setService(services[0].name);
    setBarber(barbers[0].id);
  }

  return (
    <div className="faro">
      <a className="faro-skip" href="#contenido">Saltar al contenido</a>
      <aside className="faro-demo" aria-label="Demo de BuboLabs">
        <span>Demo de BuboLabs <span aria-hidden="true">·</span> Barbería con reservas desde <strong>$249 USD</strong></span>
        <a href={whatsappUrl} target="_blank" rel="noreferrer">Quiero un sistema así <Icon name="arrow" /></a>
      </aside>

      <header className="faro-header">
        <a className="faro-brand" href="#inicio">
          <span className="faro-mark" aria-hidden="true">EF</span>
          <span className="faro-brand-name">EL FARO<small>BARBERÍA · GUADALAJARA</small></span>
        </a>
        <nav className="faro-nav" aria-label="Navegación principal">
          <a href="#servicios">Servicios</a><a href="#equipo">El equipo</a><a href="#galeria">Galería</a><a href="#reservar">Reservar</a>
        </nav>
        <a className="faro-header-cta" href="#reservar">Agendar cita <Icon name="arrow" /></a>
      </header>

      <main id="contenido">
        <section id="inicio" className="faro-hero">
          <div className="faro-hero-copy">
            <p className="faro-eyebrow"><span aria-hidden="true" /> OFICIO DE BARRIO, DETALLE DE ESTUDIO</p>
            <h1>Tu estilo.<br />Nuestro <em>oficio.</em></h1>
            <p className="faro-hero-lead">Cortes precisos, buena conversación y tiempo para ti. Así se siente una visita a El Faro.</p>
            <div className="faro-hero-actions">
              <a className="faro-button faro-button-primary" href="#reservar">Encuentra tu horario <Icon name="arrow" /></a>
              <a className="faro-text-link" href="#servicios">Explorar servicios</a>
            </div>
            <div className="faro-hero-note"><span>GUADALAJARA, JAL.</span><span aria-hidden="true">/</span><span>LUN–SÁB · 10:00–19:00</span></div>
          </div>
          <figure className="faro-hero-media">
            <picture>
              <source media="(max-width: 700px)" srcSet={`${asset('img/hero-640.webp')} 640w, ${asset('img/hero-1024.webp')} 1024w`} sizes="100vw" />
              <img src={asset('img/hero-1024.webp')} srcSet={`${asset('img/hero-1024.webp')} 1024w, ${asset('img/hero-1600.webp')} 1600w`} sizes="(max-width: 700px) 100vw, 48vw" alt="Barbero perfilando con precisión el cabello de un cliente" width="1600" height="1067" fetchPriority="high" />
            </picture>
            <figcaption><span>01 / 04</span><span>Una pausa en tu día.</span></figcaption>
          </figure>
          <div className="faro-hero-index" aria-hidden="true">GDL <span>20°40' N</span></div>
        </section>

        <section id="servicios" className="faro-section faro-services-section">
          <div className="faro-section-heading">
            <div><p className="faro-eyebrow">SERVICIOS · PRECIOS DE EJEMPLO</p><h2>Un buen corte<br />se nota en todo.</h2></div>
            <p>Un servicio cuidado de principio a fin, con el tiempo y la atención que merece.</p>
          </div>
          <div className="faro-services">
            {services.map((item, index) => (
              <article className="faro-service" key={item.name}>
                <span className="faro-service-index">0{index + 1}</span>
                <h3>{item.name}</h3>
                <div className="faro-service-meta"><span><Icon name="clock" />{item.duration}</span><strong>${item.price}<small>MXN</small></strong></div>
                <button className="faro-service-cta" onClick={() => chooseService(item.name)}>Reservar <Icon name="arrow" /></button>
              </article>
            ))}
          </div>
          <p className="faro-fine-print">Precios y servicios ficticios para esta demostración.</p>
        </section>

        <section id="equipo" className="faro-team-section">
          <div className="faro-section-heading">
            <div><p className="faro-eyebrow">MANOS CON EXPERIENCIA</p><h2>El gusto por<br />hacerlo bien.</h2></div>
            <p>Conoce a quienes hacen de cada visita un buen momento. Equipo y horarios de muestra.</p>
          </div>
          <div className="faro-team">
            {barbers.map((member, index) => (
              <article className="faro-team-card" key={member.id}>
                <div className="faro-team-image"><img src={asset(member.image)} alt={`Barbero de El Faro, integrante de ejemplo ${index + 1}`} width="480" height="600" loading="lazy" /></div>
                <div className="faro-team-copy"><span>BARBERO · 0{index + 1}</span><h3>{member.name}</h3><p>{member.specialty}</p><small>{member.days}</small></div>
              </article>
            ))}
          </div>
        </section>

        <section id="galeria" className="faro-gallery-section">
          <div className="faro-section-heading faro-gallery-heading">
            <div><p className="faro-eyebrow">EL DETALLE ESTÁ EN EL ACABADO</p><h2>Trabajo que habla.</h2></div>
            <p>Una pequeña muestra de cortes y momentos en la barbería.</p>
          </div>
          <div className="faro-gallery">
            {gallery.map((item, index) => (
              <figure className={`faro-gallery-item faro-gallery-item-${index + 1}`} key={item.image}>
                <img src={asset(`img/${item.image}-480.webp`)} srcSet={`${asset(`img/${item.image}-480.webp`)} 480w, ${asset(`img/${item.image}-960.webp`)} 960w`} sizes="(max-width: 700px) 48vw, 24vw" alt={item.alt} width="480" height="600" loading="lazy" />
                <figcaption>EL FARO <span>·</span> TRABAJO DE MUESTRA</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="faro-quote-section">
          <p className="faro-eyebrow">LO QUE SE SIENTE AL SALIR</p>
          <blockquote>“Salí con un gran corte y con ganas de volver. Justo el tipo de lugar que hacía falta en el barrio.”</blockquote>
          <p>Reseña de ejemplo <span>·</span> Cliente ficticio</p>
        </section>

        <section id="reservar" className="faro-booking-section">
          <div className="faro-booking-intro">
            <p className="faro-eyebrow">TU PRÓXIMA VISITA EMPIEZA AQUÍ</p>
            <h2>Reserva tu<br /><em>momento.</em></h2>
            <p>Elige servicio, barbero y horario. Esta reserva de prueba se queda solo en tu navegador.</p>
            <div className="faro-booking-assurance"><Icon name="check" />Sin envío de datos <span aria-hidden="true">·</span> Sin cita real</div>
          </div>
          <div className="faro-booking">
            {folio ? (
              <div className="faro-confirmation" role="status" aria-live="polite">
                <span className="faro-confirmation-icon"><Icon name="check" /></span>
                <p className="faro-eyebrow">RESERVA DE PRUEBA</p>
                <h3>Tu lugar está listo.</h3>
                <p className="faro-confirmation-folio">Folio <strong>{folio}</strong></p>
                <div className="faro-confirmation-summary">
                  <span>{service} con {selectedBarber.name}</span><strong>${selectedService.price} MXN</strong>
                  <span>{whatsappDate} · {time}</span>
                </div>
                <p className="faro-fine-print">No se envió ni guardó ningún dato; esta cita no es real.</p>
                <a className="faro-button faro-button-primary faro-confirmation-cta" href={confirmationUrl} target="_blank" rel="noreferrer">Quiero un sistema así <Icon name="arrow" /></a>
                <button className="faro-reset" onClick={resetBooking}>Hacer otra reserva de prueba</button>
              </div>
            ) : (
              <>
                <ol className="faro-steps" aria-label="Progreso de la reserva">
                  {['Servicio', 'Barbero y horario', 'Tus datos'].map((label, index) => (
                    <li key={label} aria-current={step === index + 1 ? 'step' : undefined} className={step >= index + 1 ? 'is-complete' : ''}><span>0{index + 1}</span>{label}</li>
                  ))}
                </ol>
                {step === 1 && <div className="faro-booking-step">
                  <h3>¿Qué te gustaría hacerte?</h3>
                  <div className="faro-booking-services">
                    {services.map((item) => (
                      <button key={item.name} className={`faro-booking-option${service === item.name ? ' is-selected' : ''}`} aria-pressed={service === item.name} onClick={() => setService(item.name)}>
                        <span><strong>{item.name}</strong><small>{item.duration}</small></span><strong>${item.price}</strong>
                      </button>
                    ))}
                  </div>
                  <button className="faro-button faro-button-dark faro-step-next" onClick={() => setStep(2)}>Elegir barbero y horario <Icon name="arrow" /></button>
                </div>}
                {step === 2 && <div className="faro-booking-step">
                  <h3>Elige a tu barbero</h3>
                  <fieldset className="faro-barber-options">
                    <legend className="sr">Elige a tu barbero</legend>
                    {barbers.map((member) => (
                      <label key={member.id} className={`faro-barber-option${barber === member.id ? ' is-selected' : ''}`}>
                        <input type="radio" name="barber" value={member.id} checked={barber === member.id} onChange={() => { setBarber(member.id); setTime(''); }} />
                        <span className="faro-barber-avatar" aria-hidden="true">{member.name.slice(0, 1)}</span><span><strong>{member.name}</strong><small>{member.specialty}</small></span>
                      </label>
                    ))}
                  </fieldset>
                  <label className="faro-label" htmlFor="faro-date">Día disponible</label>
                  <select id="faro-date" value={date} onChange={(event) => { setDate(event.target.value); setTime(''); }}>
                    <option value="">Elige una fecha</option>{dates.map((day) => <option key={day.value} value={day.value}>{day.label}</option>)}
                  </select>
                  <div className="faro-times-heading"><span className="faro-label">Horarios de muestra</span><small id="faro-times-help">{date ? 'Algunos turnos ya están ocupados.' : 'Elige una fecha para ver los horarios.'}</small></div>
                  <div className="faro-times">
                    {times.map((slot) => {
                      const occupied = isOccupied(slot);
                      return <button key={slot} type="button" className={`${time === slot ? 'is-selected' : ''}${occupied ? ' is-occupied' : ''}`} disabled={!date || occupied} aria-describedby="faro-times-help" onClick={() => setTime(slot)}>{slot}{occupied && <span>Ocupado</span>}</button>;
                    })}
                  </div>
                  <div className="faro-booking-actions"><button className="faro-button faro-button-outline" onClick={() => setStep(1)}>Volver</button><button className="faro-button faro-button-dark" disabled={!date || !time} onClick={() => setStep(3)}>Continuar <Icon name="arrow" /></button></div>
                </div>}
                {step === 3 && <form className="faro-booking-step" onSubmit={submit}>
                  <h3>Solo para completar la prueba</h3>
                  <p className="faro-form-note">Estos datos no se envían ni se conservan al cerrar la página.</p>
                  <label className="faro-label" htmlFor="faro-name">Nombre<input id="faro-name" name="name" autoComplete="off" required /></label>
                  <label className="faro-label" htmlFor="faro-phone">Teléfono de 10 dígitos<input id="faro-phone" name="phone" type="tel" inputMode="numeric" pattern="[0-9]{10}" title="Escribe 10 dígitos, sin espacios." autoComplete="off" required /></label>
                  <div className="faro-confirmation-summary"><span>{service} con {selectedBarber.name}</span><strong>${selectedService.price} MXN</strong><span>{whatsappDate} · {time}</span></div>
                  <div className="faro-booking-actions"><button type="button" className="faro-button faro-button-outline" onClick={() => setStep(2)}>Volver</button><button className="faro-button faro-button-dark" type="submit">Confirmar cita de prueba <Icon name="check" /></button></div>
                </form>}
              </>
            )}
          </div>
        </section>

        <section id="visitanos" className="faro-location-section">
          <div className="faro-location-copy">
            <p className="faro-eyebrow">UN LUGAR PARA VOLVER</p>
            <h2>Nos vemos<br />en el barrio.</h2>
            <p className="faro-location-lead">Guadalajara, Jalisco</p>
            <p>Ubicación ilustrativa. El negocio y la dirección son ficticios.</p>
            <div className="faro-location-hours"><span><Icon name="clock" /> Lun–Sáb</span><strong>10:00–19:00</strong></div>
            <div className="faro-location-hours"><span><Icon name="pin" /> Cómo llegar</span><strong>Mapa de muestra</strong></div>
          </div>
          <div className="faro-map" role="img" aria-label="Mapa ilustrativo de Guadalajara, Jalisco; ubicación ficticia">
            <svg viewBox="0 0 600 360" aria-hidden="true"><path d="M-20 100 130 40l90 50 140-70 80 70 180-20M-10 220l130-70 110 60 130-40 90 60 170-60M80 380l80-110 110-20 100 80 80-50 150 20M260-20l-30 130 50 100-30 170M450-10l-40 100 30 110-10 170" /><path className="faro-map-route" d="m185 296 72-66 30-112 100-48" /></svg>
            <span className="faro-map-label">GUADALAJARA <span>JALISCO · MÉXICO</span></span><span className="faro-map-pin"><Icon name="pin" /></span>
          </div>
        </section>

        <section className="faro-faq-section">
          <div><p className="faro-eyebrow">ANTES DE VENIR</p><h2>Un par de detalles.</h2></div>
          <div className="faro-faq">
            <details><summary>¿Cómo funciona el pago?</summary><p>El pago y los precios se muestran solo como ejemplo. Esta demo no procesa cobros.</p></details>
            <details><summary>¿Puedo cambiar o cancelar?</summary><p>La agenda es una simulación local. No existe una cita real que cambiar o cancelar.</p></details>
            <details><summary>¿Dónde está la barbería?</summary><p>La ubicación de Guadalajara es ilustrativa; no corresponde a un establecimiento real.</p></details>
          </div>
        </section>
      </main>

      <footer className="faro-footer">
        <a className="faro-footer-brand" href="#inicio"><span className="faro-mark" aria-hidden="true">EF</span><span>EL FARO<small>BARBERÍA DE BARRIO</small></span></a>
        <p>Negocio ficticio · Agenda y precios de muestra · Demo BuboLabs</p>
        <div><a href="https://bubolabs.dev">bubolabs.dev</a><a href="https://instagram.com/bubolabs.dev">@bubolabs.dev</a><a href={whatsappUrl} target="_blank" rel="noreferrer">WhatsApp BuboLabs</a></div>
      </footer>
      {stickyBooking && <a className="faro-sticky-book" href="#reservar">Reservar una cita <Icon name="arrow" /></a>}
    </div>
  );
}
