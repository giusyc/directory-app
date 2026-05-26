export class NotImplementedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotImplementedError";
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (res.status === 501) {
    const body = await res.json() as { message?: string };
    throw new NotImplementedError(body.message ?? "This provider does not support this endpoint.");
  }
  if (!res.ok) throw new Error(`Server error: ${res.status}`);
  return res.json() as Promise<T>;
}

export async function createSandboxConnection(providerId: string) {
  const res = await fetch("/api/sandbox/connect", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ providerId }),
  });
  if (!res.ok) throw new Error(`Server error: ${res.status}`);
  return res.json();
}

export async function fetchCompany(providerId: string) {
  const res = await fetch("/api/company", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ providerId }),
  });
  return handleResponse<import("../types").CompanyData>(res);
}

export async function fetchDirectory(providerId: string) {
  const res = await fetch("/api/directory", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ providerId }),
  });
  return handleResponse<import("../types").EmployeeRow[]>(res);
}

export async function fetchEmployeeDetail(providerId: string, individualId: string) {
  const res = await fetch("/api/employee-detail", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ providerId, individualId }),
  });
  return handleResponse<import("../types").EmployeeDetail>(res);
}
