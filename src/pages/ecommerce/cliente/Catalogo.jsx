import React, { useState, useEffect } from "react";
import { api } from "../../../services/apiClient.js"; 
import { useNavigate, useParams } from "react-router-dom"; 


export default function CatalogoProductos() {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { id:categoryId } = useParams(); 

  useEffect(() => {
    setLoading(true);
    setError(null);

   
    let apiUrl = "/api/productos/";
    if (categoryId) {
     
      apiUrl = `/api/productos/?categoria=${categoryId}`; 
    }
    

    console.log("Cargando productos desde:", apiUrl); //solo depuracion

    api.get(apiUrl)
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
      
  }, [categoryId]); 

  function handleVerProducto(id) {
    navigate(`/producto/${id}`); 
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
    return <div className="p-8 text-center text-gray-600 dark:text-gray-400">
        {categoryId ? "No se encontraron productos en esta categoría." : "No hay productos disponibles."}
    </div>;
  }

  return (
  
    <div className="px-4 md:px-10 py-8 w-full bg-gray-100  min-h-screen"> 
      <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-10 text-center">
        Nuestro Catálogo 
      </h1>

      <div className="w-full max-w-7xl mx-auto"> 
        <div
          className="
            grid 
            grid-cols-2 
            gap-4
            md:grid-cols-[repeat(auto-fit,minmax(220px,1fr))]
            md:gap-10
          "
        >
          {productos.map((producto) => {
            const precioBase = parseFloat(producto.precio);
            const descuento = parseFloat(producto.descuento) || 0;
            const tieneDescuento = descuento > 0;
            const precioFinal = precioBase * (1 - descuento);
            const precioBaseFormateado = `Bs${precioBase.toFixed(2)}`;
            const precioFinalFormateado = `Bs${precioFinal.toFixed(2)}`;

            return (
              <div
                key={producto.id}
                className="bg-white dark:bg-gray-700 border border-gray-200 rounded-xl shadow-md hover:shadow-xl overflow-hidden flex flex-col transition-shadow duration-300 group"
              >
                <div className="overflow-hidden relative"> 
                   {tieneDescuento && (
                    //poner el descuento en rojo
                      <span className="absolute top-2 right-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full z-10">
                        -{descuento * 100}%
                      </span>
                   )}
                  <img
                    className="h-56 md:h-64 w-full object-cover transition-transform duration-300 group-hover:scale-110"
                    src={
                      producto.url_imagen_principal ||
                      "https://placehold.co/400x300/e0e0e0/909090?text=Sin+Imagen"
                    }
                    alt={`Imagen de ${producto.nombre}`}
                    onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/400x300/e0e0e0/909090?text=Error"; }}
                  />
                </div>

                <div className="p-4 md:p-5 flex flex-col flex-grow">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                    {producto.marca || "Sin Marca"}
                  </p>
                  <h3
                    className="text-base md:text-lg font-bold text-gray-800 dark:text-white truncate h-6 mb-1" 
                    title={producto.nombre}
                  >
                    {producto.nombre}
                  </h3>

                  <div className="mt-2 flex items-baseline gap-2"> 
                    <p
                      className={`font-bold text-xl md:text-2xl ${ 
                        tieneDescuento ? "text-green-600" : "text-gray-900 dark:text-white"
                      }`}
                    >
                      {precioFinalFormateado}
                    </p>
                    {tieneDescuento && (
                      <p className="text-sm md:text-md text-gray-500 dark:text-gray-400 line-through">
                        {precioBaseFormateado}
                      </p>
                    )}
                  </div>

                  <p
                    className={`text-xs md:text-sm mt-1 ${ 
                      producto.stock > 0 ? "text-green-700" : "text-red-600"
                    }`}
                  >
                    {producto.stock > 0
                      ? `${producto.stock} disponibles`
                      : "Agotado"}
                  </p>
                  
              
                  <div className="mt-auto pt-3">
                    <button
                      onClick={() => handleVerProducto(producto.id)}
                      disabled={producto.stock === 0}
                      className="w-full px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg shadow hover:bg-blue-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-400" 
                    >
                      Ver detalles
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

