/* eslint-disable no-unused-vars */
import { useEffect, useState } from 'react'

export default function App() {
  const API_URL = 'http://127.0.0.1:8001/api'
  // Nota: Eliminé SERVICE_FEE_PERCENTAGE porque ya no se usa en este código

  // --- ESTADOS ---
  const [activeTab, setActiveTab] = useState('offers')
  const [loading, setLoading] = useState(false)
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
      
      if (!resRides.ok || !resReqs.ok) throw new Error("Error API")
      
      setRides(await resRides.json())
      setRequests(await resReqs.json())
    } catch (err) {
      console.error(err)
      setError("No se pudo conectar al servidor.")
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
        alert("¡Viaje Publicado! 🚗")
        setOfferForm({origin: '', destination: '', date: '', time: '', price: '', seats: 4})
        fetchData()
      } else {
        alert("Error al publicar.")
      }
    } catch (err) { alert("Error conexión") }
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
        alert("¡Solicitud Lista! 🙋‍♂️")
        setRequestForm({origin: '', destination: '', date: '', time_start: '', time_end: '', price: '', is_flexible: true})
        fetchData()
      } else {
        alert("Error al publicar.")
      }
    } catch (err) { alert("Error conexión") }
  }

  const handleConfirmBooking = async () => {
    try {
      const res = await fetch(`${API_URL}/bookings/`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ ride: selectedRide.id, seats_booked: 1 })
      })
      if (res.ok) {
        alert("¡Lugar Reservado! 🎉")
        setBookedRides([...bookedRides, selectedRide.id])
        setSelectedRide(null)
        fetchData()
      } else {
        alert("Error al reservar.")
      }
     
    } catch (err) { alert("Error conexión") }
  }

  const handleContact = () => {
    alert(`Mensaje enviado a ${selectedRequest.passenger_name} 📨`)
    setSelectedRequest(null)
  }

  const handleOfferChange = (e) => setOfferForm({...offerForm, [e.target.name]: e.target.value})
  
  const handleRequestChange = (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setRequestForm({...requestForm, [e.target.name]: val})
  }

  // --- RENDER HELPERS ---

  const renderOfferCard = (ride) => (
    <div key={ride.id} className="group glass-panel p-6 rounded-[2rem] hover:border-cyan-400 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-cyan-500/20">
        <div className="flex justify-between items-start mb-4">
            <div>
                <p className="text-xl font-bold text-white flex items-center gap-2">
                    <span className="text-cyan-400">📍</span> {ride.origin} 
                    <span className="text-slate-500">➝</span> 
                    <span className="text-cyan-400">🏁</span> {ride.destination}
                </p>
                <p className="text-sm font-bold text-slate-400 mt-2 bg-slate-900/50 inline-block px-3 py-1 rounded-full">
                    📅 {new Date(ride.departure_time).toLocaleString()}
                </p>
            </div>
            <div className="bg-cyan-500/10 px-4 py-2 rounded-2xl border border-cyan-500/20 transform rotate-2 group-hover:rotate-0 transition-transform">
                <p className="text-2xl font-black text-cyan-400">${ride.price}</p>
            </div>
        </div>
        
        <div className="mt-4 flex justify-between items-center">
            <span className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-full ${ride.available_seats > 0 ? 'bg-slate-800 text-slate-300' : 'bg-red-500/20 text-red-300'}`}>
                💺 {ride.available_seats} libres
            </span>
            
            {bookedRides.includes(ride.id) ? (
                <button className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 font-bold py-3 px-6 rounded-2xl text-sm cursor-not-allowed">
                    ¡Listo! ✅
                </button>
            ) : (
                <button 
                    onClick={() => setSelectedRide(ride)} 
                    className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white font-black py-3 px-6 rounded-2xl transition duration-300 shadow-lg shadow-cyan-500/30 active:scale-95"
                >
                    RESERVAR
                </button>
            )}
        </div>
    </div>
  )

  const renderRequestCard = (request) => (
    <div key={request.id} className="group glass-panel p-6 rounded-[2rem] hover:border-pink-500 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-pink-500/20">
        <div className="flex justify-between items-start mb-4">
            <div>
                <p className="text-xl font-bold text-white flex items-center gap-2">
                    <span className="text-pink-400">🙋‍♂️</span> {request.origin} 
                    <span className="text-slate-500">➝</span> 
                    {request.destination}
                </p>
                <div className="mt-2 flex gap-2">
                    <p className="text-xs font-bold text-slate-400 bg-slate-900/50 px-3 py-1 rounded-full">
                        📅 {new Date(request.date).toLocaleDateString()}
                    </p>
                    <p className="text-xs font-bold text-slate-400 bg-slate-900/50 px-3 py-1 rounded-full">
                        ⏰ {request.time_window_start} - {request.time_window_end}
                    </p>
                </div>
            </div>
            {request.proposed_price && (
                <div className="bg-pink-500/10 px-3 py-2 rounded-2xl border border-pink-500/20 transform -rotate-2 group-hover:rotate-0 transition-transform">
                    <p className="text-xl font-black text-pink-400">${request.proposed_price}</p>
                </div>
            )}
        </div>
        
        <div className="mt-4 flex justify-between items-center">
            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${request.is_flexible ? 'bg-emerald-900/50 text-emerald-300' : 'bg-orange-900/50 text-orange-300'}`}>
                {request.is_flexible ? 'Horario flexible' : 'Horario fijo'}
            </span>
            <button 
                onClick={() => setSelectedRequest({...request, passenger_name: "Usuario Ejemplo"})} // Simula el nombre del pasajero
                className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white font-black py-3 px-6 rounded-2xl transition duration-300 shadow-lg shadow-pink-500/30 active:scale-95"
            >
                CONTACTAR
            </button>
        </div>
    </div>
  )

  const Modal = ({ isOpen, onClose, title, children, actionText, onAction }) => {
    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4 backdrop-blur-md">
        <div className="glass-panel p-8 rounded-3xl shadow-2xl max-w-lg w-full">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">{title}</h2>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition">✕</button>
          </div>
          <div className="mb-8 text-slate-300">
            {children}
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={onClose} className="bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold py-2 px-6 rounded-lg transition">Cancelar</button>
            <button onClick={onAction} className={`font-semibold py-2 px-6 rounded-lg transition ${title.includes('Reserva') ? 'bg-indigo-600 hover:bg-indigo-700 text-white' : 'bg-emerald-600 hover:bg-emerald-700 text-white'}`}>
                {actionText}
            </button>
          </div>
        </div>
      </div>
    );
  };


  // --- RENDER ---
  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 font-sans pb-20 relative overflow-x-hidden">
      {/* INYECCIÓN DE FUENTES Y ESTILOS GLOBALES */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@400;600;700&family=Nunito:wght@400;600;700;800&display=swap');
        .font-logo { font-family: 'Fredoka', sans-serif; }
        body { font-family: 'Nunito', sans-serif; }
        .glass-panel { background: rgba(30, 41, 59, 0.6); backdrop-filter: blur(12px); border: 1px solid rgba(255, 255, 255, 0.1); }
        .glass-input { background: rgba(15, 23, 42, 0.6); border: 2px solid rgba(51, 65, 85, 0.5); color: white; transition: all 0.2s; }
        .glass-input:focus { border-color: #8b5cf6; background: rgba(15, 23, 42, 0.9); outline: none; }
        .animate-float { animation: float 3s ease-in-out infinite; }
        @keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-8px); } }
      `}</style>

      {/* BACKGROUND DECORATION */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-5%] right-[-10%] w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-[100px] animate-pulse"></div>
        <div className="absolute bottom-[-5%] left-[-10%] w-[500px] h-[500px] bg-pink-600/10 rounded-full blur-[100px]"></div>
      </div>

      {/* HEADER LOGO */}
      <header className="text-center pt-12 pb-8 px-4">
        <h1 className="text-6xl md:text-7xl font-black text-white mb-2 font-logo flex items-center justify-center gap-1 drop-shadow-lg">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">Yo</span>
          <span className="text-white">Viajo</span>
          
          {/* LOGO GOTA / MARKER ANIMADO */}
          <div className="relative w-12 h-12 flex flex-col items-center justify-center ml-1 animate-float">
             {/* Parte superior (Gota/Marker) */}
             <svg className="w-10 h-10 text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.8)]" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"></path>
             </svg>
             {/* Parte inferior (Punto del signo de admiración) */}
             <div className="w-3 h-3 bg-yellow-400 rounded-full mt-1 shadow-[0_0_10px_rgba(250,204,21,0.8)]"></div>
          </div>
        </h1>
        <p className="text-slate-400 text-lg font-bold tracking-wide">¡Tu próximo destino, más divertido!</p>
      </header>

      {/* TABS PASTILLA */}
      <div className="max-w-md mx-auto px-6 mb-10">
        <div className="bg-slate-800/80 p-2 rounded-full flex shadow-2xl border border-slate-700 backdrop-blur-sm">
          <button 
            onClick={() => setActiveTab('offers')}
            className={`flex-1 py-3 rounded-full text-sm font-black transition-all duration-300 flex items-center justify-center gap-2 ${
              activeTab === 'offers' 
                ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-lg transform scale-105' 
                : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            🚗 CONDUCTOR
          </button>
          <button 
            onClick={() => setActiveTab('requests')}
            className={`flex-1 py-3 rounded-full text-sm font-black transition-all duration-300 flex items-center justify-center gap-2 ${
              activeTab === 'requests' 
                ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg transform scale-105' 
                : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
            }`}
          >
            🙋‍♂️ PASAJERO
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid gap-10 lg:grid-cols-[380px_1fr] px-4 items-start">
        
        {/* SIDEBAR FORMULARIOS */}
        <aside className="lg:sticky lg:top-8">
          <div className="glass-panel rounded-[2rem] p-8 shadow-2xl overflow-hidden relative">
            
            {activeTab === 'offers' ? (
              <form className="space-y-4" onSubmit={handleCreateOffer}>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-white mb-1">Publicar Viaje 🚗</h2>
                  <p className="text-xs text-slate-400">Comparte tu auto y reduce gastos.</p>
                </div>
                
                <div className="space-y-3">
                  <input className="glass-input w-full rounded-xl p-3.5 text-sm" name="origin" onChange={handleOfferChange} placeholder="📍 Origen" required value={offerForm.origin}/>
                  <input className="glass-input w-full rounded-xl p-3.5 text-sm" name="destination" onChange={handleOfferChange} placeholder="🏁 Destino" required value={offerForm.destination}/>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <input className="glass-input rounded-xl p-3.5 text-sm text-slate-400" name="date" onChange={handleOfferChange} required type="date" value={offerForm.date}/>
                    <input className="glass-input rounded-xl p-3.5 text-sm text-slate-400" name="time" onChange={handleOfferChange} required type="time" value={offerForm.time}/>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <input className="glass-input rounded-xl p-3.5 text-sm" name="price" onChange={handleOfferChange} placeholder="$ Precio" required type="number" step="0.01" min="0" value={offerForm.price}/>
                    <input className="glass-input rounded-xl p-3.5 text-sm" name="seats" onChange={handleOfferChange} placeholder="Asientos" required type="number" min="1" max="8" value={offerForm.seats}/>
                  </div>
                </div>

                <button type="submit" className="w-full bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-400 hover:to-indigo-400 text-white font-black py-3 px-4 rounded-xl transition duration-300 transform hover:scale-105 shadow-xl shadow-indigo-500/50">
                  Publicar Oferta
                </button>
              </form>
            ) : (
              <form className="space-y-4" onSubmit={handleCreateRequest}>
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-white mb-1">Publicar Solicitud 🙋‍♂️</h2>
                    <p className="text-xs text-slate-400">Busca un asiento en un viaje existente.</p>
                </div>
                
                <div className="space-y-3">
                    <input className="glass-input w-full rounded-xl p-3.5 text-sm" name="origin" onChange={handleRequestChange} placeholder="📍 Origen" required value={requestForm.origin}/>
                    <input className="glass-input w-full rounded-xl p-3.5 text-sm" name="destination" onChange={handleRequestChange} placeholder="🏁 Destino" required value={requestForm.destination}/>
                    
                    <input className="glass-input w-full rounded-xl p-3.5 text-sm text-slate-400" name="date" onChange={handleRequestChange} required type="date" value={requestForm.date}/>

                    <div className="grid grid-cols-2 gap-3">
                        <input className="glass-input rounded-xl p-3.5 text-sm text-slate-400" name="time_start" onChange={handleRequestChange} required type="time" value={requestForm.time_start}/>
                        <input className="glass-input rounded-xl p-3.5 text-sm text-slate-400" name="time_end" onChange={handleRequestChange} required type="time" value={requestForm.time_end}/>
                    </div>

                    <input className="glass-input rounded-xl p-3.5 text-sm" name="price" onChange={handleRequestChange} placeholder="$ Precio propuesto (opcional)" type="number" step="0.01" min="0" value={requestForm.price}/>

                    <div className="flex items-center space-x-3 mt-3">
                        <input id="is_flexible" type="checkbox" name="is_flexible" checked={requestForm.is_flexible} onChange={handleRequestChange} className="form-checkbox h-4 w-4 text-pink-500 bg-slate-950 border-slate-700 rounded transition duration-150 ease-in-out focus:ring-pink-500"/>
                        <label htmlFor="is_flexible" className="text-sm text-slate-400">¿Es flexible el horario?</label>
                    </div>
                </div>

                <button type="submit" className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white font-black py-3 px-4 rounded-xl transition duration-300 transform hover:scale-105 shadow-xl shadow-pink-500/50">
                  Publicar Solicitud
                </button>
              </form>
            )}
          </div>
        </aside>
        
        {/* CONTENIDO PRINCIPAL */}
        <main>
          <div className="mb-6">
            <h2 className="text-3xl font-black text-white">
              {activeTab === 'offers' ? 'Viajes Disponibles' : 'Solicitudes de Pasajeros'}
            </h2>
            <p className="text-slate-500 mt-1">{activeTab === 'offers' ? rides.length : requests.length} resultados encontrados.</p>
          </div>

          {loading && <p className="text-center p-8 text-indigo-400">Cargando datos...</p>}
          {error && <p className="text-center p-8 text-red-500">{error}</p>}

          {!loading && !error && (
            <div className="space-y-4">
              {activeTab === 'offers' ? (
                rides.length > 0 ? (
                    rides.map(renderOfferCard)
                ) : (
                    <p className="text-slate-500 p-8 glass-panel rounded-2xl text-center">No hay ofertas disponibles en este momento.</p>
                )
              ) : (
                requests.length > 0 ? (
                    requests.map(renderRequestCard)
                ) : (
                    <p className="text-slate-500 p-8 glass-panel rounded-2xl text-center">No hay solicitudes disponibles en este momento.</p>
                )
              )}
            </div>
          )}
        </main>
      </div>

      {/* MODAL DE RESERVA */}
      <Modal 
        isOpen={!!selectedRide} 
        onClose={() => setSelectedRide(null)} 
        title="Confirmar Reserva"
        actionText="Confirmar Reserva"
        onAction={handleConfirmBooking}
      >
        {selectedRide && (
            <div>
                <p>Estás a punto de reservar 1 asiento en el viaje:</p>
                <p className="font-semibold mt-2 text-white">{selectedRide.origin} → {selectedRide.destination}</p>
                <p className="text-sm mt-1 mb-4 text-slate-400">{new Date(selectedRide.departure_time).toLocaleString()}</p>
                <p className="text-xl font-black mt-2 text-cyan-400">Total a pagar: ${selectedRide.price}</p>
            </div>
        )}
      </Modal>

      {/* MODAL DE CONTACTO */}
      <Modal
        isOpen={!!selectedRequest}
        onClose={() => setSelectedRequest(null)}
        title="Contactar Pasajero"
        actionText="Enviar Mensaje"
        onAction={handleContact}
      >
        {selectedRequest && (
            <div>
                <p>Estás a punto de contactar a <span className="font-semibold text-white">{selectedRequest.passenger_name}</span> sobre su solicitud:</p>
                <p className="font-semibold mt-2">{selectedRequest.origin} → {selectedRequest.destination}</p>
                <p className="text-sm mt-1 text-slate-400">Propuesta: {requests.proposed_price ? `$${requests.proposed_price}` : 'Precio no especificado'}</p>
            </div>
        )}
      </Modal>

    </div>
  )
}
