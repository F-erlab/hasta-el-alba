-- Top del desafío del día de "Hasta el alba".
-- Pegar entero en Supabase > SQL Editor > Run. Se ejecuta una sola vez, después de top.sql.
-- Igual que el top: nadie lee ni escribe la tabla directamente, solo con las dos funciones de abajo.

create table public.desafio (
  id uuid not null references public.jugadores (id) on delete cascade,  -- si sale del top, se borra también
  dia date not null,                                                     -- día del desafío, hora de Paraguay
  tiempo integer not null check (tiempo between 0 and 14400),            -- lo mejor que aguantó ese día, en segundos
  bajas integer not null default 0 check (bajas between 0 and 1000000),  -- criaturas de esa misma partida
  actualizado timestamptz not null default now(),
  primary key (id, dia)
);
create index desafio_dia on public.desafio (dia, tiempo desc);

alter table public.desafio enable row level security;
revoke all on public.desafio from anon, authenticated;

-- Anota el tiempo si es mejor que el que tenía ese día. Devuelve el puesto del día.
-- Solo acepta el día de hoy o el de ayer (por si se jugó cerca de la medianoche).
create function public.anotar_desafio(
  p_id uuid, p_clave text, p_dia date, p_tiempo integer, p_bajas integer
) returns json
language plpgsql security definer set search_path = ''
as $$
declare
  v_hoy date := (now() at time zone 'America/Asuncion')::date;
  v_puesto integer;
begin
  if not exists (select 1 from public.jugadores where id = p_id and clave = sha256(convert_to(p_clave, 'UTF8'))) then
    return json_build_object('r', 'clave_incorrecta');
  end if;
  if p_dia is null or p_dia not between v_hoy - 1 and v_hoy + 1 then
    return json_build_object('r', 'dia_invalido');
  end if;

  insert into public.desafio as d (id, dia, tiempo, bajas)
  values (p_id, p_dia, p_tiempo, p_bajas)
  on conflict (id, dia) do update
    set tiempo = excluded.tiempo, bajas = excluded.bajas, actualizado = now()
    where excluded.tiempo > d.tiempo;

  select puesto into v_puesto from (
    select id, row_number() over (order by tiempo desc, bajas desc, actualizado, id) as puesto
    from public.desafio where dia = p_dia
  ) t where t.id = p_id;

  return json_build_object('r', 'ok', 'puesto', v_puesto);
exception
  when check_violation or not_null_violation then return json_build_object('r', 'datos_invalidos');
end;
$$;

-- Los 10 primeros del día, más el puesto propio si está más abajo.
create function public.ver_desafio(p_dia date, p_id uuid default null) returns json
language sql stable security definer set search_path = ''
as $$
  with t as (
    select d.id, j.apodo, d.tiempo,
      row_number() over (order by d.tiempo desc, d.bajas desc, d.actualizado, d.id) as puesto
    from public.desafio d join public.jugadores j on j.id = d.id
    where d.dia = p_dia and d.tiempo > 0
  )
  select coalesce(json_agg(json_build_object('puesto', puesto, 'apodo', apodo, 'valor', tiempo, 'yo', coalesce(id = p_id, false)) order by puesto), '[]'::json)
  from t where puesto <= 10 or id = p_id;
$$;

revoke execute on function public.anotar_desafio(uuid, text, date, integer, integer) from public;
revoke execute on function public.ver_desafio(date, uuid) from public;
grant execute on function public.anotar_desafio(uuid, text, date, integer, integer) to anon;
grant execute on function public.ver_desafio(date, uuid) to anon;
