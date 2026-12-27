-- SOS Esmeraldas: esquema de Supabase.
-- Pegar completo en SQL Editor y ejecutar una vez. Se puede volver a ejecutar sin dañar datos.
--
-- Quién puede hacer qué:
--   Público (sin sesión): registrar una donación, enviar un pedido de ayuda con fotos,
--                         ver el total recaudado, las donaciones CONFIRMADAS y los gastos.
--   Equipo (admins):      ver todos los registros y pedidos, confirmar donaciones,
--                         cambiar estados y publicar gastos con factura.

-- ── Administradores ─────────────────────────────────────────────
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;  -- sin políticas: nadie la lee por la API

create or replace function public.es_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ── Donaciones ──────────────────────────────────────────────────
create table if not exists public.donaciones (
  id uuid primary key default gen_random_uuid(),
  creado timestamptz not null default now(),
  nombre text not null check (char_length(nombre) between 1 and 80),
  publicar_como text not null default 'Anónimo' check (char_length(publicar_como) between 1 and 80),
  monto numeric(10, 2) not null check (monto > 0 and monto < 100000),
  fecha date not null,
  comprobante text not null check (char_length(comprobante) between 1 and 40),
  comprobante_foto text check (comprobante_foto is null or comprobante_foto like 'comprobantes/%'),
  contacto text not null check (char_length(contacto) between 1 and 80),
  mensaje text check (mensaje is null or char_length(mensaje) <= 140),
  estado text not null default 'pendiente' check (estado in ('pendiente', 'verificada', 'rechazada'))
);
alter table public.donaciones enable row level security;

drop policy if exists "donaciones: cualquiera registra" on public.donaciones;
create policy "donaciones: cualquiera registra" on public.donaciones
  for insert to anon, authenticated with check (estado = 'pendiente');
drop policy if exists "donaciones: el equipo lee" on public.donaciones;
create policy "donaciones: el equipo lee" on public.donaciones
  for select to authenticated using (public.es_admin());
drop policy if exists "donaciones: el equipo actualiza" on public.donaciones;
create policy "donaciones: el equipo actualiza" on public.donaciones
  for update to authenticated using (public.es_admin()) with check (public.es_admin());
drop policy if exists "donaciones: el equipo borra" on public.donaciones;
create policy "donaciones: el equipo borra" on public.donaciones
  for delete to authenticated using (public.es_admin());

-- ── Pedidos de ayuda ────────────────────────────────────────────
create table if not exists public.pedidos (
  id uuid primary key default gen_random_uuid(),
  creado timestamptz not null default now(),
  nombre text not null check (char_length(nombre) between 1 and 80),
  contacto text not null check (char_length(contacto) between 1 and 40),
  canton text check (canton is null or char_length(canton) <= 40),
  sector text not null check (char_length(sector) between 1 and 160),
  personas int not null check (personas between 1 and 200),
  necesidades text[] not null default '{}' check (cardinality(necesidades) <= 10),
  mensaje text not null check (char_length(mensaje) between 1 and 1500),
  fotos text[] not null default '{}' check (cardinality(fotos) <= 4),
  estado text not null default 'nuevo' check (estado in ('nuevo', 'en_proceso', 'atendido')),
  nota text check (nota is null or char_length(nota) <= 1000)
);
alter table public.pedidos enable row level security;

drop policy if exists "pedidos: cualquiera envía" on public.pedidos;
create policy "pedidos: cualquiera envía" on public.pedidos
  for insert to anon, authenticated with check (estado = 'nuevo' and nota is null);
drop policy if exists "pedidos: el equipo lee" on public.pedidos;
create policy "pedidos: el equipo lee" on public.pedidos
  for select to authenticated using (public.es_admin());
drop policy if exists "pedidos: el equipo actualiza" on public.pedidos;
create policy "pedidos: el equipo actualiza" on public.pedidos
  for update to authenticated using (public.es_admin()) with check (public.es_admin());
drop policy if exists "pedidos: el equipo borra" on public.pedidos;
create policy "pedidos: el equipo borra" on public.pedidos
  for delete to authenticated using (public.es_admin());

