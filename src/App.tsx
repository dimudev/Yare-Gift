import { useState } from 'react'
import Experience from './Experience'

export function App() {
  const [isNight, setIsNight] = useState(false)
  const [selectedObject, setSelectedObject] = useState<string | null>(null)

  const handleSelectObject = (objectName: string) => {
    setSelectedObject(objectName)
  }

  return (
    <main className="relative w-screen h-screen overflow-hidden">
      {/* 1. ESCENA 3D EN EL FONDO */}
      <Experience
        isNight={isNight}
        onSelectObject={handleSelectObject}
      />

      {/* 2. INTERFAZ FLOTANTE 2D (Botones arriba a la derecha) */}
      <div className="fixed top-5 right-5 z-10 flex gap-3">
        <button
          onClick={() => setIsNight((prev) => !prev)}
          className="px-4 py-2 rounded-xl bg-white/80 backdrop-blur-md text-slate-800 font-medium shadow-md hover:bg-white transition cursor-pointer"
        >
          {isNight ? '☀️ Modo Día' : '🌙 Modo Noche'}
        </button>
      </div>

      {/* 3. EJEMPLO DE MODAL AL HACER CLIC EN UN OBJETO (ej. monitor o póster) */}
      {selectedObject && selectedObject.toLowerCase().includes('monitor') && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h2 className="text-xl font-bold text-slate-800">
              ¡Feliz Cumpleaños! 🎉
            </h2>
            <p className="mt-2 text-slate-600">
              Aquí puedes escribir tu carta o mensaje especial cuando haga clic en el monitor.
            </p>
            <button
              onClick={() => setSelectedObject(null)}
              className="mt-4 w-full py-2 rounded-xl bg-pink-400 text-white font-semibold hover:bg-pink-500 transition cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </main>
  )
}

export default App