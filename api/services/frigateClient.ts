export class FrigateError extends Error {
  constructor(
    message: string,
    readonly statusCode = 502,
    readonly code = 'FRIGATE_ERROR',
  ) {
    super(message);
    this.name = 'FrigateError';
  }
}

function getBaseUrl(): string {
  const base = process.env.FRIGATE_BASE_URL?.replace(/\/+$/, '');
  if (!base) {
    throw new FrigateError('Frigate base URL not configured', 503, 'FRIGATE_NOT_CONFIGURED');
  }
  return base;
}

function buildHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  const apiKey = process.env.FRIGATE_API_KEY;
  if (apiKey) {
    headers['X-API-Key'] = apiKey;
  }
  return headers;
}

export async function frigateFetch<T>(path: string): Promise<T> {
  const url = `${getBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`;
  let response: Response;
  try {
    response = await fetch(url, { headers: buildHeaders() });
  } catch {
    throw new FrigateError('Unable to reach Frigate', 502, 'FRIGATE_UNREACHABLE');
  }
  if (!response.ok) {
    throw new FrigateError(
      `Frigate returned ${response.status}`,
      response.status >= 500 ? 502 : response.status,
      'FRIGATE_HTTP_ERROR',
    );
  }
  return (await response.json()) as T;
}

export type FrigateStats = {
  cameras?: Record<string, { camera_fps?: number; detection_fps?: number; pid?: number; process_fps?: number }>;
  cpu_usages?: Record<string, unknown>;
  service?: { uptime?: number; version?: string };
  detectors?: Record<string, unknown>;
};

export type FrigateConfig = {
  cameras?: Record<
    string,
    {
      enabled?: boolean;
      ffmpeg?: { inputs?: { path?: string }[] };
      detect?: { width?: number; height?: number };
      objects?: { track?: string[] };
    }
  >;
};

export type FrigateEvent = {
  id: string;
  camera: string;
  label: string;
  start_time: number;
  end_time?: number | null;
  has_snapshot?: boolean;
  has_clip?: boolean;
  top_score?: number;
};

export function sanitizeCameras(config: FrigateConfig) {
  const cameras = config.cameras ?? {};
  return Object.entries(cameras).map(([name, cam]) => ({
    name,
    enabled: cam.enabled ?? true,
    detect: cam.detect ?? null,
    objects: cam.objects?.track ?? [],
  }));
}

export function summarizeStats(stats: FrigateStats) {
  const cameras = stats.cameras ?? {};
  const entries = Object.entries(cameras);
  return {
    cameraCount: entries.length,
    onlineCount: entries.filter(([, c]) => (c.camera_fps ?? 0) > 0 || (c.process_fps ?? 0) > 0).length,
    service: stats.service ?? null,
    detectors: stats.detectors ?? null,
  };
}
