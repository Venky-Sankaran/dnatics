// The only brochures that can be served. The id is what the page sends;
// the file lives in /private/brochures and is never reachable by direct URL.
module.exports = {
  maintenance:            { title: 'Maintenance',                         file: 'dnatics-maintenance-brochure.pdf' },
  invoice:                { title: 'Invoice Process Management',          file: 'dnatics-invoice-process-management-brochure.pdf' },
  logistics:              { title: 'Logistics',                           file: 'dnatics-logistics-brochure.pdf' },
  rentals:                { title: 'Equipment Rentals and Leases',        file: 'dnatics-equipment-rentals-and-leases-brochure.pdf' },
  'machine-shops':        { title: 'Machine Shops',                       file: 'dnatics-machine-shops-brochure.pdf' },
  manufacturing:          { title: 'Manufacturing',                       file: 'dnatics-manufacturing-brochure.pdf' },
  inventory:              { title: 'Inventory Management',                file: 'dnatics-inventory-management-brochure.pdf' },
  assets:                 { title: 'Asset Management',                    file: 'dnatics-asset-management-brochure.pdf' },
  compliance:             { title: 'Compliance Reporting',                file: 'dnatics-compliance-reporting-brochure.pdf' },
  operations:             { title: 'Operational Analytics and Intelligence', file: 'dnatics-operational-analytics-brochure.pdf' },
  digitization:           { title: 'Digitization of Manual Work Processes', file: 'dnatics-digitization-brochure.pdf' },
  vendors:                { title: 'Contractor and Vendor Management',    file: 'dnatics-contractor-vendor-management-brochure.pdf' }
};
