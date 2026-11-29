const CROCKFORD_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

const ULID_LENGTH = 26;

const TIME_LENGTH = 10;

const RANDOM_LENGTH = ULID_LENGTH - TIME_LENGTH;

function encodeTime(now: number): string {
  let time = now;
  let out = "";
  for (let i = 0; i < TIME_LENGTH; i++) {
    out = CROCKFORD_ALPHABET[time % 32] + out;
    time = Math.floor(time / 32);
  }
  return out;
}

function encodeRandom(): string {
  let out = "";
  for (let i = 0; i < RANDOM_LENGTH; i++) {
    out += CROCKFORD_ALPHABET[Math.floor(Math.random() * 32)];
  }
  return out;
}

export function generateUlid(now: number = Date.now()): string {
  return encodeTime(now) + encodeRandom();
}

export function isValidUlid(value: unknown): value is string {
  if (typeof value !== "string" || value.length !== ULID_LENGTH) return false;
  for (const ch of value) {
    if (!CROCKFORD_ALPHABET.includes(ch)) return false;
  }
  return true;
}

export interface CorrelationIds {
  readonly request_id: string;
}

export interface IncomingRequestMeta {
  readonly requestId?: unknown;
}

export function resolveCorrelationId(
  incoming: IncomingRequestMeta,
): CorrelationIds {
  const raw = incoming.requestId;
  if (typeof raw === "string" && raw.trim().length > 0) {
    return { request_id: raw.trim() };
  }
  return { request_id: generateUlid() };
}
