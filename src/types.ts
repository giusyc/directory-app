export interface CompanyData {
  id: string;
  legalName: string | null;
  ein: string | null;
  primaryEmail: string | null;
  departments: Array<{ name: string | null }> | null;
}

export interface EmployeeRow {
  id: string;
  firstName: string | null;
  lastName: string | null;
  isActive: boolean | null;
  department: string | null;
  managerName: string | null;
}

export interface EmployeeDetail {
  id: string;
  firstName: string | null;
  lastName: string | null;
  gender: string | null;
  ethnicity: string | null;
  dob: string | null;
  residence: {
    line1: string | null;
    line2: string | null;
    city: string | null;
    state: string | null;
    postal_code: string | null;
    country: string | null;
  } | null;
  emails: Array<{ data: string | null; type: string | null }>;
  phoneNumbers: Array<{ data: string | null; type: string | null }>;
  title: string | null;
  department: string | null;
  employmentType: string | null;
  isActive: boolean | null;
  startDate: string | null;
  endDate: string | null;
  income: {
    amount: number | null;
    currency: string | null;
    unit: string | null;
  } | null;
}

export const PROVIDERS = [
  { id: "adp_workforce_now", label: "ADP Workforce Now" },
  { id: "gusto", label: "Gusto" },
  { id: "bamboo_hr", label: "BambooHR" },
] as const;
