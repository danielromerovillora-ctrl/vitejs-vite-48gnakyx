// --- BASE DE DATOS DE MERCADO COMPLETA ---
export const TOKEN_LIST = {
  // 1. LO QUE QUIERE RECIBIR EL COMERCIO (Tus opciones)
  stables_recepcion: [
    { id: "EURC", name: "Euro Coin (Circle)", symbol: "EURC", icon: "🇪🇺" },
    { id: "USDT", name: "Tether USD", symbol: "USDT", icon: "₮" },
    { id: "USDC", name: "USD Coin", symbol: "USDC", icon: "🇺🇸" },
    { id: "DAI", name: "Dai Stablecoin", symbol: "DAI", icon: "🟡" }
  ],
  
  // 2. LO QUE TIENE EL CLIENTE PARA PAGAR (Menú ampliado)
  cryptos_pago: [
    // --- GRUPO 1: STABLECOINS (NUEVO) ---
    // Precio aprox: 1 USD = 0.93 EUR
    { id: "USDT", name: "Tether USD", price: 0.93, protocol: "ethereum", type: "stable" },
    { id: "USDC", name: "USD Coin", price: 0.93, protocol: "ethereum", type: "stable" },
    { id: "DAI", name: "Dai Stablecoin", price: 0.93, protocol: "ethereum", type: "stable" },
    { id: "FDUSD", name: "First Digital", price: 0.93, protocol: "bsc", type: "stable" },

    // --- GRUPO 2: TOP CAPS ---
    { id: "BTC", name: "Bitcoin", price: 96500, protocol: "bitcoin", type: "crypto" },
    { id: "ETH", name: "Ethereum", price: 2450, protocol: "ethereum", type: "crypto" },
    { id: "SOL", name: "Solana", price: 110, protocol: "solana", type: "crypto" },
    { id: "BNB", name: "Binance Coin", price: 380, protocol: "bsc", type: "crypto" },
    { id: "XRP", name: "Ripple", price: 0.62, protocol: "ripple", type: "crypto" },
    { id: "ADA", name: "Cardano", price: 0.55, protocol: "cardano", type: "crypto" },
    { id: "MATIC", name: "Polygon", price: 0.85, protocol: "matic", type: "crypto" },

    // --- GRUPO 3: MEME COINS & DEFI ---
    { id: "DOGE", name: "Dogecoin", price: 0.085, protocol: "dogecoin", type: "meme" },
    { id: "SHIB", name: "Shiba Inu", price: 0.000009, protocol: "ethereum", type: "meme" },
    { id: "PEPE", name: "Pepe", price: 0.0000012, protocol: "ethereum", type: "meme" },
    { id: "UNI", name: "Uniswap", price: 7.50, protocol: "ethereum", type: "defi" }
  ]
};

const FEES = {
  DEFI: 0.006, // 0.6%
  FIAT: 0.012  // 1.2%
};

// Direcciones de wallet simuladas para el QR
const WALLETS = {
  BTC: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh", // Tu wallet BTC
  EVM: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F", // Tu wallet ETH/USDT/MATIC
  SOL: "Fn8d...j9s" // Tu wallet Solana
};

// Lógica de Conversión Universal
export const calcularPago = (
  euros: number, 
  cryptoId: string, 
  modoFiat: boolean
) => {
  const comision = modoFiat ? FEES.FIAT : FEES.DEFI;
  const totalEuros = euros * (1 + comision);
  
  // Buscar precio de la crypto seleccionada
  const cryptoData = TOKEN_LIST.cryptos_pago.find(c => c.id === cryptoId) || TOKEN_LIST.cryptos_pago[0];
  const cantidadCrypto = totalEuros / cryptoData.price;

  // Ajuste de decimales inteligente
  let decimales = 6;
  if (cryptoData.price < 0.01) decimales = 2; // Memes (millones)
  if (cryptoData.price > 1000) decimales = 8; // BTC (satoshis)

  // Formateo de cantidad
  let cantidadFinal = cantidadCrypto.toFixed(decimales);
  if (cryptoData.price < 0.01) {
      cantidadFinal = Math.round(cantidadCrypto).toLocaleString('en-US'); 
  }

  // Selección de wallet según protocolo
  let walletDestino = WALLETS.EVM; // Por defecto Ethereum/Polygon (donde están las stables)
  if (cryptoData.protocol === 'bitcoin') walletDestino = WALLETS.BTC;
  if (cryptoData.protocol === 'solana') walletDestino = WALLETS.SOL;

  return {
    amount: cantidadFinal,
    symbol: cryptoData.id,
    name: cryptoData.name,
    protocol: cryptoData.protocol,
    wallet: walletDestino,
    rate: cryptoData.price,
    totalEur: totalEuros.toFixed(2)
  };
};

// Generador de Ticket Fiscal (AEAT)
export const generarTicketHacienda = (
  euros: number, 
  pagoDetails: any, 
  stablecoin: string,
  esFiat: boolean
) => {
  const IVA = 0.21;
  const base = euros / (1 + IVA);
  
  return {
    id: "DC-" + Math.floor(Math.random() * 9999999),
    fecha: new Date().toLocaleString("es-ES"),
    base: base.toFixed(2) + " €",
    iva: (euros - base).toFixed(2) + " €",
    total: euros.toFixed(2) + " €",
    pago_origen: `${pagoDetails.amount} ${pagoDetails.symbol} (Tasa: ${pagoDetails.rate} €)`,
    liquidacion_destino: esFiat ? "Transferencia SEPA (EUR)" : `Stablecoin (${stablecoin})`,
    nota: "Impuestos devengados. Ganancia patrimonial calculada al cambio spot."
  };
};