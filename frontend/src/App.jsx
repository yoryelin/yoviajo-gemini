import { useEffect, useState } from 'react'

export default function App() {
  const API_URL = 'http://127.0.0.1:8001/api'
  const SERVICE_FEE_PERCENTAGE = 0.10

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
          available_seats: offerForm.seats
        })
      })
      if (res.ok) {
        alert("¡Oferta publicada!")
        setOfferForm({origin: '', destination: '', date: '', time: '', price: '', seats: 4})
        fetchData()
      } else {
        alert("Error al publicar oferta.")
      }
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
          proposed_price: requestForm.price || null
        })
      })
      if (res.ok) {
        alert("¡Solicitud publicada!")
        setRequestForm({origin: '', destination: '', date: '', time_start: '', time_end: '', price: '', is_flexible: true})
        fetchData()
      } else {
        alert("Error al publicar solicitud.")
      }
    } catch (err) { alert("Error de conexión") }
  }

  const handleConfirmBooking = async () => {
    // Sin simulador de pago, reserva directa como acordamos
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

  // --- RENDER HELPERS ---

  const renderOfferCard = (ride) => (
    <div key={ride.id} className="bg-slate-900 p-6 rounded-2xl shadow-lg border border-slate-800 hover:border-indigo-500 transition duration-300">
        <div className="flex justify-between items-start">
            <div>
                <p className="text-xl font-bold text-white">{ride.origin} → {ride.destination}</p>
                <p className="text-sm text-slate-400 mt-1">{new Date(ride.departure_time).toLocaleString()}</p>
            </div>
            <p className="text-2xl font-black text-indigo-400">${ride.price}</p>
        </div>
        <div className="mt-4 flex justify-between items-center">
            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${ride.available_seats > 0 ? 'bg-indigo-900/50 text-indigo-300' : 'bg-red-900/50 text-red-300'}`}>
                {ride.available_seats} asientos disponibles
            </span>
            {bookedRides.includes(ride.id) ? (
                <button className="bg-green-700 text-white font-semibold py-2 px-5 rounded-lg text-sm" disabled>Reservado ✅</button>
            ) : (
                <button 
                    onClick={() => setSelectedRide(ride)} 
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-5 rounded-lg transition duration-300 transform hover:scale-105 shadow-md shadow-indigo-600/30 text-sm"
                >
                    Reservar
                </button>
            )}
        </div>
    </div>
  )

  const renderRequestCard = (request) => (
    <div key={request.id} className="bg-slate-900 p-6 rounded-2xl shadow-lg border border-slate-800 hover:border-emerald-500 transition duration-300">
        <div className="flex justify-between items-start">
            <div>
                <p className="text-xl font-bold text-white">{request.origin} → {request.destination}</p>
                <p className="text-sm text-slate-400 mt-1">
                    {new Date(request.date).toLocaleDateString()} | {request.time_window_start} - {request.time_window_end}
                </p>
            </div>
            {request.proposed_price && <p className="text-xl font-black text-emerald-400">${request.proposed_price}</p>}
        </div>
        <div className="mt-4 flex justify-between items-center">
            <span className={`px-3 py-1 text-xs font-semibold rounded-full ${request.is_flexible ? 'bg-emerald-900/50 text-emerald-300' : 'bg-orange-900/50 text-orange-300'}`}>
                {request.is_flexible ? 'Horario flexible' : 'Horario fijo'}
            </span>
            <button 
                onClick={() => setSelectedRequest({...request, passenger_name: "Usuario Ejemplo"})} // Simula el nombre del pasajero
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-5 rounded-lg transition duration-300 transform hover:scale-105 shadow-md shadow-emerald-600/30 text-sm"
            >
                Contactar
            </button>
        </div>
    </div>
  )

  const Modal = ({ isOpen, onClose, title, children, actionText, onAction }) => {
    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
        <div className="bg-slate-800 p-8 rounded-3xl shadow-2xl max-w-lg w-full border border-slate-700">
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
    <div className="min-h-screen bg-slate-950 p-4 md:p-8 text-slate-200 font-sans relative">
      <header className="max-w-6xl mx-auto mb-10 text-center pt-6">
        <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 mb-3 tracking-tight">
          YoViajo
        </h1>
        <p className="text-slate-400 text-lg">Tu comunidad de movilidad colaborativa.</p>
      </header>

      {/* TABS DE NAVEGACIÓN */}
      <div className="max-w-xl mx-auto px-4 mb-10">
        <div className="bg-slate-900 p-1.5 rounded-2xl border border-slate-800 flex shadow-2xl relative">
          <button 
            onClick={() => setActiveTab('offers')}
            className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all duration-300 flex items-center justify-center gap-2 ${
              activeTab === 'offers' 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25 ring-1 ring-indigo-400' 
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
            }`}
          >
            <span>🚗</span> Ofertas
          </button>
          <button 
            onClick={() => setActiveTab('requests')}
            className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all duration-300 flex items-center justify-center gap-2 ${
              activeTab === 'requests' 
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/25 ring-1 ring-emerald-400' 
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800'
            }`}
          >
            <span>🙋‍♂️</span> Solicitudes
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto grid gap-8 lg:grid-cols-[380px_1fr] px-4 items-start">
        
        {/* SIDEBAR FORMULARIOS */}
        <aside className="lg:sticky lg:top-8">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl overflow-hidden relative">
            <div className={`absolute h-1.5 left-0 top-0 w-full ${activeTab === 'offers' ? 'bg-indigo-500' : 'bg-emerald-500'}`}></div>

            {activeTab === 'offers' ? (
              <form className="space-y-4" onSubmit={handleCreateOffer}>
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-white mb-1">Publicar Viaje</h2>
                  <p className="text-xs text-slate-400">Comparte tu auto y reduce gastos.</p>
                </div>
                
                <div className="space-y-3">
                  <input className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3.5 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition" name="origin" onChange={handleOfferChange} placeholder="📍 Origen" required value={offerForm.origin}/>
                  <input className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3.5 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition" name="destination" onChange={handleOfferChange} placeholder="🏁 Destino" required value={offerForm.destination}/>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <input className="bg-slate-950 border border-slate-700 rounded-xl p-3.5 text-sm focus:border-indigo-500 outline-none text-slate-400" name="date" onChange={handleOfferChange} required type="date" value={offerForm.date}/>
                    <input className="bg-slate-950 border border-slate-700 rounded-xl p-3.5 text-sm focus:border-indigo-500 outline-none text-slate-400" name="time" onChange={handleOfferChange} required type="time" value={offerForm.time}/>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <input className="bg-slate-950 border border-slate-700 rounded-xl p-3.5 text-sm focus:border-indigo-500 outline-none" name="price" onChange={handleOfferChange} placeholder="$ Precio" required type="number" step="0.01" min="0" value={offerForm.price}/>
                    <input className="bg-slate-950 border border-slate-700 rounded-xl p-3.5 text-sm focus:border-indigo-500 outline-none" name="seats" onChange={handleOfferChange} placeholder="Asientos" required type="number" min="1" max="8" value={offerForm.seats}/>
                  </div>
                </div>

                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl transition duration-300 transform hover:scale-105 shadow-xl shadow-indigo-600/30">
                  Publicar Oferta
                </button>
              </form>
            ) : (
              <form className="space-y-4" onSubmit={handleCreateRequest}>
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-white mb-1">Publicar Solicitud</h2>
                    <p className="text-xs text-slate-400">Busca un asiento en un viaje existente.</p>
                </div>
                
                <div className="space-y-3">
                    <input className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3.5 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition" name="origin" onChange={handleRequestChange} placeholder="📍 Origen" required value={requestForm.origin}/>
                    <input className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3.5 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition" name="destination" onChange={handleRequestChange} placeholder="🏁 Destino" required value={requestForm.destination}/>
                    
                    <input className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3.5 text-sm focus:border-emerald-500 outline-none text-slate-400" name="date" onChange={handleRequestChange} required type="date" value={requestForm.date}/>

                    <div className="grid grid-cols-2 gap-3">
                        <input className="bg-slate-950 border border-slate-700 rounded-xl p-3.5 text-sm focus:border-emerald-500 outline-none text-slate-400" name="time_start" onChange={handleRequestChange} required type="time" value={requestForm.time_start}/>
                        <input className="bg-slate-950 border border-slate-700 rounded-xl p-3.5 text-sm focus:border-emerald-500 outline-none text-slate-400" name="time_end" onChange={handleRequestChange} required type="time" value={requestForm.time_end}/>
                    </div>

                    <input className="bg-slate-950 border border-slate-700 rounded-xl p-3.5 text-sm focus:border-emerald-500 outline-none" name="price" onChange={handleRequestChange} placeholder="$ Precio propuesto (opcional)" type="number" step="0.01" min="0" value={requestForm.price}/>

                    <div className="flex items-center space-x-3 mt-3">
                        <input id="is_flexible" type="checkbox" name="is_flexible" checked={requestForm.is_flexible} onChange={handleRequestChange} className="form-checkbox h-4 w-4 text-emerald-600 bg-slate-950 border-slate-700 rounded transition duration-150 ease-in-out"/>
                        <label htmlFor="is_flexible" className="text-sm text-slate-400">¿Es flexible el horario?</label>
                    </div>
                </div>

                <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl transition duration-300 transform hover:scale-105 shadow-xl shadow-emerald-600/30">
                  Publicar Solicitud
                </button>
              </form>
            )}
          </div>
        </aside>
        
        {/* CONTENIDO PRINCIPAL */}
        <main>
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-white">
              {activeTab === 'offers' ? 'Ofertas de Viaje Disponibles' : 'Solicitudes de Asiento'}
            </h2>
          </div>

          {loading && <p className="text-center p-8 text-indigo-400">Cargando datos...</p>}
          {error && <p className="text-center p-8 text-red-500">{error}</p>}

          {!loading && !error && (
            <div className="space-y-4">
              {activeTab === 'offers' ? (
                rides.length > 0 ? (
                    rides.map(renderOfferCard)
                ) : (
                    <p className="text-slate-500 p-8 bg-slate-900 rounded-2xl text-center">No hay ofertas disponibles en este momento.</p>
                )
              ) : (
                requests.length > 0 ? (
                    requests.map(renderRequestCard)
                ) : (
                    <p className="text-slate-500 p-8 bg-slate-900 rounded-2xl text-center">No hay solicitudes disponibles en este momento.</p>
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
        actionText="Confirmar Pago y Reserva"
        onAction={handleConfirmBooking}
      >
        {selectedRide && (
            <div>
                <p>Estás a punto de reservar 1 asiento en el viaje:</p>
                <p className="font-semibold mt-2">{selectedRide.origin} → {selectedRide.destination}</p>
                <p className="text-sm mt-1 mb-4">{new Date(selectedRide.departure_time).toLocaleString()}</p>
                <p className="text-lg font-bold">Precio del viaje: ${selectedRide.price}</p>
                <p className="text-sm text-slate-400">Cargo por servicio ({SERVICE_FEE_PERCENTAGE * 100}%): ${(selectedRide.price * SERVICE_FEE_PERCENTAGE).toFixed(2)}</p>
                <p className="text-xl font-black mt-2 text-indigo-400">Total a pagar: ${(selectedRide.price * (1 + SERVICE_FEE_PERCENTAGE)).toFixed(2)}</p>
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
                <p>Estás a punto de contactar a <span className="font-semibold">{selectedRequest.passenger_name}</span> sobre su solicitud:</p>
                <p className="font-semibold mt-2">{selectedRequest.origin} → {selectedRequest.destination}</p>
                <p className="text-sm mt-1 text-slate-400">Propuesta: {selectedRequest.proposed_price ? `$${selectedRequest.proposed_price}` : 'Precio no especificado'}</p>
            </div>
        )}
      </Modal>

    </div>
  )
}
