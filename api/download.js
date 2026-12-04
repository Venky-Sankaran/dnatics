const fs = require('fs');
const path = require('path');
const catalog = require('./_catalog');
const { addLead } = require('./_store');

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const clean = (v, max) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const b = req.body && typeof req.body === 'object' ? req.body : {};
  if (clean(b.website, 200)) return res.status(400).json({ error: 'Invalid request' }); // honeypot

  const brochure = clean(b.brochure, 60);
  const first = clean(b.first, 80);
  const last = clean(b.last, 80);
  const company = clean(b.company, 120);
  const email = clean(b.email, 160).toLowerCase();

  if (!Object.prototype.hasOwnProperty.call(catalog, brochure)) return res.status(400).json({ error: 'Unknown brochure' });
  if (!first || !last || !company) return res.status(400).json({ error: 'Please fill in your first name, last name and company.' });
  if (!EMAIL.test(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });

  const item = catalog[brochure];
  const file = path.join(process.cwd(), 'private', 'brochures', item.file);
  let pdf;
  try { pdf = fs.readFileSync(file); }
  catch { return res.status(500).json({ error: 'That brochure is not available right now.' }); }

  // The lead must be recorded before the file is released.
  try {
    await addLead({ ts: new Date().toISOString(), first, last, company, email, brochure, title: item.title });
  } catch (e) {
    console.error(e.message);
    return res.status(503).json({ error: 'Downloads are briefly unavailable. Please email hello@dnatics.com and we will send it.' });
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="' + item.file + '"');
  res.setHeader('Content-Length', pdf.length);
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).send(pdf);
};
