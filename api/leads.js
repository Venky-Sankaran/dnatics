const crypto = require('crypto');
const { allLeads } = require('./_store');

// Owner-only export of everyone who downloaded a brochure.
//   curl -H "Authorization: Bearer $ADMIN_TOKEN" "https://dnatics.com/api/leads?format=csv" -o leads.csv
const same = (a, b) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
const cell = (v) => {
  let s = String(v == null ? '' : v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // block spreadsheet formula injection
  return '"' + s.replace(/"/g, '""') + '"';
};

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const token = process.env.ADMIN_TOKEN;
  const given = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token || !given || !same(given, token)) return res.status(401).json({ error: 'Unauthorized' });

  let leads;
  try { leads = await allLeads(); }
  catch (e) { console.error(e.message); return res.status(503).json({ error: 'Lead store unavailable' }); }

  if (req.query && req.query.format === 'csv') {
    const cols = ['ts', 'first', 'last', 'company', 'email', 'title'];
    const csv = [cols.join(',')].concat(leads.map((l) => cols.map((c) => cell(l[c])).join(','))).join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="dnatics-brochure-leads.csv"');
    return res.status(200).send(csv);
  }
  return res.status(200).json({ count: leads.length, leads });
};
