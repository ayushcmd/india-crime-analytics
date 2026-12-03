require('dotenv').config();
const express  = require('express');
const cors     = require('cors');
const mongoose = require('mongoose');


const { allowedOrigins } = require('./middleware/publicApi');
const {requestMetadata,readiness}=require('./middleware/health');
const app = express();
// Express 5 uses a flat parser. Keep this explicit: filters are scalar only.
app.set('query parser', 'simple');
app.use(requestMetadata);
const origins = allowedOrigins();
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('X-Frame-Options', 'DENY');
  res.set('Referrer-Policy', 'no-referrer');
  res.set('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
  next();
});

app.use(cors({ origin: (origin, callback) => callback(null, !origin || origins.has(origin)), methods: ['GET', 'POST', 'OPTIONS'], exposedHeaders:['X-Request-ID','X-Analytics-Cache','X-Analytics-Computed-At','X-Total-Count','X-Page','X-Page-Limit'], optionsSuccessStatus: 204 }));
app.use(express.json({ limit: '64kb', inflate: false }));

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/crime-data';

mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
  .then(() => console.log('✅ MongoDB Connected'))
  .catch(err => { console.error('MongoDB connection failed'); process.exit(1); });

// Routes
app.use('/api/crimes',    require('./routes/crimes'));
app.use('/api/states',    require('./routes/states'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/ai',        require('./routes/ai'));

app.get('/',       (req, res) => res.json({ message: '🇮🇳 India Crime Analytics API', version: require('../package.json').version }));
app.get('/health', (req, res) => res.json({ status: 'OK' })); // liveness (backward compatible)
app.get('/ready', readiness(mongoose.connection));

app.use((err, req, res, next) => {
  if (err.type === 'encoding.unsupported') return res.status(415).json({ error: 'Unsupported content encoding' });
  if (err instanceof URIError) return res.status(400).json({ error: 'Invalid request path' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Request too large' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON' });
  console.error(JSON.stringify({event:'unhandled_api_error',requestId:req.requestId}));
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server: http://localhost:${PORT}`));