-- ── Gastos (públicos) ───────────────────────────────────────────
create table if not exists public.gastos (
  id uuid primary key default gen_random_uuid(),
  creado timestamptz not null default now(),
  fecha date not null,
  concepto text not null check (char_length(concepto) between 1 and 200),
  categoria text not null default 'Otros' check (char_length(categoria) <= 40),
  proveedor text check (proveedor is null or char_length(proveedor) <= 120),
  monto numeric(10, 2) not null check (monto > 0),
  factura_path text,
  entregado_en text check (entregado_en is null or char_length(entregado_en) <= 160)
);
alter table public.gastos enable row level security;

drop policy if exists "gastos: todos leen" on public.gastos;
create policy "gastos: todos leen" on public.gastos
  for select to anon, authenticated using (true);
drop policy if exists "gastos: el equipo escribe" on public.gastos;
create policy "gastos: el equipo escribe" on public.gastos
  for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- ── Lo que ve el público de las donaciones ──────────────────────
-- Solo las confirmadas, y solo nombre a publicar, monto, fecha y mensaje.
create or replace function public.resumen_publico() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'recaudado', coalesce(sum(monto) filter (where estado = 'verificada'), 0),
    'donaciones', count(*) filter (where estado = 'verificada'),
    'pendientes', count(*) filter (where estado = 'pendiente')
  ) from public.donaciones;
$$;

create or replace function public.donantes_publicos()
returns table (publicar_como text, monto numeric, fecha date, mensaje text)
language sql stable security definer set search_path = public as $$
  select publicar_como, monto, fecha, mensaje
  from public.donaciones where estado = 'verificada'
  order by fecha desc, creado desc;
$$;

-- ── Permisos de la API ──────────────────────────────────────────
grant usage on schema public to anon, authenticated;
revoke all on public.donaciones, public.pedidos, public.gastos, public.admins from anon, authenticated;
grant insert on public.donaciones, public.pedidos to anon, authenticated;
grant select, update, delete on public.donaciones, public.pedidos to authenticated;
grant select on public.gastos to anon, authenticated;
grant insert, update, delete on public.gastos to authenticated;
revoke execute on function public.es_admin(), public.resumen_publico(), public.donantes_publicos() from public, anon, authenticated;
grant execute on function public.es_admin() to authenticated;
grant execute on function public.resumen_publico(), public.donantes_publicos() to anon, authenticated;

-- ── Archivos ────────────────────────────────────────────────────
-- "privado": comprobantes de donación y fotos de pedidos. Solo el equipo los ve.
-- "facturas": facturas de las compras. Públicas.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('privado', 'privado', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('facturas', 'facturas', true, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update set
  public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Tope de archivos subidos por el público: cantidad por hora y espacio total.
create or replace function public.cupo_subidas_ok() returns boolean
language sql stable security definer set search_path = public, storage as $$
  select (select count(*) from storage.objects where bucket_id = 'privado' and created_at > now() - interval '1 hour') < 600
     and (select coalesce(sum((metadata->>'size')::bigint), 0) from storage.objects where bucket_id = 'privado') < 700 * 1024 * 1024;
$$;
revoke all on function public.cupo_subidas_ok() from public;
grant execute on function public.cupo_subidas_ok() to anon, authenticated;

drop policy if exists "privado: cualquiera sube" on storage.objects;
create policy "privado: cualquiera sube" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'privado'
    and (storage.foldername(name))[1] = any (array['comprobantes', 'pedidos'])
    and public.cupo_subidas_ok());
drop policy if exists "privado: el equipo lee" on storage.objects;
create policy "privado: el equipo lee" on storage.objects
  for select to authenticated using (bucket_id = 'privado' and public.es_admin());
drop policy if exists "privado: el equipo borra" on storage.objects;
create policy "privado: el equipo borra" on storage.objects
  for delete to authenticated using (bucket_id = 'privado' and public.es_admin());
drop policy if exists "facturas: el equipo sube" on storage.objects;
create policy "facturas: el equipo sube" on storage.objects
  for insert to authenticated with check (bucket_id = 'facturas' and public.es_admin());
drop policy if exists "facturas: el equipo borra" on storage.objects;
create policy "facturas: el equipo borra" on storage.objects
  for delete to authenticated using (bucket_id = 'facturas' and public.es_admin());

-- ── Último paso: nombrar al administrador ───────────────────────
-- 1) En Authentication > Users crea el usuario del equipo (correo y contraseña).
-- 2) En Authentication > Sign In / Providers desactiva "Allow new users to sign up".
-- 3) Ejecuta esto con el correo de ese usuario:
--
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'CORREO_DEL_ADMIN'
--   on conflict do nothing;

