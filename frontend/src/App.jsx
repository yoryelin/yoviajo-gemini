import { useEffect, useState } from 'react'
import { useAuth } from './context/AuthContext'
import ProfileModal from './components/ProfileModal' // [NEW]

// ==========================================
// 1. COMPONENTES UI (TARJETA)
// ==========================================
const TicketCard = ({ data, isDriver, onReserve, user, authFetch, API_URL }) => {
  const borderClass = isDriver ? 'border-cyan-500 shadow-cyan-500/10' : 'border-pink-500 shadow-pink-500/10'
  const btnClass = isDriver ? 'bg-cyan-600 hover:bg-cyan-500' : 'bg-pink-600 hover:bg-pink-500'

  // Formateo inteligente de Fecha y Hora
  const formatDateTime = () => {
    if (isDriver) {
      // Para Conductor: Mostrar fecha y hora de salida
      if (!data.departure_time) return { date: data.date || 'Pendiente', time: '' }
      const dt = new Date(data.departure_time)
      return {
        date: dt.toLocaleDateString(),
        time: dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    } else {
      // Para Pasajero: Mostrar fecha y rango horario
      return {
        date: data.date || 'Pendiente',
        time: (data.time_window_start && data.time_window_end)
          ? `${data.time_window_start.slice(0, 5)} - ${data.time_window_end.slice(0, 5)}`
          : ''
      }
    }
  }

  const { date: displayDate, time: displayTime } = formatDateTime()

  // Función para abrir Maps (Geolocalización - Corazón del sistema!)
  const openMaps = (e) => {
    e.stopPropagation()
    if (data.maps_url) {
      window.open(data.maps_url, '_blank', 'noopener,noreferrer')
    } else {
      // Fallback: generar URL básica si no hay maps_url
      const origin = encodeURIComponent(data.origin)
      const destination = encodeURIComponent(data.destination)
      const fallbackUrl = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}&travelmode=driving`
      window.open(fallbackUrl, '_blank', 'noopener,noreferrer')
    }
  }

  // Función para reservar (con geolocalización integrada)
  const handleReserve = async () => {
    if (!isDriver && user && authFetch && API_URL) {
      try {
        const response = await authFetch(`${API_URL}/bookings/`, {
          method: 'POST',
          body: JSON.stringify({
            ride_id: data.id,
            seats_booked: 1
          })
        })

        if (response.ok) {
          const booking = await response.json()
          const total = data.price * 1
          alert(`✅ ¡Reserva realizada!\n\nViaje: ${data.origin} → ${data.destination}\nTotal: $${total}\n\n📍 Haz clic en "Ver Ruta" para ver la ruta en Maps con geolocalización.`)
          if (onReserve) onReserve()
        } else {
          const error = await response.json()
          // Manejo robusto de errores de DRF (pueden ser arrays o strings)
          let errorMsg = 'Error al realizar la reserva'
          if (error.detail) errorMsg = error.detail
          else if (Array.isArray(error)) errorMsg = error[0]
          else if (typeof error === 'object') {
            // Si es objeto, tomamos el primer valor (ej: non_field_errors)
            const vals = Object.values(error)
            if (vals.length > 0) errorMsg = Array.isArray(vals[0]) ? vals[0][0] : vals[0]
          }
          alert(`❌ ${errorMsg}`)
        }
      } catch (e) {
        alert('❌ Error de conexión')
      }
    } else if (!user) {
      alert('⚠️ Debes iniciar sesión para reservar')
    }
  }

  return (
    <div className={`relative mb-4 p-5 rounded-2xl bg-slate-900 border-l-4 shadow-lg transition-transform hover:translate-x-1 duration-300 ${borderClass}`}>
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h4 className="font-bold text-white text-lg flex items-center gap-2">
            {data.origin}
            <span className="text-slate-600 text-sm">➜</span>
            {data.destination}
          </h4>
          <div className="mt-1 inline-flex items-center gap-2 bg-slate-950/50 px-2 py-1 rounded border border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">📅 {displayDate}</span>
          </div>
          {displayTime && (
            <div className="mt-1 ml-2 inline-flex items-center gap-2 bg-slate-950/50 px-2 py-1 rounded border border-slate-800">
              <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider">⏰ {displayTime}</span>
            </div>
          )}
        </div>
        <div className="text-right ml-4">
          {data.price && <span className="text-2xl font-black text-white tracking-tighter">${data.price}</span>}
        </div>
      </div>

      <div className="border-t border-slate-800 pt-3 mt-3">
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">{isDriver ? '🚗' : '🙋‍♂️'}</span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              ID: {isDriver ? data.driver_id : data.passenger_id}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={openMaps}
            className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-bold py-2 px-3 rounded-lg text-[10px] uppercase tracking-widest shadow-lg transition-all active:scale-95 flex items-center justify-center gap-1"
            title="Abrir ruta en Google Maps"
          >
            <span>🗺️</span>
            <span>Ver Ruta</span>
          </button>
          <button
            onClick={isDriver ? () => alert("Ver detalles del viaje") : handleReserve}
            className={`flex-1 px-4 py-2 rounded-lg text-white text-[10px] font-bold uppercase tracking-widest shadow-lg transition-all active:scale-95 ${btnClass} ${!user && !isDriver ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={!user && !isDriver}
          >
            {isDriver ? 'Gestionar' : user ? 'Reservar' : 'Inicia sesión'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ==========================================
// 2. APP PRINCIPAL
// ==========================================
export default function App() {
  const { user, logout } = useAuth()
  const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

  // Datos y Estados
  const [rides, setRides] = useState([])
  const [requests, setRequests] = useState([])

  const [offer, setOffer] = useState({ origin: '', destination: '', date: '', time_start: '08:00', time_end: '10:00', price: '' })
  const [reqData, setReqData] = useState({ origin: '', destination: '', date: '', time_start: '08:00', time_end: '20:00', price: '' })
  const [showProfileModal, setShowProfileModal] = useState(false) // [NEW]

  // Función para hacer fetch autenticado
  const authFetch = async (url, options = {}) => {
    const token = localStorage.getItem('token')
    return fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Token ${token}`,
        ...options.headers,
      },
    })
  }

  const fetchData = async () => {
    try {
      const [r1, r2] = await Promise.all([
        fetch(`${API_URL}/rides/`),
        fetch(`${API_URL}/requests/`)
      ])
      if (r1.ok) setRides(await r1.json())
      if (r2.ok) setRequests(await r2.json())
    } catch (e) {
      console.error(e)
    }
  }

  useEffect(() => {
    if (user) {
      fetchData()
    }
  }, [user])

  // --- ANIMACIONES CSS (Inyectadas) ---
  const styles = `
    @keyframes wave {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-6px); }
    }
    /* Animación de ola letra por letra */
    .animate-wave { animation: wave 2s ease-in-out infinite; }
    
    @keyframes bounce-pin {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-10px); }
    }
    .animate-bounce-pin { animation: bounce-pin 2s ease-in-out infinite; }

    @keyframes shimmer {
      from { background-position: 0% 0%; }
      to { background-position: -200% 0%; }
    }
    .animate-shimmer { animation: shimmer 3s linear infinite; }
  `

  // Handlers
  const handlePublishRide = async (e) => {
    e.preventDefault()
    try {
      const response = await authFetch(`${API_URL}/rides/`, {
        method: 'POST',
        body: JSON.stringify({
          ...offer,
          departure_time: `${offer.date}T${offer.time_start}`,
          price: parseInt(offer.price),
          available_seats: 4
        })
      })

      if (response.ok) {
        alert("¡Publicado!")
        setOffer({ origin: '', destination: '', date: '', price: '' })
        fetchData()
      } else {
        const error = await response.json()
        alert(error.detail || "Error al publicar")
      }
    } catch (e) {
      alert("Error de conexión")
    }
  }

  const handlePublishReq = async (e) => {
    e.preventDefault()
    try {
      const response = await authFetch(`${API_URL}/requests/`, {
        method: 'POST',
        body: JSON.stringify({
          ...reqData,
          ...reqData,
          proposed_price: parseInt(reqData.price),
          time_window_start: reqData.time_start,
          time_window_end: reqData.time_end
        })
      })

      if (response.ok) {
        alert("¡Solicitado!")
        setReqData({ origin: '', destination: '', date: '', price: '' })
        fetchData()
      } else {
        const error = await response.json()
        alert(error.detail || "Error al solicitar")
      }
    } catch (e) {
      alert("Error de conexión")
    }
  }

  const handleOfferChange = (e) => setOffer({ ...offer, [e.target.name]: e.target.value })
  const handleReqChange = (e) => setReqData({ ...reqData, [e.target.name]: e.target.value })

  // Base para letras
  const letterBase = "inline-block text-transparent bg-clip-text bg-gradient-to-b animate-wave"

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-200 selection:bg-cyan-500 selection:text-white overflow-x-hidden">
      <style>{styles}</style>

      {/* --- HERO HEADER: BANNER CONTINUO --- */}
      <header className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-xl border-b border-slate-800 shadow-2xl py-4">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">

          {/* BLOQUE IZQUIERDO: MARCA + LEMA */}
          <div className="flex items-center gap-6">

            {/* 1. LOGO ANIMADO */}
            <div className="flex items-baseline select-none filter drop-shadow-lg">
              <h1 className="text-4xl md:text-5xl font-black flex tracking-tighter">
                {/* YO (Cyan) */}
                <div className="flex">
                  {['Y', 'o'].map((char, i) => (
                    <span
                      key={i}
                      className="inline-block text-transparent bg-clip-text bg-gradient-to-b from-cyan-300 to-cyan-600 animate-wave"
                      style={{ animationDelay: `${i * 0.1}s` }}
                    >
                      {char}
                    </span>
                  ))}
                </div>
                {/* VIAJO (Pink) */}
                <div className="flex ml-0.5">
                  {['V', 'i', 'a', 'j', 'o'].map((char, i) => (
                    <span
                      key={i}
                      className="inline-block text-transparent bg-clip-text bg-gradient-to-b from-pink-300 to-pink-600 animate-wave"
                      style={{ animationDelay: `${(i + 2) * 0.1}s` }}
                    >
                      {char}
                    </span>
                  ))}
                </div>
              </h1>

              {/* PIN ANIMADO */}
              <div className="ml-1 relative animate-bounce-pin group">
                <span className="text-yellow-400 text-4xl md:text-5xl drop-shadow-[0_0_10px_rgba(250,204,21,0.8)] relative z-10 font-black">!</span>
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-3 h-1 bg-black/50 rounded-full blur-[1px] animate-pulse"></span>
              </div>
            </div>

            {/* SEPARADOR VERTICAL (Solo Desktop) */}
            <div className="hidden md:block h-10 w-px bg-gradient-to-b from-transparent via-slate-700 to-transparent"></div>

            {/* 2. LEMA (SHIMMER) */}
            <div className="hidden md:flex flex-col justify-center leading-tight">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-500 animate-shimmer bg-[linear-gradient(110deg,#475569,45%,#e2e8f0,55%,#475569)] bg-[length:200%_100%] bg-clip-text text-transparent">
                Conectando Personas
              </p>
              <p
                className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-500 animate-shimmer bg-[linear-gradient(110deg,#475569,45%,#e2e8f0,55%,#475569)] bg-[length:200%_100%] bg-clip-text text-transparent"
                style={{ animationDelay: '1.5s' }}
              >
                Uniendo Destinos
              </p>
            </div>

          </div>

          {/* BLOQUE DERECHO: USUARIO */}
          <div className="flex items-center gap-3 bg-slate-900/50 border border-slate-700/50 px-4 py-1.5 rounded-full hover:border-slate-600 transition cursor-default group">
            {/* User Profile */}
            <div
              className="flex items-center space-x-3 bg-slate-800/50 hover:bg-slate-700/50 p-2 rounded-xl border border-slate-700/50 transition cursor-pointer"
              onClick={() => { console.log('Avatar Clicked!'); setShowProfileModal(true) }} // [DEBUG]
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 p-[2px]">
                <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center overflow-hidden">
                  {user.profile?.avatar_url ? (
                    <img src={user.profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-lg font-bold text-white uppercase">{user.username[0]}</span>
                  )}
                </div>
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-bold text-white">{user.name || user.username}</p>
                <p className="text-xs text-cyan-400 font-medium">Nivel 1</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="ml-2 px-3 py-1 text-[10px] font-bold text-slate-400 hover:text-red-400 transition uppercase tracking-wider"
              title="Cerrar sesión"
            >
              Salir
            </button>
          </div>

        </div>
      </header>


      {/* ==============================================
          MAIN CONTENT
      =============================================== */}
      <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-8 py-10 pb-20">

        {/* COLUMNA CONDUCTOR */}
        <section className="space-y-6">
          <div className="bg-slate-900 border border-cyan-500/20 p-6 rounded-3xl relative overflow-hidden shadow-2xl">
            <h2 className="relative text-xl font-black text-white mb-6 flex items-center gap-2">
              <span className="text-cyan-400 text-2xl">🚗</span> Publicar Oferta
            </h2>
            <form className="relative space-y-4" onSubmit={handlePublishRide}>
              <div className="flex gap-3">
                <input className="w-1/2 bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm focus:border-cyan-500 outline-none text-white transition placeholder-slate-600" name="origin" onChange={handleOfferChange} placeholder="📍 Origen" required value={offer.origin} />
                <input className="w-1/2 bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm focus:border-cyan-500 outline-none text-white transition placeholder-slate-600" name="destination" onChange={handleOfferChange} placeholder="🏁 Destino" required value={offer.destination} />
              </div>
              <div className="flex gap-3">
                <input className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm focus:border-cyan-500 outline-none text-slate-300 transition" name="date" onChange={handleOfferChange} required type="date" value={offer.date} />
              </div>
              <div className="flex gap-3">
                <div className="w-1/2 relative">
                  <label className="absolute -top-2 left-2 text-[10px] bg-slate-900 px-1 text-cyan-400 font-bold">DESDE</label>
                  <input className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm focus:border-cyan-500 outline-none text-slate-300 transition" name="time_start" onChange={handleOfferChange} required type="time" value={offer.time_start} />
                </div>
                <div className="w-1/2 relative">
                  <label className="absolute -top-2 left-2 text-[10px] bg-slate-900 px-1 text-cyan-400 font-bold">HASTA</label>
                  <input className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm focus:border-cyan-500 outline-none text-slate-300 transition" name="time_end" onChange={handleOfferChange} required type="time" value={offer.time_end} />
                </div>
              </div>
              <div className="flex gap-3">
                <input className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm focus:border-cyan-500 outline-none text-white transition placeholder-slate-600" name="price" onChange={handleOfferChange} placeholder="$ Precio" required type="number" value={offer.price} />
              </div>
              <button className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-black py-3 rounded-xl shadow-lg shadow-cyan-900/20 transition transform active:scale-[0.98] text-sm uppercase tracking-widest">
                PUBLICAR VIAJE
              </button>
            </form>
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 pl-2">Ofertas Recientes</h3>
            {rides.map(r => <TicketCard key={r.id} data={r} isDriver={true} user={user} authFetch={authFetch} API_URL={API_URL} onReserve={fetchData} />)}
          </div>
        </section>

        {/* COLUMNA PASAJERO */}
        <section className="space-y-6">
          <div className="bg-slate-900 border border-pink-500/20 p-6 rounded-3xl relative overflow-hidden shadow-2xl">
            <h2 className="relative text-xl font-black text-white mb-6 flex items-center gap-2">
              <span className="text-pink-400 text-2xl">🙋‍♂️</span> Pedir Viaje
            </h2>
            <form className="relative space-y-4" onSubmit={handlePublishReq}>
              <div className="flex gap-3">
                <input className="w-1/2 bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm focus:border-pink-500 outline-none text-white transition placeholder-slate-600" name="origin" onChange={handleReqChange} placeholder="📍 Origen" required value={reqData.origin} />
                <input className="w-1/2 bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm focus:border-pink-500 outline-none text-white transition placeholder-slate-600" name="destination" onChange={handleReqChange} placeholder="🏁 Destino" required value={reqData.destination} />
              </div>
              <div className="flex gap-3">
                <input className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm focus:border-pink-500 outline-none text-slate-300 transition" name="date" onChange={handleReqChange} required type="date" value={reqData.date} />
              </div>
              <div className="flex gap-3">
                <div className="w-1/2 relative">
                  <label className="absolute -top-2 left-2 text-[10px] bg-slate-900 px-1 text-pink-400 font-bold">DESDE</label>
                  <input className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm focus:border-pink-500 outline-none text-slate-300 transition" name="time_start" onChange={handleReqChange} required type="time" value={reqData.time_start} />
                </div>
                <div className="w-1/2 relative">
                  <label className="absolute -top-2 left-2 text-[10px] bg-slate-900 px-1 text-pink-400 font-bold">HASTA</label>
                  <input className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm focus:border-pink-500 outline-none text-slate-300 transition" name="time_end" onChange={handleReqChange} required type="time" value={reqData.time_end} />
                </div>
              </div>
              <div className="flex gap-3">
                <input className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm focus:border-pink-500 outline-none text-white transition placeholder-slate-600" name="price" onChange={handleReqChange} placeholder="$ Oferta (Opcional)" type="number" value={reqData.price} />
              </div>
              <button className="w-full bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white font-black py-3 rounded-xl shadow-lg shadow-pink-900/20 transition transform active:scale-[0.98] text-sm uppercase tracking-widest">
                SOLICITAR ASIENTO
              </button>
            </form>
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 pl-2">Solicitudes Recientes</h3>
            {requests.map(r => <TicketCard key={r.id} data={r} isDriver={false} user={user} authFetch={authFetch} API_URL={API_URL} onReserve={fetchData} />)}
          </div>
        </section>

      </div>
      <ProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        user={user}
        API_URL={API_URL}
        authFetch={authFetch}
        onUpdate={(updatedUser) => setUser(updatedUser)}
      />

    </div>
  )
}
