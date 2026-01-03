
import React, { useState } from 'react';

interface Props {
  onLogin: () => void;
  onGuestAccess?: () => void; // Nuevo prop para acceso visitante
}

export default function Login({ onLogin, onGuestAccess }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(false);

    // Simular un pequeño retraso de red para realismo
    setTimeout(() => {
      // Validación estricta con la nueva contraseña solicitada
      if (email.trim() === 'martinezarmando55573@gmail.com' && password === 'Bola2626') {
        localStorage.setItem('fb_clone_auth', 'true');
        onLogin();
      } else {
        setError(true);
        setLoading(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#fff] flex flex-col justify-between">
      {/* Contenido Principal */}
      <div className="flex flex-col items-center pt-20 px-4 w-full max-w-[400px] mx-auto">
        <div className="mb-12">
            <svg className="w-16 h-16 text-[#0866ff]" viewBox="0 0 36 36" fill="currentColor">
                <path d="M20.181 35.87C29.094 34.791 36 27.202 36 18c0-9.941-8.059-18-18-18S0 8.059 0 18c0 8.442 5.811 15.526 13.652 17.471l.026-.005v-13.03H10.53v-4.436h3.148v-2.956c0-4.224 2.146-6.319 6.27-6.319 1.767 0 3.321.146 3.321.146v3.708h-2.147c-1.848 0-2.428.948-2.428 2.228v3.193h4.743l-.626 4.436h-4.117v13.434z"></path>
            </svg>
        </div>

        <form onSubmit={handleLogin} className="w-full flex flex-col space-y-3">
          <input
            type="text"
            placeholder="Número de celular o correo electrónico"
            className={`w-full h-[55px] px-4 rounded-xl border ${error ? 'border-red-500' : 'border-gray-300'} bg-[#f5f6f7] focus:border-[#0866ff] focus:bg-white outline-none text-[16px] placeholder-gray-500 transition-all`}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          
          <input
            type="password"
            placeholder="Contraseña"
            className={`w-full h-[55px] px-4 rounded-xl border ${error ? 'border-red-500' : 'border-gray-300'} bg-[#f5f6f7] focus:border-[#0866ff] focus:bg-white outline-none text-[16px] placeholder-gray-500 transition-all`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          {error && (
            <div className="text-red-600 text-sm text-center py-1">
              La contraseña ingresada es incorrecta.
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0064e0] hover:bg-[#0054d6] text-white font-bold text-[16px] h-[45px] rounded-full transition active:scale-95 disabled:opacity-70 flex items-center justify-center mt-2"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              "Iniciar sesión"
            )}
          </button>
          
          <button type="button" className="text-gray-600 font-medium text-[14px] pt-3 hover:underline">
            ¿Olvidaste tu contraseña?
          </button>
        </form>

        <div className="w-full mt-auto pb-6 pt-16 flex flex-col items-center space-y-4">
            <button
                type="button"
                className="w-full border border-[#0064e0] text-[#0064e0] font-bold text-[16px] h-[45px] rounded-full transition active:scale-95 bg-transparent"
            >
                Crear cuenta nueva
            </button>
            
            {onGuestAccess && (
                <button 
                  type="button" 
                  onClick={onGuestAccess}
                  className="text-gray-400 text-xs font-semibold hover:text-gray-600"
                >
                  Modo Visitante
                </button>
            )}
        </div>
      </div>

      {/* Footer Meta */}
      <div className="py-6 flex flex-col items-center justify-center bg-white space-y-1">
        <div className="flex items-center space-x-1 text-gray-500 font-semibold text-xs">
            <span className="text-gray-400 font-normal">from</span>
        </div>
        <div className="flex items-center space-x-1">
            <svg className="w-6 h-4 text-[#0668E1]" viewBox="0 0 550 300" fill="currentColor">
               <path d="M375.2,192.4c-7.8-13.9-20.9-46.6-20.9-46.6c-20.9-42.9-46.8-59.5-79.3-59.5c-30.8,0-58.7,14-77.9,50.1l-2,3.8
	c-11.8,22.1-23.7,44.7-36.4,66.8c-12.8,22.3-27.4,36.5-47.5,36.5c-18.7,0-30.3-12.8-30.3-33.8V95.7H41.3v116.7
	c0,35.2,23.3,64.4,62.8,64.4c32.7,0,52.2-16.7,68.8-45.7l2.1-3.7c12.2-21.3,23.8-43.2,36.1-64.7c11.9-20.9,23.3-34.6,40.1-34.6
	c15.1,0,25.2,11.2,32.3,23.8c7.8,13.9,20.9,46.6,20.9,46.6c20.9,42.9,46.8,59.5,79.3,59.5c30.8,0,58.7-14,77.9-50.1l2-3.8
	c11.8-22.1,23.7-44.7,36.4-66.8c12.8-22.3,27.4-36.5,47.5-36.5c18.7,0,30.3,12.8,30.3,33.8v114h39.6V93.1
	c0-35.2-23.3-64.4-62.8-64.4c-32.7,0-52.2,16.7-68.8,45.7l-2.1,3.7c-12.2,21.3-23.8,43.2-36.1,64.7c-11.9,20.9-23.3,34.6-40.1,34.6
	C432,177.3,421.9,166.1,414.8,153.5L375.2,192.4z"/>
            </svg>
             <span className="font-bold text-[#0668E1] tracking-tight">Meta</span>
        </div>
      </div>
    </div>
  );
}
