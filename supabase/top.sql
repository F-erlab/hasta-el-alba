-- Top de jugadores de "Hasta el alba".
-- Pegar entero en Supabase > SQL Editor > Run. Se ejecuta una sola vez.
-- Nadie lee ni escribe la tabla directamente: solo se usan las tres funciones de abajo.

create table public.jugadores (
  id uuid primary key,
  clave bytea not null,            -- huella de la clave secreta que guarda cada teléfono
  apodo text not null check (apodo ~ '^[A-Za-z0-9ÁÉÍÓÚÜÑÃẼĨÕŨỸáéíóúüñãẽĩõũỹ _-]{3,14}$'),
  tiempo integer not null default 0 check (tiempo between 0 and 14400),       -- mejor partida, en segundos
  bajas integer not null default 0 check (bajas between 0 and 10000000),      -- criaturas vencidas en total
  plata integer not null default 0 check (plata between 0 and 10000000),      -- monedas ganadas en total
  creado timestamptz not null default now(),
  actualizado timestamptz not null default now()
);
create unique index jugadores_apodo on public.jugadores (lower(apodo));

alter table public.jugadores enable row level security;
revoke all on public.jugadores from anon, authenticated;

-- Crea al jugador o actualiza sus puntajes. Un puntaje nunca baja.
create function public.anotar(
  p_id uuid, p_clave text, p_apodo text, p_tiempo integer, p_bajas integer, p_plata integer
) returns text
language plpgsql security definer set search_path = ''
as $$
declare
  v_apodo text := btrim(regexp_replace(p_apodo, '\s+', ' ', 'g'));
  v_huella bytea := sha256(convert_to(p_clave, 'UTF8'));
  v_actual bytea;
begin
  if p_id is null or p_clave is null or length(p_clave) not between 32 and 100 then
    return 'datos_invalidos';
  end if;

  select clave into v_actual from public.jugadores where id = p_id for update;

  if found and v_actual <> v_huella then
    return 'clave_incorrecta';
  elsif found then
    update public.jugadores set
      apodo = v_apodo,
      tiempo = greatest(tiempo, p_tiempo),
      bajas = greatest(bajas, p_bajas),
      plata = greatest(plata, p_plata),
      actualizado = now()
    where id = p_id;
  else
    insert into public.jugadores (id, clave, apodo, tiempo, bajas, plata)
    values (p_id, v_huella, v_apodo, p_tiempo, p_bajas, p_plata);
  end if;
  return 'ok';
exception
  when unique_violation then return 'apodo_usado';
  when check_violation or not_null_violation then return 'datos_invalidos';
end;
$$;

-- Los 10 primeros de cada top, más el puesto propio si está más abajo.
create function public.ver_top(p_id uuid default null) returns json
language sql stable security definer set search_path = ''
as $$
  with t as (
    select id, apodo, tiempo, bajas, plata,
      row_number() over (order by tiempo desc, creado, id) as pt,
      row_number() over (order by bajas desc, creado, id) as pb,
      row_number() over (order by plata desc, creado, id) as pp
    from public.jugadores
  )
  select json_build_object(
    'tiempo', (select coalesce(json_agg(json_build_object('puesto', pt, 'apodo', apodo, 'valor', tiempo, 'yo', coalesce(id = p_id, false)) order by pt), '[]'::json)
               from t where tiempo > 0 and (pt <= 10 or id = p_id)),
    'bajas', (select coalesce(json_agg(json_build_object('puesto', pb, 'apodo', apodo, 'valor', bajas, 'yo', coalesce(id = p_id, false)) order by pb), '[]'::json)
              from t where bajas > 0 and (pb <= 10 or id = p_id)),
    'plata', (select coalesce(json_agg(json_build_object('puesto', pp, 'apodo', apodo, 'valor', plata, 'yo', coalesce(id = p_id, false)) order by pp), '[]'::json)
              from t where plata > 0 and (pp <= 10 or id = p_id))
  );
$$;

-- Para quien quiera salir del top: borra su apodo y sus puntajes.
create function public.salir_del_top(p_id uuid, p_clave text) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.jugadores
  where id = p_id and clave = sha256(convert_to(p_clave, 'UTF8'));
  return found;
end;
$$;

revoke execute on function public.anotar(uuid, text, text, integer, integer, integer) from public;
revoke execute on function public.ver_top(uuid) from public;
revoke execute on function public.salir_del_top(uuid, text) from public;
grant execute on function public.anotar(uuid, text, text, integer, integer, integer) to anon;
grant execute on function public.ver_top(uuid) to anon;
grant execute on function public.salir_del_top(uuid, text) to anon;
