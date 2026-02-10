import React, { useState, useEffect } from 'react';
import { TOKEN_LIST, calcularPago, generarTicketHacienda } from './logic';

function App() {
  const [monto, setMonto] = useState<string>('');
  
  // CONFIGURACIÓN
  const [modoFiat, setModoFiat] = useState<boolean>(false);
  const [stablecoin, setStablecoin] = useState<string>("EURC");
  const [cryptoPago, setCryptoPago] = useState<string>("USDT"); // Por defecto USDT
  
  const [resultado, setResultado] = useState<any>(null);
  const [ticket, setTicket] = useState<any>(null);

  // Recalcular en tiempo real
  useEffect(() => {
    if (!monto || parseFloat(monto) === 0) {
      setResultado(null);
      return;
    }
    const datos = calcularPago(parseFloat(monto), cryptoPago, modoFiat);
    setResultado(datos);
  }, [monto, modoFiat, cryptoPago]);

  const procesarPago = () => {
    if (!resultado) return;
    const nuevoTicket = generarTicketHacienda(parseFloat(monto), resultado, stablecoin, modoFiat);
    setTicket(nuevoTicket);
  };

  return (
    <div className="min-h-screen bg-dc_black text-white p-4 max-w-md mx-auto font-sans pb-24">
      
      {/* HEADER */}
      <header className="flex justify-between items-center mb-6 border-b border-gray-800 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-dc_cyan to-dc_purple">
            DC PAY
          </h1>
          <p className="text-[10px] text-gray-400">DeFi Protocol v1.0</p>
        </div>
        <div className="bg-gray-900 px-3 py-1 rounded-full text-[10px] text-green-400 border border-green-900 flex items-center gap-1">
          <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
          ONLINE
        </div>
      </header>

      {/* 1. CONFIGURACIÓN DEL COMERCIO (RECEPCIÓN) */}
      <div className="bg-[#111] p-5 rounded-2xl border border-gray-800 mb-6 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 bg-gray-800 px-2 py-1 rounded-bl-lg text-[10px] text-gray-400">
          ZONA COMERCIO
        </div>

        <div className="flex justify-between mb-3 mt-2">
          <label className="text-[10px] uppercase text-gray-500 font-bold">Método de Cobro</label>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${modoFiat ? 'bg-dc_purple/20 text-dc_purple' : 'bg-dc_cyan/20 text-dc_cyan'}`}>
            Comisión: {modoFiat ? '1.2%' : '0.6%'}
          </span>
        </div>

        {/* Toggle Fiat/DeFi */}
        <div className="flex bg-black p-1 rounded-xl mb-4">
          <button 
            onClick={() => setModoFiat(false)}
            className={`flex-1 py-3 text-xs font-bold rounded-lg transition-all ${!modoFiat ? 'bg-dc_cyan text-black shadow-[0_0_15px_rgba(0,229,255,0.3)]' : 'text-gray-600 hover:text-gray-400'}`}
          >
            STABLECOIN (DeFi)
          </button>
          <button 
            onClick={() => setModoFiat(true)}
            className={`flex-1 py-3 text-xs font-bold rounded-lg transition-all ${modoFiat ? 'bg-dc_purple text-white shadow-[0_0_15px_rgba(123,44,191,0.3)]' : 'text-gray-600 hover:text-gray-400'}`}
          >
            FIAT (BANCO)
          </button>
        </div>

        {/* Selector de Stablecoin */}
        {!modoFiat ? (
          <div className="relative animate-fade-in">
            <select 
              value={stablecoin}
              onChange={(e) => setStablecoin(e.target.value)}
              className="w-full bg-gray-800 text-white font-mono text-sm border border-gray-600 rounded-lg p-3 appearance-none focus:border-dc_cyan outline-none"
            >
              {TOKEN_LIST.stables_recepcion.map((s) => (
                <option key={s.id} value={s.id}>{s.icon} {s.name} ({s.symbol})</option>
              ))}
            </select>
            <div className="absolute right-3 top-3 text-gray-400 pointer-events-none">▼</div>
          </div>
        ) : (
          <div className="bg-dc_purple/10 border border-dc_purple/30 p-3 rounded-lg text-xs text-dc_purple flex items-center gap-2 animate-fade-in">
            <span>🏦</span> Liquidación bancaria automática (SEPA Instant)
          </div>
        )}
      </div>

      {/* 2. CONFIGURACIÓN DEL CLIENTE (PAGO) */}
      <div className="bg-[#111] p-5 rounded-2xl border border-gray-800 mb-6 shadow-lg relative">
        <div className="absolute top-0 right-0 bg-gray-800 px-2 py-1 rounded-bl-lg text-[10px] text-gray-400">
          ZONA CLIENTE
        </div>
        
        <label className="text-[10px] uppercase text-gray-500 font-bold mb-2 block mt-2">El Cliente paga con:</label>
        
        <div className="relative">
          <select 
            value={cryptoPago}
            onChange={(e) => setCryptoPago(e.target.value)}
            className="w-full bg-black text-white font-bold text-lg border border-gray-700 rounded-xl p-4 appearance-none focus:border-dc_cyan outline-none transition-all group"
          >
            {/* GRUPO NUEVO: STABLECOINS */}
            <optgroup label="💵 Stablecoins (Dólar/Euro)">
              {TOKEN_LIST.cryptos_pago.filter(c => c.type === 'stable').map((c) => (
                <option key={c.id} value={c.id}>💵 {c.name} ({c.id})</option>
              ))}
            </optgroup>

            {/* GRUPO: TOP CRYPTOS */}
            <optgroup label="🔹 Top Cryptos">
              {TOKEN_LIST.cryptos_pago.filter(c => c.type === 'crypto').map((c) => (
                <option key={c.id} value={c.id}>🔹 {c.name} ({c.id})</option>
              ))}
            </optgroup>

            {/* GRUPO: MEME COINS & DEFI */}
            <optgroup label="🚀 Meme Coins & DeFi">
              {TOKEN_LIST.cryptos_pago.filter(c => c.type === 'meme' || c.type === 'defi').map((c) => (
                <option key={c.id} value={c.id}>🚀 {c.name} ({c.id})</option>
              ))}
            </optgroup>
          </select>
          <div className="absolute right-4 top-5 text-gray-500 pointer-events-none">▼</div>
        </div>
        
        {/* Precio en tiempo real */}
        <div className="text-right mt-2 flex justify-end items-center gap-2">
          <span className="text-[10px] text-gray-500">Precio Mercado:</span>
          <span className="text-xs font-mono text-dc_cyan bg-dc_cyan/10 px-2 py-0.5 rounded">
            {TOKEN_LIST.cryptos_pago.find(c => c.id === cryptoPago)?.price} €
          </span>
        </div>
      </div>

      {/* INPUT IMPORTE */}
      <div className="mb-8 relative group">
        <label className="text-xs text-gray-400 ml-1 mb-1 block">Importe Ticket</label>
        <div className="relative">
          <span className="absolute left-0 top-2 text-4xl text-gray-600 group-focus-within:text-white transition-colors">€</span>
          <input 
            type="number" 
            value={monto}
            onChange={(e) => setMonto(e.target.value)}
            className="w-full bg-transparent border-b-2 border-gray-800 focus:border-white text-6xl font-mono text-white py-2 pl-12 outline-none placeholder-gray-800 transition-all"
            placeholder="0"
          />
        </div>
      </div>

      {/* TARJETA DE RESULTADO (QR) */}
      {resultado && (
        <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-3xl p-1 border border-gray-700 shadow-2xl animate-fade-in mb-10">
          <div className="bg-black/80 backdrop-blur-sm p-6 rounded-[22px]">
            <div className="flex justify-between items-end mb-6">
              <div>
                <p className="text-gray-400 text-[10px] uppercase font-bold tracking-widest">Total a Pagar</p>
                <p className="text-3xl font-bold text-white tracking-tight">{resultado.amount}</p>
              </div>
              <div className="text-right">
                <span className="block text-xl text-dc_cyan font-bold">{resultado.symbol}</span>
                <span className="text-[10px] text-gray-500">{resultado.protocol} network</span>
              </div>
            </div>

            {/* QR GENERADO */}
            <div className="bg-white p-3 rounded-2xl aspect-square mx-auto max-w-[220px] mb-6 relative group cursor-pointer shadow-[0_0_30px_rgba(255,255,255,0.1)]">
               <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${resultado.protocol}:${resultado.wallet}?amount=${resultado.amount}`} 
                alt="QR Pago"
                className="w-full h-full object-contain"
              />
              <div className="absolute -bottom-3 -right-3 bg-dc_cyan text-black font-bold text-xs px-3 py-1 rounded-full shadow-lg border-2 border-black">
                SCAN ME
              </div>
            </div>

            <p className="text-center text-[10px] text-gray-500 break-all px-4 mb-4 font-mono bg-gray-900/50 py-2 rounded">
              {resultado.wallet}
            </p>

            <button 
              onClick={procesarPago}
              className="w-full bg-white text-black font-black py-4 rounded-xl hover:bg-dc_cyan hover:scale-[1.02] transition-all shadow-lg text-lg uppercase tracking-wide flex items-center justify-center gap-2"
            >
              <span>⚡</span> CONFIRMAR COBRO
            </button>
          </div>
        </div>
      )}

      {/* TICKET FINAL (MODAL) */}
      {ticket && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in" onClick={() => setTicket(null)}>
          <div className="bg-white text-black w-full max-w-sm p-0 rounded-sm shadow-2xl relative overflow-hidden" onClick={e => e.stopPropagation()}>
            {/* Cabecera Ticket */}
            <div className="bg-gray-100 p-4 border-b border-dashed border-gray-300">
               <h2 className="text-center font-black text-xl tracking-tight">DC PAY</h2>
               <p className="text-center text-[10px] text-gray-500 uppercase tracking-widest">Albacete Node - VASP Licensed</p>
            </div>
            
            <div className="p-6">
              <div className="space-y-2 text-xs font-mono border-b-2 border-black pb-4 mb-4">
                <div className="flex justify-between"><span>FECHA:</span> <span>{ticket.fecha}</span></div>
                <div className="flex justify-between"><span>ID REF:</span> <span>{ticket.id}</span></div>
                <div className="flex justify-between"><span>DESTINO:</span> <span className="font-bold">{ticket.liquidacion_destino}</span></div>
              </div>

              <div className="space-y-1 text-sm mb-6">
                <div className="flex justify-between text-gray-600"><span>Base Imponible:</span> <span>{ticket.base}</span></div>
                <div className="flex justify-between text-gray-600"><span>IVA (21%):</span> <span>{ticket.iva}</span></div>
                <div className="flex justify-between text-2xl font-black mt-3 pt-2 border-t border-gray-200">
                  <span>TOTAL</span> <span>{ticket.total}</span>
                </div>
              </div>

              <div className="bg-gray-100 p-3 rounded text-[10px] text-gray-600 mb-6 font-mono">
                <span className="font-bold block mb-1 text-black">DETALLE PAGO ORIGEN:</span>
                {ticket.pago_origen}
              </div>

              <button 
                onClick={() => setTicket(null)}
                className="w-full bg-black text-white font-bold py-3 uppercase tracking-wide hover:bg-gray-800 transition-colors"
              >
                Cerrar e Imprimir
              </button>
              
              <p className="text-center text-[8px] text-gray-400 mt-4">Documento válido a efectos fiscales.</p>
            </div>
            
            {/* Decoración papel cortado */}
            <div className="absolute bottom-0 left-0 w-full h-2 bg-[url('https://raw.githubusercontent.com/adrianhajdin/project_assets/main/ticket-rip.png')] bg-repeat-x bg-contain opacity-20"></div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;