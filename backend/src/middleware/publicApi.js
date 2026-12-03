// Public analytics accepts scalar filters only, never MongoDB operators.
function validateCrimeFilters(req, res, next, allowedExtras = []) {
  const { year, state, category } = req.query;
  if (year !== undefined && (typeof year !== 'string' || !/^\d{4}$/.test(year) || Number(year) < 1900 || Number(year) > 2100)) {
    return res.status(400).json({ error: 'Invalid year' });
  }
  for (const [key, value] of Object.entries({ state, category })) {
    if (value !== undefined && (typeof value !== 'string' || !value.trim() || value.length > 100 || /[\x00-\x1f\x7f]/.test(value))) {
      return res.status(400).json({ error: 'Invalid ' + key });
    }
  }
  // Reject nested/unknown parameters, rather than silently broadening a query.
  if (Object.keys(req.query).some(key => !['year', 'state', 'category', ...allowedExtras].includes(key))) {
    return res.status(400).json({ error: 'Unsupported query parameter' });
  }
  next();
}

function allowedOrigins(value = process.env.CORS_ORIGINS) {
  return new Set((value || 'https://india-crime-analytics.vercel.app,http://localhost:5173,http://127.0.0.1:5173').split(',').map(x => x.trim()).filter(Boolean));
}

module.exports = { validateCrimeFilters, allowedOrigins };