-- ───────── Límites contra envíos masivos ─────────
create index if not exists donaciones_creado_idx on public.donaciones (creado);
create index if not exists pedidos_creado_idx on public.pedidos (creado);

create or replace function public.limitar_envios() returns trigger
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  -- La fecha de registro la pone el servidor: quien no es del equipo no puede falsearla.
  if not coalesce(public.es_admin(), false) then new.creado := now(); end if;
  execute format('select count(*) from public.%I where creado > now() - interval ''1 hour''', tg_table_name) into n;
  if n >= 300 then
    raise exception 'Demasiados envíos en la última hora. Intenta de nuevo más tarde.' using errcode = 'P0001';
  end if;
  return new;
end $$;
revoke all on function public.limitar_envios() from public, anon, authenticated;

drop trigger if exists limitar_envios on public.donaciones;
create trigger limitar_envios before insert on public.donaciones for each row execute function public.limitar_envios();
drop trigger if exists limitar_envios on public.pedidos;
create trigger limitar_envios before insert on public.pedidos for each row execute function public.limitar_envios();

-- Las fotos de un pedido solo pueden apuntar a la carpeta de pedidos.
alter table public.pedidos drop constraint if exists pedidos_fotos_ruta;
alter table public.pedidos add constraint pedidos_fotos_ruta
  check (array_to_string(fotos, '|') ~ '^(pedidos/[A-Za-z0-9._/-]+(\||$))*$');

-- Todo lo que la portada necesita, en una sola consulta.
create or replace function public.portada_publica() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'resumen', public.resumen_publico(),
    'donantes', coalesce((select json_agg(d) from public.donantes_publicos() d), '[]'::json),
    'gastos', coalesce((select json_agg(g order by g.fecha desc) from public.gastos g), '[]'::json)
  );
$$;
revoke all on function public.portada_publica() from public;
grant execute on function public.portada_publica() to anon, authenticated;

-- ───────── Entregas: fotos y relato de la ayuda que ya llegó ─────────
create table if not exists public.entregas (
  id uuid primary key default gen_random_uuid(),
  creado timestamptz not null default now(),
  fecha date not null,
  lugar text not null check (char_length(lugar) between 1 and 160),
  descripcion text not null check (char_length(descripcion) between 1 and 600),
  fotos text[] not null default '{}' check (cardinality(fotos) between 1 and 4
    and array_to_string(fotos, '|') ~ '^([A-Za-z0-9._-]+(\||$))+$')
);
alter table public.entregas enable row level security;
drop policy if exists "entregas: todos leen" on public.entregas;
create policy "entregas: todos leen" on public.entregas for select to anon, authenticated using (true);
drop policy if exists "entregas: el equipo escribe" on public.entregas;
create policy "entregas: el equipo escribe" on public.entregas for all to authenticated
  using (public.es_admin()) with check (public.es_admin());
revoke all on public.entregas from anon, authenticated;
grant select on public.entregas to anon, authenticated;
grant insert, update, delete on public.entregas to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('entregas', 'entregas', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
drop policy if exists "entregas: el equipo sube" on storage.objects;
create policy "entregas: el equipo sube" on storage.objects
  for insert to authenticated with check (bucket_id = 'entregas' and public.es_admin());
drop policy if exists "entregas: el equipo lee" on storage.objects;
create policy "entregas: el equipo lee" on storage.objects
  for select to authenticated using (bucket_id = 'entregas' and public.es_admin());
drop policy if exists "entregas: el equipo borra" on storage.objects;
create policy "entregas: el equipo borra" on storage.objects
  for delete to authenticated using (bucket_id = 'entregas' and public.es_admin());

-- La portada trae también las entregas en la misma consulta.
create or replace function public.portada_publica() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'resumen', public.resumen_publico(),
    'donantes', coalesce((select json_agg(d) from public.donantes_publicos() d), '[]'::json),
    'gastos', coalesce((select json_agg(g order by g.fecha desc) from public.gastos g), '[]'::json),
    'entregas', coalesce((select json_agg(e order by e.fecha desc, e.creado desc) from public.entregas e), '[]'::json)
  );
$$;
