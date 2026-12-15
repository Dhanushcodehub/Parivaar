import type { Apartment, ApiError, Complaint, MaintenanceInvoice, Paginated } from "@parivaar/shared-types";

export interface ApiClientOptions {
  baseUrl: string;
  getAccessToken?: () => string | null | undefined;
  fetchImpl?: typeof fetch;
}

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, error: ApiError) {
    super(error.message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = error.code;
  }
}

/** Small typed client. Every apartment scoped call passes the apartment id. */
export class ParivaarApiClient {
  private readonly baseUrl: string;
  private readonly getAccessToken: ApiClientOptions["getAccessToken"];
  private readonly fetchImpl: typeof fetch;

  constructor(options: ApiClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/$/, "");
    this.getAccessToken = options.getAccessToken;
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  health(): Promise<{ status: string; uptime: number }> {
    return this.request<{ status: string; uptime: number }>("/health");
  }

  myApartments(): Promise<Apartment[]> {
    return this.request<Apartment[]>("/me/apartments");
  }

  complaints(apartmentId: string, page = 1): Promise<Paginated<Complaint>> {
    return this.request<Paginated<Complaint>>(`/apartments/${apartmentId}/complaints?page=${page}`);
  }

  invoices(apartmentId: string): Promise<MaintenanceInvoice[]> {
    return this.request<MaintenanceInvoice[]>(`/apartments/${apartmentId}/invoices`);
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = this.getAccessToken?.();
    const headers = new Headers(init.headers);
    headers.set("Accept", "application/json");
    if (init.body) headers.set("Content-Type", "application/json");
    if (token) headers.set("Authorization", `Bearer ${token}`);

    const response = await this.fetchImpl(`${this.baseUrl}${path}`, { ...init, headers });

    if (!response.ok) {
      let error: ApiError = { code: "unknown_error", message: response.statusText };
      try {
        error = (await response.json()) as ApiError;
      } catch {
        // keep the default error
      }
      throw new ApiClientError(response.status, error);
    }

    return (await response.json()) as T;
  }
}
