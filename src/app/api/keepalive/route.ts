import prisma from '@/lib/prisma';

/**
 * Mantiene despierto el proyecto de Supabase.
 *
 * El plan gratuito pausa el proyecto entero tras una semana sin actividad, y
 * reactivarlo es manual. Un portfolio con pocas visitas al mes puede quedarse
 * una semana sin una sola escritura sin que pase nada raro — de hecho ya pasó —
 * y ahí la analítica se apaga justo cuando uno cree que está midiendo.
 *
 * No sirve pegarle a /api/heartbeat: devuelve ok sin tocar la base. Hace falta
 * una consulta real, y por eso este endpoint vive acá dentro y no en otro
 * proyecto: acá el cliente de Prisma ya está configurado y no hay que repartir
 * credenciales de la base por ahí.
 *
 * Un `select 1` no lee ni escribe datos: solo le recuerda a Supabase que el
 * proyecto está vivo.
 *
 * Archivo nuevo, no modificado: al traer cambios de upstream no genera
 * conflictos.
 */
export async function GET(request: Request) {
  // Vercel firma las llamadas de cron cuando CRON_SECRET está definido. Si no
  // lo está, el endpoint queda abierto — que tampoco es grave, porque lo único
  // que puede hacer un extraño es despertar la base.
  const secret = process.env.CRON_SECRET;

  if (secret && request.headers.get('authorization') !== `Bearer ${secret}`) {
    return Response.json({ ok: false }, { status: 401 });
  }

  try {
    await prisma.client.$queryRaw`select 1`;

    return Response.json({ ok: true, at: new Date().toISOString() });
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
