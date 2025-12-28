import { useEffect, useState } from 'react'

export default function App() {
  const API_URL = 'http://127.0.0.1:8001/api'

  // --- ESTADOS ---
  const [loading, setLoading] = useState(false)
  // eslint-disable-next-line no-unused-vars
  const [error, setError] = useState(null)
  
  const [rides, setRides] = useState([])
  const [requests, setRequests] = useState([])
  const [bookedRides, setBookedRides] = useState([]) 

  const [selectedRide, setSelectedRide] = useState(null)
  const [selectedRequest, setSelectedRequest] = useState(null)

  const [offerForm, setOfferForm] = useState({ origin: '', destination: '', date: '', time: '', price: '', seats: 4 })
  const [requestForm, setRequestForm] = useState({ origin: '', destination: '', date: '', time_start: '', time_end: '', price: '', is_flexible: true })

  // --- API ---
  const fetchData = async () => {
    setLoading(true)
    setError(null)
    try {
      const [resRides, resReqs] = await Promise.all([
        fetch(`${API_URL}/rides/`), 
        fetch(`${API_URL}/requests/`)
      ])
      
      if (!resRides.ok || !resReqs.ok) throw new Error("Error en la API")
      
      setRides(await resRides.json())
      setRequests(await resReqs.json())
    } catch (err) {
      console.error(err)
      setError("No se pudo conectar con el servidor.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  // --- HANDLERS ---
  const handleCreateOffer = async (e) => {
    e.preventDefault()
    try {
      const res = await fetch(`${API_URL}/rides/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin: offerForm.origin,
          destination: offerForm.destination,
          departure_time: `${offerForm.date}T${offerForm.time}`,
          price: offerForm.price,
          available_seats: offerForm.seats,
          driver: 1 
        })
      })
      if (res.ok) {
        alert("¡Oferta publicada!")
        setOfferForm({origin: '', destination: '', date: '', time: '', price: '', seats: 4})
        fetchData()
      } else {
        alert("Error al publicar oferta.")
      }
    // eslint-disable-next-line no-unused-vars
    } catch (err) { alert("Error de conexión") }
  }

  const handleCreateRequest = async (e) => {
    e.preventDefault()
    try {
      const res = await fetch(`${API_URL}/requests/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin: requestForm.origin,
          destination: requestForm.destination,
          date: requestForm.date,
          time_window_start: requestForm.time_start,
          time_window_end: requestForm.time_end,
          is_flexible: requestForm.is_flexible,
          proposed_price: requestForm.price || null,
          passenger: 1
        })
      })
      if (res.ok) {
        alert("¡Solicitud publicada!")
        setRequestForm({origin: '', destination: '', date: '', time_start: '', time_end: '', price: '', is_flexible: true})
        fetchData()
      } else {
        alert("Error al publicar solicitud.")
      }
    // eslint-disable-next-line no-unused-vars
    } catch (err) { alert("Error de conexión") }
  }

  const handleConfirmBooking = async () => {
    try {
      const res = await fetch(`${API_URL}/bookings/`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ ride: selectedRide.id, seats_booked: 1 })
      })
      if (res.ok) {
        alert("¡Reserva Confirmada!")
        setBookedRides([...bookedRides, selectedRide.id])
        setSelectedRide(null)
        fetchData()
      } else {
        alert("Error al reservar.")
      }
    // eslint-disable-next-line no-unused-vars
    } catch (err) { alert("Error conexión") }
  }

  const handleContact = () => {
    alert(`Mensaje enviado a ${selectedRequest.passenger_name}.`)
    setSelectedRequest(null)
  }

  const handleOfferChange = (e) => setOfferForm({...offerForm, [e.target.name]: e.target.value})
  
  const handleRequestChange = (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setRequestForm({...requestForm, [e.target.name]: val})
  }

  // --- SUB-COMPONENTES VISUALES ---
  
  const TicketCard = ({ type, data, onAction, isActionDisabled }) => {
    const isDriver = type === 'driver'
    const colorClass = isDriver ? 'border-l-4 border-l-cyan-400' : 'border-l-4 border-l-pink-500'
    const btnClass = isDriver 
        ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-900' 
        : 'bg-pink-500 hover:bg-pink-400 text-white'

    return (
        <div className={`relative bg-slate-800 rounded-xl p-4 mb-3 shadow-lg flex flex-col gap-2 ${colorClass} group hover:translate-x-1 transition-transform duration-300`}>
            {/* Muesca Decorativa */}
            <div className="absolute -right-3 top-1/2 w-6 h-6 bg-[#0f172a] rounded-full transform -translate-y-1/2 z-10"></div>
            <div className="border-r-2 border-dashed border-slate-600 absolute right-0 top-2 bottom-2 w-px"></div>

            <div className="flex justify-between items-start pr-4">
                <div>
                    <h4 className="font-black text-white text-lg flex items-center gap-1">
                        {data.origin} <span className="text-slate-500 text-xs">➜</span> {data.destination}
                    </h4>
                    <div className="text-xs text-slate-400 font-bold mt-1 flex gap-2">
                        <span className="bg-slate-900/50 px-2 py-0.5 rounded">📅 {data.dateDisplay}</span>
                        <span className="bg-slate-900/50 px-2 py-0.5 rounded">⏰ {data.timeDisplay}</span>
                    </div>
                </div>
                <div className="text-right">
                    {data.price && <span className={`block text-xl font-black ${isDriver ? 'text-cyan-400' : 'text-pink-400'}`}>${data.price}</span>}
                    <span className="text-[10px] text-slate-500 uppercase font-bold">{isDriver ? 'Por asiento' : 'Presupuesto'}</span>
                </div>
            </div>

            <div className="flex justify-between items-center pr-4 mt-1">
                <div className="flex items-center gap-2">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${isDriver ? 'bg-cyan-900/50 text-cyan-200' : 'bg-pink-900/50 text-pink-200'}`}>
                        {isDriver ? '🚗' : '🙋‍♂️'}
                    </div>
                    <span className="text-xs text-slate-300 font-bold">{data.user}</span>
                </div>
                
                <button 
                    onClick={onAction}
                    disabled={isActionDisabled}
                    className={`px-4 py-1.5 rounded-lg text-xs font-black uppercase tracking-wider transition-colors shadow-lg ${isActionDisabled ? 'bg-slate-700 text-slate-500 cursor-not-allowed' : btnClass}`}
                >
                    {isDriver ? (isActionDisabled ? 'Reservado' : 'Reservar') : 'Contactar'}
                </button>
            </div>
        </div>
    )
  }

  // --- RENDER ---
  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 font-sans p-4 relative overflow-hidden flex flex-col">
      
      {/* 1. ESTILOS GLOBALES */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@400;600;700&family=Nunito:wght@400;600;700;800&display=swap');
        .font-logo { font-family: 'Fredoka', sans-serif; }
        body { font-family: 'Nunito', sans-serif; }
        
        /* Animación OLA (Letras suben y bajan) */
        @keyframes wave {
            0%, 100% { transform: translateY(0); }
            25% { transform: translateY(-15px); }
            50% { transform: translateY(0); }
        }

        /* Animación FLOTAR (Marker) */
        .animate-float { animation: float 3s ease-in-out infinite; }
        @keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-6px); } }

        /* Animación BRILLO (Lema) */
        @keyframes shimmer {
            0% { color: #475569; text-shadow: none; }
            50% { color: #e2e8f0; text-shadow: 0 0 8px rgba(255,255,255,0.8); }
            100% { color: #475569; text-shadow: none; }
        }
        
        .custom-scroll::-webkit-scrollbar { width: 6px; }
        .custom-scroll::-webkit-scrollbar-track { background: transparent; }
        .custom-scroll::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }
      `}</style>
       {/* FONDO PLANO CALLEJERO (Minimalista Vectorial) */}
        <div className="fixed inset-0 z-0 pointer-events-none">
          <img
            src="https://images.unsplash.com/photo-1577086663218-f213df63f707?q=80&w=2000&auto=format&fit=crop"
            alt="Plano Urbano"
            className="w-full h-full object-cover opacity-10 invert brightness-150 grayscale"
          />

          {/* Degradado suave inferior para integrar */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-transparent to-transparent" />
        </div>


      {/* 2. HEADER: LOGO ANIMADO + LEMA */}
      <header className="flex-none bg-slate-900/80 backdrop-blur-md p-6 rounded-[2rem] border border-slate-800 flex flex-col md:flex-row justify-between items-center shadow-2xl z-50 mb-6 gap-6">
        
        <div className="flex flex-col md:flex-row items-center gap-8">
            {/* Título Animado Letra por Letra */}
            <h1 className="text-5xl md:text-7xl font-black font-logo tracking-wide drop-shadow-xl flex items-center gap-1">
                
                {/* Parte "Yo" (Cyan) */}
                <span className="flex">
                    {"Yo".split("").map((char, i) => (
                        <span key={i} className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 inline-block" 
                              style={{ animation: `wave 2s infinite ease-in-out`, animationDelay: `${i * 0.1}s` }}>
                            {char}
                        </span>
                    ))}
                </span>
                
                {/* Parte "Viajo" (Rosa) */}
                <span className="flex ml-1">
                    {"Viajo".split("").map((char, i) => (
                        <span key={i} className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-rose-500 inline-block"
                              style={{ animation: `wave 2s infinite ease-in-out`, animationDelay: `${(i + 2) * 0.1}s` }}>
                            {char}
                        </span>
                    ))}
                </span>

                {/* LOGO GOTA / MARKER (Punto final) */}
                <div className="relative w-12 h-12 md:w-16 md:h-16 flex flex-col items-center justify-center ml-2 mt-2 animate-float">
                    <svg className="w-full h-full text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.8)]" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"></path>
                    </svg>
                    <div className="w-3 h-3 md:w-4 md:h-4 bg-yellow-400 rounded-full mt-1 shadow-lg shadow-yellow-400/50"></div>
                </div>
            </h1>

            {/* LEMA ANIMADO (Efecto Brillo) */}
            <div className="hidden md:flex flex-col justify-center border-l-2 border-slate-700/50 pl-6 h-14">
                <div className="flex text-lg font-bold font-logo uppercase tracking-widest">
                    {"CONECTANDO PERSONAS".split("").map((char, i) => (
                        <span key={i} className="text-slate-600" style={{ animation: `shimmer 3s infinite linear`, animationDelay: `${i * 0.05}s` }}>
                            {char === ' ' ? '\u00A0' : char}
                        </span>
                    ))}
                </div>
                <div className="flex text-lg font-bold font-logo uppercase tracking-widest mt-[-4px]">
                    {"UNIENDO DESTINOS".split("").map((char, i) => (
                        <span key={i} className="text-slate-600" style={{ animation: `shimmer 3s infinite linear`, animationDelay: `${(i + 15) * 0.05}s` }}>
                            {char === ' ' ? '\u00A0' : char}
                        </span>
                    ))}
                </div>
            </div>
        </div>
        
        {/* Indicador de Estado */}
        <div className="flex items-center gap-3 bg-slate-950/50 px-4 py-2 rounded-full border border-slate-700/50 self-center md:self-auto">
             {loading && <span className="text-xs font-bold text-slate-500 animate-pulse">Sincronizando...</span>}
             <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]"></div>
        </div>
      </header>

      {/* 3. GRID 2x2 PRINCIPAL */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-4 min-h-0">
        
        {/* === COLUMNA IZQUIERDA: MUNDO CONDUCTOR === */}
        <div className="flex flex-col gap-4 h-full min-h-0">
            
            {/* 1. PUBLICAR OFERTA (FORMULARIO) */}
            <div className="flex-none bg-gradient-to-br from-slate-900 to-slate-800 border-2 border-cyan-500/20 rounded-[2rem] p-6 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none text-9xl text-cyan-500">🚗</div>
                <h2 className="text-xl font-black text-white font-logo mb-4 flex items-center gap-2">
                    <span className="text-cyan-400">1.</span> Publicar Viaje (conductor)
                </h2>
                <form className="space-y-3 relative z-10" onSubmit={handleCreateOffer}>
                    <div className="flex gap-2">
                        <input className="w-1/2 bg-slate-950/50 border border-slate-700 rounded-xl p-2.5 text-sm focus:border-cyan-500 outline-none text-white font-bold placeholder-slate-500 transition-colors" name="origin" onChange={handleOfferChange} placeholder="📍 Origen" required value={offerForm.origin}/>
                        <input className="w-1/2 bg-slate-950/50 border border-slate-700 rounded-xl p-2.5 text-sm focus:border-cyan-500 outline-none text-white font-bold placeholder-slate-500 transition-colors" name="destination" onChange={handleOfferChange} placeholder="🏁 Destino" required value={offerForm.destination}/>
                    </div>
                    <div className="flex gap-2">
                        <input className="w-1/3 bg-slate-950/50 border border-slate-700 rounded-xl p-2.5 text-sm text-slate-400 cursor-pointer hover:bg-slate-900 transition-colors" name="date" onChange={handleOfferChange} required type="date" value={offerForm.date}/>
                        <input className="w-1/3 bg-slate-950/50 border border-slate-700 rounded-xl p-2.5 text-sm text-slate-400 cursor-pointer hover:bg-slate-900 transition-colors" name="time" onChange={handleOfferChange} required type="time" value={offerForm.time}/>
                        <input className="w-1/3 bg-slate-950/50 border border-slate-700 rounded-xl p-2.5 text-sm focus:border-cyan-500 outline-none text-white font-bold placeholder-slate-500 transition-colors" name="price" onChange={handleOfferChange} placeholder="$ Precio" required type="number" value={offerForm.price}/>
                    </div>
                    <button className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-black py-2.5 rounded-xl transition shadow-lg shadow-cyan-500/20 text-sm uppercase tracking-wide transform active:scale-95">
                        Crear Oferta
                    </button>
                </form>
            </div>

            {/* 2. LISTA DE OFERTAS (SCROLLABLE) */}
            <div className="flex-1 bg-slate-900/40 border border-slate-800 rounded-[2rem] p-4 overflow-hidden flex flex-col relative">
                <div className="flex justify-between items-center mb-2 px-2">
                    <h3 className="text-sm font-bold text-cyan-400 uppercase tracking-wider">2. Ofertas Disponibles</h3>
                    <span className="bg-cyan-900/30 text-cyan-300 text-xs px-2 py-0.5 rounded font-mono">{rides.length}</span>
                </div>
                <div className="flex-1 overflow-y-auto pr-1 custom-scroll">
                    {rides.map(ride => (
                        <TicketCard 
                            key={ride.id} 
                            type="driver" 
                            data={{
                                origin: ride.origin, destination: ride.destination,
                                dateDisplay: new Date(ride.departure_time).toLocaleDateString(),
                                timeDisplay: new Date(ride.departure_time).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}),
                                price: ride.price, user: ride.driver_name || 'Conductor'
                            }}
                            onAction={() => setSelectedRide(ride)}
                            isActionDisabled={bookedRides.includes(ride.id)}
                        />
                    ))}
                    {rides.length === 0 && <p className="text-center text-slate-600 mt-10 italic">Sin viajes publicados...</p>}
                </div>
            </div>

        </div>

        {/* === COLUMNA DERECHA: MUNDO PASAJERO === */}
        <div className="flex flex-col gap-4 h-full min-h-0">
            
            {/* 3. PUBLICAR SOLICITUD (FORMULARIO) */}
            <div className="flex-none bg-gradient-to-bl from-slate-900 to-slate-800 border-2 border-pink-500/20 rounded-[2rem] p-6 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none text-9xl text-pink-500">🙋‍♂️</div>
                <h2 className="text-xl font-black text-white font-logo mb-4 flex items-center gap-2">
                    <span className="text-pink-400">3.</span> Pedir Viaje (pasajero)
                </h2>
                <form className="space-y-3 relative z-10" onSubmit={handleCreateRequest}>
                    <div className="flex gap-2">
                        <input className="w-1/2 bg-slate-950/50 border border-slate-700 rounded-xl p-2.5 text-sm focus:border-pink-500 outline-none text-white font-bold placeholder-slate-500 transition-colors" name="origin" onChange={handleRequestChange} placeholder="📍 Origen" required value={requestForm.origin}/>
                        <input className="w-1/2 bg-slate-950/50 border border-slate-700 rounded-xl p-2.5 text-sm focus:border-pink-500 outline-none text-white font-bold placeholder-slate-500 transition-colors" name="destination" onChange={handleRequestChange} placeholder="🏁 Destino" required value={requestForm.destination}/>
                    </div>
                    <div className="flex gap-2">
                        <input className="w-1/3 bg-slate-950/50 border border-slate-700 rounded-xl p-2.5 text-sm text-slate-400 cursor-pointer hover:bg-slate-900 transition-colors" name="date" onChange={handleRequestChange} required type="date" value={requestForm.date}/>
                        <div className="w-2/3 bg-slate-950/50 border border-slate-700 rounded-xl p-1 flex items-center gap-1 hover:bg-slate-900 transition-colors">
                            <input className="w-1/2 bg-transparent text-center text-xs text-white outline-none cursor-pointer" name="time_start" onChange={handleRequestChange} type="time" value={requestForm.time_start}/>
                            <span className="text-slate-500 font-bold">-</span>
                            <input className="w-1/2 bg-transparent text-center text-xs text-white outline-none cursor-pointer" name="time_end" onChange={handleRequestChange} type="time" value={requestForm.time_end}/>
                        </div>
                    </div>
                    <button className="w-full bg-pink-600 hover:bg-pink-500 text-white font-black py-2.5 rounded-xl transition shadow-lg shadow-pink-500/20 text-sm uppercase tracking-wide transform active:scale-95">
                        Solicitar Asiento
                    </button>
                </form>
            </div>

            {/* 4. LISTA DE SOLICITUDES (SCROLLABLE) */}
            <div className="flex-1 bg-slate-900/40 border border-slate-800 rounded-[2rem] p-4 overflow-hidden flex flex-col relative">
                <div className="flex justify-between items-center mb-2 px-2">
                    <h3 className="text-sm font-bold text-pink-400 uppercase tracking-wider">4. Pasajeros Buscando</h3>
                    <span className="bg-pink-900/30 text-pink-300 text-xs px-2 py-0.5 rounded font-mono">{requests.length}</span>
                </div>
                <div class="flex-1 overflow-y-auto pr-1 custom-scroll">
                    {requests.map(req => (
                        <TicketCard 
                            key={req.id} 
                            type="passenger" 
                            data={{
                                origin: req.origin, destination: req.destination,
                                dateDisplay: req.date,
                                timeDisplay: `${req.time_window_start?.slice(0,5)} - ${req.time_window_end?.slice(0,5)}`,
                                price: req.proposed_price, user: req.passenger_name || 'Pasajero'
                            }}
                            onAction={() => setSelectedRequest(req)}
                        />
                    ))}
                    {requests.length === 0 && <p className="text-center text-slate-600 mt-10 italic">Nadie busca viaje hoy...</p>}
                </div>
            </div>

        </div>
      </div>

      {/* --- MODAL DE RESERVA --- */}
      {selectedRide && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-50">
          <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-sm" onClick={() => setSelectedRide(null)}></div>
          <div className="bg-slate-800 border-2 border-indigo-500 rounded-[2.5rem] p-8 w-full max-w-sm shadow-2xl relative z-10 animate-float">
            <h3 className="font-black text-white text-2xl text-center mb-2 font-logo">Confirmar Reserva</h3>
            <p className="text-slate-400 text-center mb-6 text-sm font-bold">¿Te sumas al viaje?</p>
            <div className="bg-slate-900 p-5 rounded-2xl mb-6 border border-slate-700">
              <p className="text-center text-white text-sm font-bold mb-2">{selectedRide.origin} ➜ {selectedRide.destination}</p>
              <p className="text-center text-indigo-400 text-3xl font-black">${selectedRide.price}</p>
            </div>
            <div className="flex gap-3">
              <button className="flex-1 bg-slate-700 text-white font-bold py-3 rounded-xl hover:bg-slate-600 transition text-sm" onClick={() => setSelectedRide(null)}>Cancelar</button>
              <button className="flex-1 bg-indigo-500 text-white font-bold py-3 rounded-xl hover:bg-indigo-600 shadow-lg shadow-indigo-500/30 transition text-sm transform active:scale-95" onClick={handleConfirmBooking}>¡Vamos!</button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL DE CONTACTO --- */}
      {selectedRequest && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-50">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={() => setSelectedRequest(null)}></div>
          <div className="bg-slate-800 border-2 border-pink-500 rounded-[2.5rem] p-8 w-full max-w-sm shadow-2xl relative z-10">
            <div className="text-center mb-6">
                <h3 className="font-black text-white text-2xl font-logo mb-1">Enviar Mensaje</h3>
                <p classname="text-slate-400 text-xs font-bold uppercase">Para: <span className="text-pink-400">{selectedRequest.passenger_name}</span></p>
            </div>
            <textarea 
                className="w-full bg-slate-900 border-2 border-slate-700 rounded-2xl p-4 text-white text-sm font-bold mb-6 h-32 focus:border-pink-500 outline-none resize-none placeholder-slate-600 transition" 
                placeholder="Hola, te puedo llevar..."
            />
            <div className="flex gap-3">
              <button className="flex-1 bg-slate-700 text-white font-bold py-3 rounded-xl hover:bg-slate-600 transition text-sm" onClick={() => setSelectedRequest(null)}>Cancelar</button>
              <button className="flex-1 bg-pink-500 text-white font-bold py-3 rounded-xl hover:bg-pink-600 shadow-lg shadow-pink-500/30 transition text-sm transform active:scale-95" onClick={handleContact}>ENVIAR</button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
