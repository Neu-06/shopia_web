import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Bot, Mic, X, Send, Loader2 } from 'lucide-react';
import { api } from '../../services/apiClient';

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.lang = 'es-ES';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
}

export default function CommandBot({ productoId = null }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [texto, setTexto] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setIsOpen(false);
    setFeedback("");
    setError("");
  }, [location.pathname]);

  useEffect(() => {
    if (feedback && feedback.toLowerCase().includes("navegando")) {
      const timeout = setTimeout(() => setFeedback(""), 2500);
      return () => clearTimeout(timeout);
    }
  }, [feedback]);

  // Navegar con parámetros
  const navegarPorVoz = (urlPath, params) => {
    let url = urlPath;
    if (params && Object.keys(params).length > 0) {
      const queryParams = new URLSearchParams(params).toString();
      url += `?${queryParams}`;
    }
    navigate(url);
  };

  // Determinar el tipo de comando
  const determinarTipoComando = (texto) => {
    const lower = texto.toLowerCase();
    
    if (lower.includes('comprar')) return 'comprar';
    if (lower.includes('agregar') || lower.includes('añadir')) return 'agregar';
    if (lower.includes('buscar') || lower.includes('mostrar') || lower.includes('ver')) return 'buscar';
    
    return 'buscar'; // Por defecto
  };

  // Manejar comando escrito
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!texto.trim()) return;

    setFeedback("Procesando...");
    setError("");

    const tipoComando = determinarTipoComando(texto);

    try {
      if (tipoComando === 'comprar') {
        // COMANDO: Comprar producto
        const response = await api.post('/api/ventas/compra-inteligente/comprar/', {
          prompt: texto,
        });
        
        if (response.success) {
          setFeedback(response.message);
          setTimeout(() => {
            setFeedback(response.nota || "");
          }, 3000);
        } else {
          setError(response.error || "Error al procesar la compra");
        }
        setTexto("");
        
      } else if (tipoComando === 'agregar') {
        // COMANDO: Agregar al carrito
        const response = await api.post('/api/ventas/compra-inteligente/agregar-carrito/', {
          prompt: texto,
          producto_id: productoId
        });
        
        if (response.success) {
          setFeedback(response.message);
        } else {
          setError(response.error || "Error al agregar al carrito");
        }
        setTexto("");
        
      } else {
        // COMANDO: Buscar productos
        const response = await api.post('/api/ventas/compra-inteligente/buscar/', {
          prompt: texto,
        });

        if (response.accion === 'navegar') {
          setFeedback(`Navegando...`);
          navegarPorVoz(response.url, response.params);
          setTexto("");
        } else {
          setError("No pude entender tu búsqueda.");
        }
      }

    } catch (err) {
      setError(err.message || 'No pude procesar tu comando.');
      setFeedback("");
    }
  };

  // Comando por voz
  const handleVoiceCommand = () => {
    if (!SpeechRecognition) {
      setError("Tu navegador no soporta el reconocimiento de voz.");
      return;
    }

    if (isListening) {
      recognition.stop();
      setIsListening(false);
      setFeedback("");
      return;
    }

    setIsListening(true);
    setError("");
    setFeedback("Escuchando...");

    try {
      recognition.start();
    } catch {
      setError("No se pudo iniciar el micrófono.");
      setIsListening(false);
      setFeedback("");
      return;
    }

    recognition.onspeechstart = () => {
      setFeedback("Capturando tu voz...");
    };

    recognition.onspeechend = () => {
      setFeedback("Procesando...");
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onresult = async (event) => {
      const textoComando = event.results[0][0].transcript;
      setTexto(textoComando);
      setFeedback(`Comando reconocido: "${textoComando}"`);

      const tipoComando = determinarTipoComando(textoComando);

      try {
        if (tipoComando === 'comprar') {
          // COMANDO: Comprar producto
          const response = await api.post('/api/ventas/compra-inteligente/comprar/', {
            prompt: textoComando,
          });
          
          if (response.success) {
            setFeedback(response.message);
            setTimeout(() => {
              setFeedback(response.nota || "");
            }, 3000);
          } else {
            setError(response.error || "Error al procesar la compra");
          }
          setTexto("");
          
        } else if (tipoComando === 'agregar') {
          // COMANDO: Agregar al carrito
          const response = await api.post('/api/ventas/compra-inteligente/agregar-carrito/', {
            prompt: textoComando,
            producto_id: productoId
          });
          
          if (response.success) {
            setFeedback(response.message);
          } else {
            setError(response.error || "Error al agregar al carrito");
          }
          setTexto("");
          
        } else {
          // COMANDO: Buscar productos
          const response = await api.post('/api/ventas/compra-inteligente/buscar/', {
            prompt: textoComando,
          });

          if (response.accion === 'navegar') {
            setFeedback(`Navegando...`);
            navegarPorVoz(response.url, response.params);
            setTexto("");
          } else {
            setError("No pude entender tu búsqueda.");
          }
        }

      } catch (err) {
        setError(err.message || 'No pude procesar tu comando.');
        setFeedback("");
      }
    };

    recognition.onerror = (event) => {
      switch (event.error) {
        case "no-speech":
          setFeedback("No se detectó voz. Intenta de nuevo.");
          break;
        case "network":
          setError("Error de red: el servicio de voz no está disponible.");
          break;
        case "not-allowed":
        case "security":
          setError("Permiso de micrófono denegado.");
          break;
        case "aborted":
          setFeedback("");
          break;
        default:
          setError(`Error de voz: ${event.error}`);
      }
      setIsListening(false);
    };
  };

  return (
    <>
      {/* Botón flotante */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed right-6 bottom-6 z-50 w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl ${
          isOpen 
            ? 'bg-red-500 hover:bg-red-600 rotate-90' 
            : 'bg-gradient-to-br from-blue-500 to-purple-600 hover:scale-110'
        }`}
        aria-label={isOpen ? "Cerrar asistente" : "Abrir asistente de comandos"}
      >
        {isOpen ? (
          <X size={24} className="text-white" />
        ) : (
          <Bot size={28} className="text-white" />
        )}
      </button>

      {/* Ventana emergente */}
      {isOpen && (
        <div className="fixed right-6 bottom-24 z-50 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden animate-in slide-in-from-bottom-5 duration-300">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-4 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bot size={24} />
                <h3 className="font-bold text-lg">Asistente de Compras</h3>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="hover:bg-white/20 rounded-full p-1 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <p className="text-xs text-blue-100 mt-1">
              Usa comandos de voz o texto para buscar productos
            </p>
          </div>

          {/* Body */}
          <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
            {/* Feedback/Error */}
            {feedback && !error && (
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
                {feedback}
              </div>
            )}
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Botón de voz */}
            <button
              onClick={handleVoiceCommand}
              disabled={isListening}
              className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold transition-all ${
                isListening
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white'
              }`}
            >
              {isListening ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  <span>Escuchando...</span>
                </>
              ) : (
                <>
                  <Mic size={20} />
                  <span>Hablar</span>
                </>
              )}
            </button>

            {/* Separador */}
            <div className="flex items-center gap-2">
              <div className="flex-1 h-px bg-gray-300"></div>
              <span className="text-xs text-gray-500">o escribe</span>
              <div className="flex-1 h-px bg-gray-300"></div>
            </div>

            {/* Formulario de texto */}
            <form onSubmit={handleSubmit} className="space-y-2">
              <textarea
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
                placeholder="Ej: buscar laptop Dell..."
                rows="3"
                className="w-full p-3 border border-gray-300 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
              <button
                type="submit"
                disabled={!texto.trim()}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send size={18} />
                <span>Enviar</span>
              </button>
            </form>

            {/* Ejemplos actualizados */}
            <div className="pt-2 border-t border-gray-200">
              <p className="text-xs font-semibold text-gray-700 mb-2">Ejemplos de comandos:</p>
              <div className="space-y-1 text-xs text-gray-600">
                <p>• "Buscar laptops Dell"</p>
                <p>• "Comprar 2 laptops HP"</p>
                <p>• "Agregar 3 licuadoras al carrito"</p>
                <p>• "Productos entre 100 y 500 bolivianos"</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}