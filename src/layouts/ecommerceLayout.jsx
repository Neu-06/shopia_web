import { useState } from "react";
import Header from "../components/ecommerce/header";
import CarritoSidebar from "../components/ecommerce/carrito";
import CommandBot from "../components/ecommerce/commandBot";
import { Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

function MainLayout() {
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const [reloadCart, setReloadCart] = useState(0);
  const { isAuthenticated, isClient } = useAuth();
  const location = useLocation();

  // Obtener productoId si estamos en la página de producto
  const productoId = location.pathname.startsWith('/producto/') 
    ? location.pathname.split('/')[2] 
    : null;

  return (
    <>
      <Header
        carritoAbierto={carritoAbierto}
        setCarritoAbierto={setCarritoAbierto}
        reloadCart={reloadCart}
      />
      <main className="p-4">
        <Outlet />
      </main>
      <CarritoSidebar
        isOpen={carritoAbierto}
        onClose={() => setCarritoAbierto(false)}
        onCartChange={() => setReloadCart((r) => r + 1)}
      />
      
      {/* Bot de comandos solo para clientes autenticados */}
      {isAuthenticated && isClient() && (
        <CommandBot productoId={productoId} />
      )}
    </>
  );
}

export default MainLayout;