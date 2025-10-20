import React from 'react';

export default function AuthButtons({ className = "" }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <a 
        href="/login" 
        className="px-4 py-2 rounded-lg text-blue-600 border border-blue-600 hover:bg-blue-600 hover:text-white transition-all duration-200 font-medium text-sm"
      >
        Ingresar
      </a>
      <a 
        href="/register" 
        className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-all duration-200 font-medium text-sm shadow-md hover:shadow-lg"
      >
        Registrar
      </a>
    </div>
  );
}