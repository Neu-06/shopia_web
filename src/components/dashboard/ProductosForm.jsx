import React from 'react';
import { useNavigate } from 'react-router-dom';

//este es el componente que actua como el panel de control o menú principal.
//no supe como hacerlo de la forma en la que esta haciendo vos xd
export default function ProductosDashboard({ onNavigate }) {
    const Navigate=useNavigate();
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-blue-100 flex items-center justify-center">
      <div className="container mx-auto py-8 px-4 text-center">
        <div className="bg-white rounded-2xl border-2 border-gray-200 shadow-xl p-8 md:p-12 max-w-2xl mx-auto">
          <div className="mb-6">
            <svg className="w-16 h-16 mx-auto text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
            </svg>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800">
            Gestión de Productos
          </h1>
          <p className="text-gray-600 text-lg mt-2 mb-8">
            Selecciona una acción para comenzar a administrar tu catálogo.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-6">
            
            <button 
              onClick={() => Navigate('create/')} 
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-green-500 to-cyan-500 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
            >
              Crear Nuevo Producto
            </button>
            
            <button 
              onClick={() => Navigate('edit/')} 
              className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
            >
              Editar un Producto
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

