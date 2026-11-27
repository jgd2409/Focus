import { createClerkClient } from '@clerk/backend';

import { clerkIdentifier } from '@/lib/clerkError';
import { jsonError } from '@/server/http';

const WRONG = 'Nickname o contraseña incorrectos.';

export async function POST(request: Request) {
  let identifier = '';
  let password = '';
  try {
    const body = (await request.json()) as {
      identifier?: string;
      password?: string;
    };
    identifier = clerkIdentifier(body.identifier ?? '');
    password = body.password ?? '';
  } catch {
    return jsonError(WRONG, 401);
  }
  if (!identifier || !password) return jsonError(WRONG, 401);

  const secretKey = process.env.CLERK_SECRET_KEY;
  if (!secretKey) return jsonError('Falta la configuración del servidor.', 503);
  const clerk = createClerkClient({ secretKey });

  let userId = '';
  try {
    const user = await findUser(clerk, identifier);
    if (!user) return jsonError(WRONG, 401);
    await clerk.users.verifyPassword({ userId: user.id, password });
    userId = user.id;
  } catch {
    return jsonError(WRONG, 401);
  }

  try {
    const signInToken = await clerk.signInTokens.createSignInToken({
      userId,
      expiresInSeconds: 60,
    });
    return Response.json({ ticket: signInToken.token });
  } catch {
    return jsonError('No se pudo abrir la sesión.', 500);
  }
}

async function findUser(
  clerk: ReturnType<typeof createClerkClient>,
  identifier: string,
) {
  const byUsername = await clerk.users.getUserList({
    username: [identifier],
    limit: 1,
  });
  if (byUsername.data[0]) return byUsername.data[0];
  if (!identifier.includes('@')) return null;
  const byEmail = await clerk.users.getUserList({
    emailAddress: [identifier],
    limit: 1,
  });
  return byEmail.data[0] ?? null;
}
