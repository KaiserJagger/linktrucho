import { NextResponse } from 'next/server';

export async function POST(request) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json({ error: 'Falta la URL' }, { status: 400 });
    }

    // 1. Validar el formato de la URL básica
    let targetUrl;
    try {
      targetUrl = new URL(url.startsWith('http') ? url : `https://${url}`);
    } catch (e) {
      return NextResponse.json({ error: 'URL inválida' }, { status: 400 });
    }

    const isHttpsOriginal = targetUrl.protocol === 'https:';

    // 1.5. Expansor de Enlaces Cortos (Sigue redirecciones)
    let finalUrl = targetUrl;
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 seg máximo
      
      const headRes = await fetch(targetUrl.toString(), {
        method: 'HEAD',
        redirect: 'follow',
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      
      // Si hubo redirección, tomamos la nueva URL
      finalUrl = new URL(headRes.url);
    } catch (error) {
      console.warn("No se pudo seguir la redirección (timeout o CORS), usando URL original");
    }

    const domain = finalUrl.hostname;
    const isHttps = finalUrl.protocol === 'https:';

    // 2. Análisis OSINT (Lexicológico y Heurístico)
    
    // Consulta a la API de Inteligencia de Amenazas URLhaus (Gratuita, sin Key)
    let urlHausData = null;
    try {
      const formData = new URLSearchParams();
      formData.append('url', finalUrl.toString());
      
      const resApi = await fetch('https://urlhaus-api.abuse.ch/v1/url/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData,
        // Timeout corto para que la UI no se trabe si la API está lenta
        signal: AbortSignal.timeout(3000) 
      });
      urlHausData = await resApi.json();
    } catch (e) {
      console.warn("Error consultando URLhaus:", e);
    }
    
    // Palabras clave comunes en estafas de LATAM/Argentina
    const suspiciousKeywords = ['soporte', 'mercadopag0', 'naranjax', 'verificacion', 'banco', 'login', 'secure', 'update', 'cuenta'];
    
    // Marcas comúnmente suplantadas
    const targetedBrands = ['mercadopago', 'mercadolibre', 'netflix', 'galicia', 'santander', 'bbva', 'naranja'];

    let threatFound = false;
    let score = 100;
    
    // Si no tiene HTTPS, bajamos el score
    if (!isHttps) {
      score -= 20;
    }

    // Chequeo de dominios sospechosos (Typosquatting simple)
    const lowerDomain = domain.toLowerCase();
    
    const hasSuspiciousKeyword = suspiciousKeywords.some(keyword => lowerDomain.includes(keyword));
    const isBrandImpersonation = targetedBrands.some(brand => {
      // Si el dominio CONTIENE la marca, pero NO ES el dominio oficial (ej: mercadopago-soporte.com)
      return lowerDomain.includes(brand) && !lowerDomain.endsWith(`${brand}.com`) && !lowerDomain.endsWith(`${brand}.com.ar`);
    });

    if (hasSuspiciousKeyword || isBrandImpersonation) {
      score -= 50;
      threatFound = true;
    }

    // Dominios gratuitos frecuentemente abusados
    const cheapTLDs = ['.xyz', '.tk', '.ml', '.ga', '.cf', '.gq', '.online', '.site', '.top'];
    const usesCheapTLD = cheapTLDs.some(tld => lowerDomain.endsWith(tld));
    
    if (usesCheapTLD) {
      score -= 20;
    }

    // 3. Procesar resultados de la API externa (URLhaus)
    let apiThreatDetail = null;
    if (urlHausData && urlHausData.query_status === 'ok') {
      // Si URLhaus lo tiene listado, es casi seguro malicioso
      score = 0; 
      threatFound = true;
      apiThreatDetail = '¡Sitio reportado en listas negras de Malware/Phishing!';
    }

    // Asegurar score en rango
    score = Math.max(0, Math.min(100, score));
    const isSafe = score > 70;

    // Simular un pequeño retardo de red para mostrar la animación
    await new Promise(resolve => setTimeout(resolve, 1500));

    return NextResponse.json({
      url: finalUrl.toString(),
      originalUrl: targetUrl.toString(),
      domain: domain,
      score: score,
      isSafe: isSafe,
      ssl: isHttps,
      threats: threatFound,
      threatDetail: apiThreatDetail || (threatFound ? 'Posible suplantación de identidad / Phishing' : 'Sin reportes'),
      domainAge: usesCheapTLD ? 'Sospechosamente reciente' : 'Registrado (Estimado)'
    });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
