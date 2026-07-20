// types/agency.ts
//
// ASSUMPTION — I don't have your real agencies/{agencyId} schema, so
// this is a reasonable guess at field names. Adjust to match reality;
// generateInvoicePdf (lib/invoice-pdf.ts) treats every field but `name`
// as optional and gracefully omits whatever's missing, so a mismatch
// here degrades gracefully rather than breaking PDF generation.

export interface AgencyDocument {
  name: string;
  logoUrl?: string;
  address?: string;
  email?: string;
  phone?: string;
  website?: string;
}

export interface AgencyBranding {
  name: string;
  logoUrl?: string;
  address?: string;
  email?: string;
  phone?: string;
  website?: string;
  companyName?:string;
}
