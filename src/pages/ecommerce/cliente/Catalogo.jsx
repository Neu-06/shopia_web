import React, { useState, useEffect } from "react";
import { api } from "../../../services/apiClient.js"; // Descomenta esto en tu proyecto
import { useNavigate } from "react-router-dom"; // Descomenta esto en tu proyecto

export default function CatalogoProductos() {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    setError(null);

    api.get("/api/productos/")
      .then((data) => {
        setProductos(Array.isArray(data) ? data : []);
      })
      .catch((e) => {
        console.error("Error al cargar productos:", e);
        setError("No se pudieron cargar los productos. " + e.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  function handleVerProducto(id) {
    navigate(`/cliente/catalogo/producto/${id}`); 
    
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        <span className="ml-3 text-gray-600 dark:text-gray-300">Cargando Catálogo...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 m-4 bg-red-50 text-red-700 border border-red-200 rounded-lg shadow">
        <p className="font-bold">Error:</p>
        <p>{error}</p>
      </div>
    );
  }

  if (productos.length === 0) {
    return <div className="p-8 text-center text-gray-600">No se encontraron productos.</div>;
  }

  return (
    <div className="px-10 py-8 w-full">
      <h1 className="text-4xl font-bold text-white mb-10 text-center">
        Nuestro Catálogo
      </h1>

      
      <div className="w-full">
        
        
        <div
          className="
            grid 
            grid-cols-[repeat(auto-fit,minmax(220px,1fr))]
            gap-10
          "
        >
          {productos.map((producto) => {
            const precioBase = parseFloat(producto.precio);
            const descuento = parseFloat(producto.descuento) || 0;
            const tieneDescuento = descuento > 0;

            const precioFinal = precioBase * (1 - descuento);
            const precioBaseFormateado = `$${precioBase.toFixed(2)}`;
            const precioFinalFormateado = `$${precioFinal.toFixed(2)}`;

            return (
              <div
                key={producto.id}
                className="bg-white border border-gray-200 rounded-xl shadow-md hover:shadow-xl overflow-hidden flex flex-col transition-shadow duration-300 group"
              >
                <div className="overflow-hidden">
                  <img
                    className="h-64 w-full object-cover transition-transform duration-300 group-hover:scale-110"
                    src={
                      producto.url_imagen_principal ||
                      "https://placehold.co/400x300/e0e0e0/909090?text=Sin+Imagen"
                    }
                    alt={`Imagen de ${producto.nombre}`}
                  />
                </div>

                <div className="p-5 flex flex-col flex-grow">
                  <p className="text-sm text-gray-500 mb-1">
                    {producto.marca || "Sin Marca"}
                  </p>
                  <h3
                    className="text-lg font-bold text-gray-800 truncate"
                    title={producto.nombre}
                  >
                    {producto.nombre}
                  </h3>

                  <div className="mt-3 flex items-baseline gap-2">
                    <p
                      className={`font-bold text-2xl ${
                        tieneDescuento ? "text-green-600" : "text-gray-900"
                      }`}
                    >
                      {precioFinalFormateado}
                    </p>
                    {tieneDescuento && (
                      <p className="text-md text-gray-500 line-through">
                        {precioBaseFormateado}
                      </p>
                    )}
                  </div>

                  <p
                    className={`text-sm mt-2 ${
                      producto.stock > 0 ? "text-green-700" : "text-red-600"
                    }`}
                  >
                    {producto.stock > 0
                      ? `${producto.stock} disponibles`
                      : "Agotado"}
                  </p>

                  <button
                    onClick={() => handleVerProducto(producto.id)}
                    disabled={producto.stock === 0}
                    className="w-full mt-5 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow hover:bg-blue-700 transition-colors duration-200 disabled:bg-gray-400"
                  >
                    Ver detalles
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

