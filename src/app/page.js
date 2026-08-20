"use client";

import { useState } from 'react';
import { ShieldCheck, ShieldAlert, Search, Loader2, Lock, Globe, AlertTriangle, Shield, Key, Wifi, Activity, Link as LinkIcon } from 'lucide-react';

const MOCK_THREATS = [
  { time: 'Hace 2 min', threat: 'mercadopag0-soporte.xyz' },
  { time: 'Hace 3 min', threat: 'anses-bono-urgente.ml' },
  { time: 'Hace 5 min', threat: 'netflix-update-billing.com' },
  { time: 'Hace 8 min', threat: 'bancogalicia-verificacion.net' },
  { time: 'Hace 11 min', threat: 'naranjax-bloqueo.site' },
  { time: 'Hace 14 min', threat: 'afip-deuda-urgente.com.ar.co' },
  { time: 'Hace 15 min', threat: 'whatsapp-premio-gratis.tk' },
  { time: 'Hace 18 min', threat: 'santander-homebanking-auth.xyz' },
  { time: 'Hace 21 min', threat: 'correoargentino-paquete-retenido.com' },
  { time: 'Hace 25 min', threat: 'bbva-alerta-fraude.net' },
  { time: 'Hace 29 min', threat: 'macro-billetera-verificar.online' },
  { time: 'Hace 32 min', threat: 'uala-soporte-tarjeta.site' },
  { time: 'Hace 37 min', threat: 'personal-pay-regalo.ml' },
  { time: 'Hace 42 min', threat: 'aerolineas-pasajes-gratis.tk' },
  { time: 'Hace 48 min', threat: 'instagram-verify-bluebadge.com' },
  { time: 'Hace 55 min', threat: 'brubank-cuenta-suspendida.xyz' },
  { time: 'Hace 1 hr', threat: 'visa-home-desbloqueo.net' },
  { time: 'Hace 1 hr', threat: 'claro-factura-vencida.com' },
  { time: 'Hace 1 hr', threat: 'mercadoshop-ofertas.online' },
  { time: 'Hace 1 hr', threat: 'binance-kyc-update.site' },
  { time: 'Hace 1 hr', threat: 'facebook-security-team.tk' },
  { time: 'Hace 2 hr', threat: 'mi-argentina-subsidio.ml' },
  { time: 'Hace 2 hr', threat: 'netflix-account-hold.xyz' },
  { time: 'Hace 2 hr', threat: 'paypal-login-secure.net' },
  { time: 'Hace 3 hr', threat: 'bna-verificacion-identidad.com' }
];

export default function Home() {
  const [url, setUrl] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  
  // Estado para el Ticker de amenazas
  const [liveThreats, setLiveThreats] = useState(MOCK_THREATS);
  const [tickerKey, setTickerKey] = useState(0);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!url) return;
    
    setIsAnalyzing(true);
    setResult(null);

    try {
      // Llamada simulada a la API por ahora. 
      // Luego lo conectaremos al route.js
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      
      const data = await res.json();
      setResult(data);

      // Si el enlace no es seguro, lo agregamos en vivo al Ticker
      if (data && !data.isSafe && data.domain) {
        setLiveThreats(prev => {
          // Evitar duplicados inmediatos
          if (prev[0].threat === data.domain) return prev;
          return [{ time: 'Hace instantes', threat: data.domain }, ...prev];
        });
        // Reiniciamos el Ticker forzando un re-render para que el usuario lo vea al instante
        setTickerKey(prev => prev + 1);
      }

    } catch (error) {
      console.error(error);
      setResult({
        score: 0,
        isSafe: false,
        error: "Error al conectar con el servidor"
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <>
      <div className="bg-gradient"></div>
      
      <header>
        <ShieldCheck size={32} color="var(--primary)" />
        <span>LinkTrucho</span>
      </header>

      {/* Live Ticker */}
      <div className="ticker-wrap">
        <div key={tickerKey} className="ticker">
          {liveThreats.map((t, i) => (
            <div key={i} className={`ticker-item ${i === 0 && t.time === 'Hace instantes' ? 'highlight-new' : ''}`}>
              <Activity size={16} />
              <span className="time">{t.time}</span>
              <span>Bloqueado: {t.threat}</span>
            </div>
          ))}
          {/* Duplicamos para loop continuo y suave */}
          {liveThreats.map((t, i) => (
            <div key={`dup-${i}`} className={`ticker-item ${i === 0 && t.time === 'Hace instantes' ? 'highlight-new' : ''}`}>
              <Activity size={16} />
              <span className="time">{t.time}</span>
              <span>Bloqueado: {t.threat}</span>
            </div>
          ))}
        </div>
      </div>

      <main className="container">
        <h1 className="animate-slide-up">No caigas en el cuento del tío.</h1>
        <p className="subtitle animate-slide-up" style={{ animationDelay: '0.1s' }}>
          Chequeá si ese link que te pasaron por WhatsApp es posta o es una estafa para robarte los datos.
        </p>

        <div className="glass-panel animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <form onSubmit={handleAnalyze} className="search-container">
            <input 
              type="text" 
              className="search-input"
              placeholder="Pegá el link sospechoso acá (ej. https://mercadopag0.com)"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={isAnalyzing}
            />
            <button type="submit" className="btn-primary" disabled={isAnalyzing || !url}>
              {isAnalyzing ? <Loader2 className="animate-pulse" /> : <Search />}
              {isAnalyzing ? 'Chequeando...' : 'Verificar'}
            </button>
          </form>

          {/* Resultados */}
          {result && (
            <div className="result-card animate-slide-up">
              <div className={`score-circle ${result.isSafe ? 'score-safe' : 'score-danger'}`}>
                {result.score}%
              </div>
              
              <h2 style={{ marginBottom: '2rem', fontSize: '1.5rem', color: result.isSafe ? 'var(--success)' : 'var(--danger)' }}>
                {result.isSafe ? '¡Todo piola! El link parece seguro.' : '¡Alerta! Este link es de alto riesgo.'}
              </h2>

              {/* Muestra si el enlace era un acortador */}
              {result.originalUrl && result.originalUrl !== result.url && (
                <div style={{ marginBottom: '2rem', padding: '1rem', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '8px', color: '#9ca3af', fontSize: '0.95rem' }}>
                  <LinkIcon size={16} style={{ display: 'inline', marginRight: '0.5rem', verticalAlign: 'middle' }} />
                  <strong>Enlace corto expandido a:</strong> <br/> {result.url}
                </div>
              )}

              <div className="details-grid">
                <div className="detail-item">
                  <Lock size={24} color={result.ssl ? 'var(--success)' : 'var(--danger)'} />
                  <span className="label">Certificado SSL</span>
                  <span className="value">{result.ssl ? 'Válido (HTTPS)' : 'Inválido / Inseguro'}</span>
                </div>
                <div className="detail-item">
                  <Globe size={24} color="var(--primary)" />
                  <span className="label">Dominio Registrado</span>
                  <span className="value">{result.domainAge || 'Desconocido'}</span>
                </div>
                <div className="detail-item">
                  <AlertTriangle size={24} color={result.threats ? 'var(--danger)' : 'var(--success)'} />
                  <span className="label">Reportes de Seguridad</span>
                  <span className="value" style={{ fontSize: '0.9rem', textAlign: 'center' }}>
                    {result.threatDetail || (result.threats ? 'Sitio Reportado' : 'Sin reportes')}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>



      </main>

      <footer>
        <p>&copy; 2026 LinkTrucho. Proyecto de ciberseguridad.</p>
      </footer>
    </>
  );
}
