// Returns a calendar file the app built, as a normal web response, so iPhone Safari (and the home-screen app)
// shows its "Add All Events to Calendar" sheet. Nothing is stored or logged; the calendar text is sent straight back.
module.exports = (req, res) => {
  if (req.method !== 'POST') { res.statusCode = 405; res.setHeader('Allow', 'POST'); return res.end('Method not allowed'); }
  const body = req.body || {};
  const ics = typeof body.ics === 'string' ? body.ics : '';
  if (!ics.startsWith('BEGIN:VCALENDAR') || !ics.trimEnd().endsWith('END:VCALENDAR') || ics.length > 3000000) {
    res.statusCode = 400; return res.end('Not a calendar');
  }
  const name = String(body.name || 'peptide-plans').toLowerCase().replace(/[^a-z0-9-]+/g, '-').slice(0, 60) || 'peptide-plans';
  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', `inline; filename="${name}.ics"`);
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(ics);
};
