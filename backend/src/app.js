const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const env = require('./config/env');
const routes = require('./routes');
const { notFoundHandler, errorHandler } = require('./middleware/error.middleware');

const app = express();

// Behind Railway's proxy, trust exactly the configured number of hops so
// rate limiting sees the real client IP and cannot be spoofed via headers.
app.set('trust proxy', env.TRUST_PROXY_HOPS);
app.disable('x-powered-by');

app.use(helmet());
app.use(
  cors({
    // Explicit allow-list; never a wildcard when cookies are involved.
    origin(origin, cb) {
      if (!origin || env.allowedOrigins.includes(origin)) return cb(null, true);
      return cb(null, false);
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: '200kb' }));
app.use(cookieParser());

// Minimal request log: method, path, status, duration. Never bodies (passwords, resume text).
if (env.NODE_ENV !== 'test') {
  app.use((req, res, next) => {
    const started = process.hrtime.bigint();
    res.on('finish', () => {
      const ms = Number(process.hrtime.bigint() - started) / 1e6;
      console.log(`${req.method} ${req.originalUrl.split('?')[0]} ${res.statusCode} ${ms.toFixed(0)}ms`);
    });
    next();
  });
}

app.use('/api', routes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
