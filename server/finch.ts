import Finch from "@tryfinch/finch-api";

const client = new Finch({
  clientID: process.env.FINCH_CLIENT_ID,
  clientSecret: process.env.FINCH_CLIENT_SECRET,
});

export async function createSandboxConnection(providerId: string) {
  const connection = await client.sandbox.connections.create({
    provider_id: providerId,
    products: ["company", "directory", "individual", "employment"],
  });
  return {
    accountId: connection.connection_id,
    accessToken: connection.access_token,
    providerId: connection.provider_id,
    products: connection.products,
  };
}

function tokenClient(accessToken: string) {
  return new Finch({ accessToken });
}

export async function getCompany(accessToken: string) {
  const company = await tokenClient(accessToken).hris.company.retrieve();
  return {
    id: company.id,
    legalName: company.legal_name,
    ein: company.ein,
    primaryEmail: company.primary_email,
    departments: company.departments,
  };
}

export class FinchNotImplementedError extends Error {
  constructor(endpoint: string) {
    super(`This provider does not support the ${endpoint} endpoint.`);
    this.name = "FinchNotImplementedError";
  }
}

export async function getDirectory(accessToken: string) {
  const res = await fetch("https://api.tryfinch.com/employer/directory", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Finch-API-Version": "2020-09-17",
    },
  });
  if (res.status === 501) throw new FinchNotImplementedError("directory");
  const data = await res.json() as {
    individuals: Array<{
      id: string;
      first_name: string | null;
      last_name: string | null;
      is_active: boolean | null;
      department: { name: string | null } | null;
      manager: { id: string } | null;
    }>;
  };
  const individuals = data.individuals ?? [];

  const nameById = new Map<string, string>();
  for (const ind of individuals) {
    if (ind.id) {
      nameById.set(ind.id, `${ind.first_name ?? ""} ${ind.last_name ?? ""}`.trim());
    }
  }

  return individuals.map((ind) => ({
    id: ind.id,
    firstName: ind.first_name,
    lastName: ind.last_name,
    isActive: ind.is_active,
    department: ind.department?.name ?? null,
    managerName: ind.manager?.id ? (nameById.get(ind.manager.id) ?? null) : null,
  }));
}

export async function getIndividualDetail(accessToken: string, individualId: string) {
  const tc = tokenClient(accessToken);
  const [individualRes, employmentRes] = await Promise.all([
    tc.hris.individuals.retrieveMany({ requests: [{ individual_id: individualId }] }),
    tc.hris.employments.retrieveMany({ requests: [{ individual_id: individualId }] }),
  ]);
  const individualBody = individualRes.responses?.[0]?.body;
  const employmentBody = employmentRes.responses?.[0]?.body;
  const individual = individualBody && !("code" in individualBody) ? individualBody : null;
  const employment = employmentBody && !("code" in employmentBody) ? employmentBody : null;
  return {
    id: individualId,
    firstName: individual?.first_name ?? null,
    lastName: individual?.last_name ?? null,
    gender: individual?.gender ?? null,
    ethnicity: individual?.ethnicity ?? null,
    dob: individual?.dob ?? null,
    residence: individual?.residence ?? null,
    emails: individual?.emails ?? [],
    phoneNumbers: individual?.phone_numbers ?? [],
    title: employment?.title ?? null,
    department: employment?.department?.name ?? null,
    startDate: employment?.start_date ?? null,
    endDate: employment?.end_date ?? null,
    employmentType: employment?.employment?.type ?? null,
    isActive: employment?.is_active ?? null,
    income: employment?.income ?? null,
  };
}
