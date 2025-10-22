import { useState, useEffect } from "react";

// --- Componentes Reutilizables (integrados para evitar errores de importación) ---

// Componente para un campo de formulario genérico
function Field({ label, required, error, description, children }) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-bold text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {description && (
        <p className="text-xs text-gray-500 -mt-1">{description}</p>
      )}
      {children}
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}

// Componente del formulario de producto ("tonto")
function ProductoForm({
  initialProducto = null,
  categorias = [],
  onSubmit,
  onCancel,
  loading = false
}) {
  const editMode = !!initialProducto;
  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    precio: "",
    stock: "",
    categoria: "",
    url_imagen_principal: ""
  });
  const [touched, setTouched] = useState({});

  useEffect(() => {
    if (initialProducto) {
      setForm({
        nombre: initialProducto.nombre || "",
        descripcion: initialProducto.descripcion || "",
        precio: initialProducto.precio || "",
        stock: initialProducto.stock || "",
        categoria: initialProducto.categoria?.id || initialProducto.categoria || "",
        url_imagen_principal: initialProducto.url_imagen_principal || ""
      });
    } else {
      setForm({
        nombre: "",
        descripcion: "",
        precio: "",
        stock: "",
        categoria: "",
        url_imagen_principal: ""
      });
    }
  }, [initialProducto]);

  function setField(name, value) {
    setForm(f => ({ ...f, [name]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    setTouched({
      nombre: true,
      descripcion: true,
      precio: true,
      stock: true,
      categoria: true,
    });
    
    if (!form.nombre || !form.descripcion || !form.precio || !form.stock || !form.categoria) {
      return;
    }
    
    const payload = {
      ...form,
      precio: parseFloat(form.precio),
      stock: parseInt(form.stock, 10),
    };

    onSubmit(payload);
  }

  const invalid = {
    nombre: touched.nombre && !form.nombre,
    descripcion: touched.descripcion && !form.descripcion,
    precio: touched.precio && (isNaN(parseFloat(form.precio)) || parseFloat(form.precio) <= 0),
    stock: touched.stock && (isNaN(parseInt(form.stock, 10)) || parseInt(form.stock, 10) < 0),
    categoria: touched.categoria && !form.categoria,
  };
  
  const formId = "producto-form";

  return (
    <div className="bg-white rounded-2xl border-2 border-gray-200 shadow-xl overflow-hidden">
      <div className="p-8 md:p-10">
        <form id={formId} onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-10 gap-y-8">
            <div className="space-y-6">
              <div className="border-l-4 border-purple-500 pl-6 py-2">
                <h3 className="text-xl font-bold text-gray-800">Información del Producto</h3>
                <p className="text-gray-600">Datos principales y descripción.</p>
              </div>
              <Field label="Nombre del Producto" required error={invalid.nombre && "El nombre es obligatorio"}>
                <input value={form.nombre} onChange={e => setField("nombre", e.target.value)} onBlur={() => setTouched(t => ({ ...t, nombre: true }))} disabled={loading} className={`w-full p-2 border rounded ${invalid.nombre ? "border-red-500" : "border-gray-300"}`} placeholder="Ej: Camiseta de Algodón" />
              </Field>
              <Field label="Descripción" required error={invalid.descripcion && "La descripción es obligatoria"}>
                <textarea value={form.descripcion} onChange={e => setField("descripcion", e.target.value)} onBlur={() => setTouched(t => ({ ...t, descripcion: true }))} disabled={loading} rows={4} className={`w-full p-2 border rounded ${invalid.descripcion ? "border-red-500" : "border-gray-300"}`} placeholder="Describe el producto..." />
              </Field>
              <Field label="Categoría" required error={invalid.categoria && "Debes seleccionar una categoría"}>
                <select value={form.categoria} onChange={e => setField("categoria", e.target.value)} onBlur={() => setTouched(t => ({ ...t, categoria: true }))} disabled={loading || categorias.length === 0} className={`w-full p-2 border rounded ${invalid.categoria ? "border-red-500" : "border-gray-300"}`} >
                  <option value="" disabled>-- Seleccione una categoría --</option>
                  {categorias.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="space-y-6">
              <div className="border-l-4 border-cyan-500 pl-6 py-2">
                  <h3 className="text-xl font-bold text-gray-800">Detalles y Stock</h3>
                  <p className="text-gray-600">Precio, inventario e imagen.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Field label="Precio" required error={invalid.precio && "El precio debe ser un número positivo"}>
                      <input type="number" step="0.01" min="0" value={form.precio} onChange={e => setField("precio", e.target.value)} onBlur={() => setTouched(t => ({ ...t, precio: true }))} disabled={loading} className={`w-full p-2 border rounded ${invalid.precio ? "border-red-500" : "border-gray-300"}`} placeholder="Ej: 19.99" />
                  </Field>
                  <Field label="Stock" required error={invalid.stock && "El stock debe ser 0 o mayor"}>
                      <input type="number" min="0" value={form.stock} onChange={e => setField("stock", e.target.value)} onBlur={() => setTouched(t => ({ ...t, stock: true }))} disabled={loading} className={`w-full p-2 border rounded ${invalid.stock ? "border-red-500" : "border-gray-300"}`} placeholder="Ej: 50" />
                  </Field>
              </div>
              <Field label="URL de la Imagen Principal" description="Pega el enlace a la imagen principal del producto.">
                  <input type="url" value={form.url_imagen_principal} onChange={e => setField("url_imagen_principal", e.target.value)} disabled={loading} className="w-full p-2 border rounded border-gray-300" placeholder="https://ejemplo.com/imagen.jpg" />
              </Field>
            </div>
          </div>
        </form>
      </div>
      <div className="bg-gray-50 px-8 md:px-10 py-6 border-t-2 border-gray-200 flex justify-end gap-4">
        <button type="button" onClick={onCancel} disabled={loading} className="px-8 py-3 text-gray-700 bg-white border-2 border-gray-300 rounded-xl font-semibold hover:bg-gray-100 transition-all shadow-md">
          Cancelar
        </button>
        <button type="submit" form={formId} disabled={loading} className="px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-indigo-700 transition-all shadow-lg flex items-center gap-2">
          {loading && <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
          {loading ? "Guardando..." : "Actualizar Producto"}
        </button>
      </div>
    </div>
  );
}


// --- Componente de Página (Lógica y datos) ---
export default function ProductoEditPage() {
  const [initialProducto, setInitialProducto] = useState(null);
  const [categorias, setCategorias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState('edit'); // Simula la navegación

  // 1. Simula la llamada a la API para obtener los datos existentes
  useEffect(() => {
    setError("");
    setLoading(true);
    const timer = setTimeout(() => {
        // Datos de ejemplo que tu API podría devolver
        const mockCategorias = [
            { id: 1, nombre: 'Ropa' },
            { id: 2, nombre: 'Electrónica' },
            { id: 3, nombre: 'Hogar' },
        ];
        const mockProducto = {
            id: 42,
            nombre: 'Teclado Mecánico RGB',
            descripcion: 'Teclado para gaming con switches personalizables y retroiluminación RGB.',
            precio: '89.99',
            stock: '120',
            categoria: 2, // Corresponde a 'Electrónica'
            url_imagen_principal: 'https://placehold.co/600x400/333333/FFFFFF?text=Teclado'
        };
        
        setCategorias(mockCategorias);
        setInitialProducto(mockProducto); // Carga los datos del producto en el estado
        setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  // 2. Simula el envío del formulario a la API para actualizar
  function handleSubmit(data) {
    setLoading(true);
    setError(""); 
    
    const payload = {
        ...data,
        categoria_id: data.categoria,
        url_imagen_principal: data.url_imagen_principal || null,
    };
    delete payload.categoria;

    console.log("Enviando actualización al backend (simulado):", payload);

    setTimeout(() => {
        console.log("Producto actualizado con éxito.");
        setLoading(false);
        setPage('success'); // Simula la navegación a una página de éxito
    }, 1500);
  }

  // 3. Simula la acción de cancelar y volver
  function handleCancel() {
    console.log("Navegando a /dashboard/productos (simulado)");
    setPage('cancelled');
  }

  // Vistas condicionales para éxito y cancelación
  if (page === 'success') {
    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center">
            <div className="bg-white p-10 rounded-lg shadow-lg text-center">
                <h2 className="text-2xl font-bold text-green-600 mb-4">¡Producto Actualizado!</h2>
                <p>El producto ha sido modificado exitosamente.</p>
                <button onClick={() => setPage('edit')} className="mt-6 px-5 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition">Volver a editar</button>
            </div>
        </div>
    );
  }

  if (page === 'cancelled') {
      return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center">
            <div className="bg-white p-10 rounded-lg shadow-lg text-center">
                <h2 className="text-xl font-bold mb-4">Cancelado</h2>
                <p>Has vuelto a la lista de productos (simulado).</p>
                <button onClick={() => setPage('edit')} className="mt-6 px-5 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition">Volver a editar</button>
            </div>
        </div>
      );
  }

  // Vista principal de edición
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-indigo-100">
        <div className="container mx-auto py-8 px-4">
            <div className="bg-white rounded-2xl border-2 border-gray-200 shadow-xl mb-8 overflow-hidden">
                <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-8 py-6 text-white">
                    <h1 className="text-3xl md:text-4xl font-bold">Editar Producto</h1>
                    <p className="text-purple-100 text-lg">Modifica los datos del producto seleccionado</p>
                </div>
            </div>
            {error && (
                <div className="mb-4 px-4 py-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm shadow-sm">
                  <p className="font-bold">Ha ocurrido un error</p>
                  <p>{error}</p>
                </div>
            )}
            
            {loading && !initialProducto ? (
              <p className="text-center p-8">Cargando datos del producto...</p>
            ) : (
              <ProductoForm
                  initialProducto={initialProducto}
                  categorias={categorias}
                  onSubmit={handleSubmit}
                  onCancel={handleCancel}
                  loading={loading}
              />
            )}
        </div>
    </div>
  );
}
