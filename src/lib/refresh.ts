import "server-only";
import { api, type ApiResult } from "./api";

export type Tokens = { access_token: string; refresh_token: string; token_type: string };

const inflight = new Map<string, Promise<ApiResult<Tokens>>>();

export function refreshOnce(refreshToken: string): Promise<ApiResult<Tokens>> {
  let p = inflight.get(refreshToken);
  if (!p) {
    p = api<Tokens>("/auth/refresh", { json: { refresh_token: refreshToken } });
    inflight.set(refreshToken, p);
    setTimeout(() => inflight.delete(refreshToken), 15_000);
  }
  return p;
}