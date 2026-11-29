/// <reference types="node" />
/**
 * Vercel health check. The Express server has its own `/api/health`, but a
 * static Vercel deployment needs a real function for the same path.
 */

type VercelLikeResponse = {
  status: (code: number) => VercelLikeResponse;
  json: (payload: unknown) => void;
};

export default function handler(
  _req: unknown,
  res: VercelLikeResponse,
): void {
  res.status(200).json({ ok: true });
}
