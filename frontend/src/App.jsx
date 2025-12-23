import { useEffect, useState } from 'react'

export default function App() {
  // --- ESTADOS ---
  const [rides, setRides] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  // Set para guardar IDs de viajes reservados localmente
  const [bookedRides, setBookedRides] = useState(new Set())

  // Estado del formulario
  const [formData, setFormData] = useState({
    origin: '',
    destination: '',
    date: '',
    time: '',
    price: '',
    seats: 4
  })

  const API_URL = 'http://127.0.0.1:8001/api'

  // --- 1. OBTENER VIAJES ---
  const fetchRides = async () => {
    // CORRECCIÓN: Reiniciar estados antes de la petición
    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${API_URL}/rides/`)
      if (!response.ok) throw new Error(`Error HTTP: ${response.status}`)
      
      const data = await response.json()
      setRides(data)
    } catch (err) {
      console.error("Error fetching rides:", err)
      setError("No se pudo conectar con el servidor (Puerto 8001).")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRides()
  }, [])

  // --- 2. MANEJAR RESERVA ---
  const handleBook = async (rideId) => {
    const isConfirmed = window.confirm("¿Confirmar reserva?")
    if (!isConfirmed) return

    try {
      const response = await fetch(`${API_URL}/bookings/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          ride: rideId, 
          seats_booked: 1 
        })
      })

      if (response.ok) {
        alert("¡Reserva confirmada! 🎉")
        // Actualizamos estado visual y recargamos datos
        setBookedRides(prev => new Set(prev).add(rideId))
        fetchRides()
      } else {
        // Intentamos leer el error del servidor si existe
        const errData = await response.json().catch(() => ({}))
        alert(`Error al reservar: ${JSON.stringify(errData) || 'Desconocido'}`)
      }
    } catch (err) {
      alert("Error de conexión. Verifica tu internet o el servidor.")
    }
  }

  // --- 3. CREAR VIAJE ---
  const handleCreate = async (e) => {
    e.preventDefault()
    const departureTime = `${formData.date}T${formData.time}`

    try {
      const response = await fetch(`${API_URL}/rides/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin: formData.origin,
          destination: formData.destination,
          departure_time: departureTime,
          price: formData.price,
          available_seats: formData.seats,
          driver: 1 // TODO: Implementar autenticación real para quitar hardcode
        })
      })

      if (response.ok) {
        alert("¡Viaje publicado!")
        fetchRides()
        setFormData({origin: '', destination: '', date: '', time: '', price: '', seats: 4})
      } else {
        alert("Error al crear viaje. Verifica los datos.")
      }
    } catch (err) {
      alert("Error de conexión.")
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  // --- RENDERIZADO ---
  return (
    <div className="min-h-screen bg-slate-950 p-4 md:p-8 text-slate-200 font-sans">
      
      <header className="max-w-6xl mx-auto mb-12 text-center">
        <h1 className="text-4xl md:text-5xl font-black text-white mb-3 tracking-tight">
          YoViajo <span className="text-indigo-500">App</span>
        </h1>
        <p className="text-slate-400 text-lg">Tu red de movilidad urbana.</p>
      </header>

      <div className="max-w-6xl mx-auto grid gap-8 lg:grid-cols-[380px_1fr] items-start">
        
        {/* FORMULARIO (Izquierda) */}
        <aside className="lg:sticky lg:top-8">
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <span className="text-indigo-500 font-bold text-2xl">+</span> Publicar Viaje
            </h2>
            
            <form className="space-y-4" onSubmit={handleCreate}>
              <div className="space-y-4">
                <input className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:border-indigo-500 outline-none" name="origin" onChange={handleChange} placeholder="Origen" required value={formData.origin}/>
                <input className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:border-indigo-500 outline-none" name="destination" onChange={handleChange} placeholder="Destino" required value={formData.destination}/>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <input className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:border-indigo-500 outline-none" name="date" onChange={handleChange} required type="date" value={formData.date}/>
                <input className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:border-indigo-500 outline-none" name="time" onChange={handleChange} required type="time" value={formData.time}/>
              </div>
              <div className="relative">
                <span className="absolute left-3 top-3 text-slate-500">$</span>
                <input className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 pl-7 text-white focus:border-indigo-500 outline-none" name="price" onChange={handleChange} placeholder="Precio" required type="number" value={formData.price}/>
              </div>
              <button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 rounded-xl transition shadow-lg mt-2" type="submit">
                Publicar Viaje
              </button>
            </form>
          </div>
        </aside>

        {/* LISTA (Derecha) */}
        <main className="space-y-6">
          {loading && <p className="text-center text-slate-500 animate-pulse">Cargando datos...</p>}
          
          {error && (
            <div className="bg-red-900/20 border border-red-500/30 p-4 rounded-xl text-center text-red-300">
              {error}
            </div>
          )}

          {!loading && !error && rides.length === 0 && (
             <div className="text-center py-16 bg-slate-900/50 rounded-2xl border-2 border-dashed border-slate-800">
               <p className="text-slate-400">No hay viajes disponibles.</p>
             </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-2">
            {rides.map(ride => {
              const isBooked = bookedRides.has(ride.id)
              const dateObj = new Date(ride.departure_time)

              return (
                <article className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-indigo-500/50 transition shadow-lg flex flex-col justify-between h-full" key={ride.id}>
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <div className="text-white font-bold text-lg">
                        {ride.origin} <span className="text-slate-600">➔</span> {ride.destination}
                      </div>
                      <span className="bg-slate-800 text-indigo-300 text-sm font-bold px-2 py-1 rounded border border-slate-700">
                        ${ride.price}
                      </span>
                    </div>
                    <div className="text-sm text-slate-400 space-y-2 mb-6">
                      <p>👤 {ride.driver_name}</p>
                      <p>📅 {dateObj.toLocaleDateString()}</p>
                      <p>⏰ {dateObj.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</p>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => handleBook(ride.id)}
                    disabled={isBooked}
                    className={`
                      w-full font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 text-sm
                      ${isBooked 
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 cursor-default" 
                        : "bg-slate-800 hover:bg-slate-100 hover:text-slate-900 text-slate-300 border border-slate-700"
                      }
                    `}
                  >
                    {isBooked ? (
                        <>
                            <span className="text-lg">✓</span> Reservado
                        </>
                    ) : (
                        "Reservar Lugar"
                    )}
                  </button>
                </article>
              )
            })}
          </div>
        </main>
      </div>
    </div>
  )
}