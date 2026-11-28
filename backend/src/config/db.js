const dns = require('dns');
const mongoose = require('mongoose');

// Algunas redes (routers domésticos, Windows) no resuelven los registros SRV que usa
// "mongodb+srv://" y Node responde "querySrv ECONNREFUSED". En ese caso se reintenta
// usando servidores DNS públicos (se pueden cambiar con la variable DNS_SERVERS).
const DNS_PUBLICOS = (process.env.DNS_SERVERS || '8.8.8.8,1.1.1.1')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

async function conectarDB(uri) {
  const cadena = uri || 'mongodb://127.0.0.1:27017/eduinclusiva';
  try {
    await mongoose.connect(cadena);
  } catch (error) {
    const esFalloDns = cadena.startsWith('mongodb+srv://') && /querySrv|ENOTFOUND|ECONNREFUSED|ETIMEOUT/.test(error.message);
    if (!esFalloDns) throw error;
    console.warn(`El DNS de esta red no resolvió la dirección de Atlas; se reintenta con ${DNS_PUBLICOS.join(', ')}.`);
    dns.setServers(DNS_PUBLICOS);
    dns.promises.setServers(DNS_PUBLICOS);
    await mongoose.connect(cadena);
  }
  // No se imprime la cadena completa porque contiene la contraseña de la base de datos.
  console.log(`MongoDB conectado (${mongoose.connection.host}/${mongoose.connection.name})`);
  return mongoose.connection;
}

module.exports = conectarDB;
