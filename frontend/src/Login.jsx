import { useState } from 'react'
import { useAuth } from './context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const [isRegistering, setIsRegistering] = useState(false)
  const [formData, setFormData] = useState({ email: '', password: '', name: '' })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  // API URL desde variables de entorno
  const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8001/api'
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    // Validación local básica
    if (!formData.email || !formData.password) {
      setError("Por favor completa todos los campos.")
      setLoading(false)
      return
    }

    try {
      const endpoint = isRegistering ? '/register' : '/login'
      const url = `${API_URL}${endpoint}`
      
      // Preparamos los datos según si es login o registro
      const payload = isRegistering 
        ? { email: formData.email, password: formData.password, name: formData.name }
        : { email: formData.email, password: formData.password }

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || "Error en el servidor")
      }

      // Si es registro, data es el usuario creado.
      // Si es login, data contiene { access_token, user }
      const userData = isRegistering ? data : data.user
      
      // Si nos registramos, pedimos que inicie sesión
      if (isRegistering) {
         alert("¡Cuenta creada! Ahora inicia sesión.")
         setIsRegistering(false)
         setFormData({ email: formData.email, password: '', name: '' })
         setLoading(false)
      } else {
         // Login exitoso -> Guardar en contexto
         login(userData, data.access_token)
      }

    } catch (err) {
      console.error(err)
      setError(err.message === 'Failed to fetch' ? 'No hay conexión con el Backend' : err.message)
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden">
      
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@400;600;700&family=Nunito:wght@400;600;700;800&display=swap');
        .font-logo { font-family: 'Fredoka', sans-serif; }
      `}</style>

      {/* Decoración */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-indigo-500/20 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute top-[40%] -right-[10%] w-[40%] h-[40%] bg-pink-500/10 rounded-full blur-[100px]"></div>
      </div>

      <div className="bg-slate-800/60 backdrop-blur-xl border border-slate-700 p-8 rounded-3xl shadow-2xl w-full max-w-md relative z-10">
        
        <div className="text-center mb-8">
            <h1 className="text-5xl font-black text-white font-logo tracking-wide mb-2 flex justify-center items-center gap-1">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Yo</span>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-rose-500">Viajo</span>
                <span className="text-yellow-400 text-4xl transform rotate-12">!</span>
            </h1>
            <p className="text-slate-400 text-sm font-bold">
                {isRegistering ? 'Únete a la comunidad' : 'Bienvenido viajero'}
            </p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
            
            {isRegistering && (
                <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-300 ml-1 uppercase tracking-wider">Nombre</label>
                    <input 
                        className="w-full bg-slate-900/80 border border-slate-600 rounded-xl p-3 text-white focus:border-pink-500 focus:ring-1 focus:ring-pink-500 outline-none transition font-bold"
                        type="text" 
                        placeholder="Tu nombre real"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                </div>
            )}
            
            <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300 ml-1 uppercase tracking-wider">Email</label>
                <input 
                    className="w-full bg-slate-900/80 border border-slate-600 rounded-xl p-3 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition font-bold"
                    type="email" 
                    placeholder="ejemplo@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                />
            </div>

            <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300 ml-1 uppercase tracking-wider">Contraseña</label>
                <input 
                    className="w-full bg-slate-900/80 border border-slate-600 rounded-xl p-3 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition font-bold"
                    type="password" 
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                />
            </div>

            {error && (
                <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 text-center animate-bounce">
                    <p className="text-red-200 text-xs font-bold">{error}</p>
                </div>
            )}

            <button 
                className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-black py-4 rounded-xl shadow-lg shadow-indigo-500/30 transition transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                disabled={loading}
            >
                {loading ? (
                    <span className="flex items-center justify-center gap-2">Conectando...</span>
                ) : (
                    isRegistering ? 'CREAR CUENTA' : 'INICIAR SESIÓN'
                )}
            </button>
        </form>

        <div className="mt-8 text-center border-t border-slate-700/50 pt-4">
            <p className="text-slate-400 text-sm">
                {isRegistering ? '¿Ya tienes cuenta?' : '¿Aún no tienes cuenta?'}
                <button 
                    onClick={() => { setIsRegistering(!isRegistering); setError(null); }}
                    className="ml-2 text-indigo-400 font-bold hover:text-indigo-300 transition underline decoration-2 decoration-transparent hover:decoration-indigo-400"
                >
                    {isRegistering ? 'Ingresa aquí' : 'Regístrate gratis'}
                </button>
            </p>
        </div>

      </div>
    </div>
  )
}
        