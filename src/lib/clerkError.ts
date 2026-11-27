export function clerkIdentifier(value: string): string {
  return value
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function clerkMessage(error: unknown): string {
  if (!error || typeof error !== 'object')
    return 'No se pudo completar la acción.';
  const record = error as {
    message?: string;
    errors?: { code?: string; message?: string; longMessage?: string }[];
  };
  const first = record.errors?.[0];
  const blob =
    `${first?.code ?? ''} ${first?.message ?? ''} ${first?.longMessage ?? ''} ${record.message ?? ''}`.toLowerCase();
  if (
    blob.includes('password') &&
    (blob.includes('incorrect') || blob.includes('invalid'))
  ) {
    return 'Nickname o contraseña incorrectos.';
  }
  if (blob.includes('identifier') && blob.includes('not_found'))
    return 'Nickname o contraseña incorrectos.';
  if (
    blob.includes('not verified') ||
    blob.includes('verification') ||
    blob.includes('unverified')
  ) {
    return 'El correo aún no está confirmado.';
  }
  if (blob.includes('form_password_pwned') || blob.includes('password')) {
    return 'Elige otra contraseña e inténtalo de nuevo.';
  }
  return 'No se pudo completar la acción. Revisa los datos e inténtalo de nuevo.';
}
