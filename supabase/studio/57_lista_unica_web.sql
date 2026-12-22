-- 57 · Una sola lista para la página web y el catálogo al por mayor (21-dic-2026)
-- Antes la tienda llevaba sus precios y estados escritos en tienda.html y el catálogo mayorista los
-- suyos en tienda_mayoristas_items: se contradecían (un modelo «a la venta» en una y «agotado» en la otra).
-- Ahora las dos leen tienda_mayoristas_items. El repositorio es PÚBLICO: aquí no va ningún precio al por mayor.
-- Una fila por artículo con dos casillas: `disponible` (catálogo al por mayor) y `disponible_web` (página web),
-- porque un modelo puede venderse al detalle y no ofrecerse al por mayor. Al aplicarla no cambia nada de lo publicado.
--   · tienda_catalogo_publico() → lo que ve cualquiera. NUNCA devuelve el precio al por mayor.
--   · tienda_lista_ver() / tienda_lista_guardar() → pantalla «Lista web» del POS, solo administrador y gerente.

alter table public.tienda_mayoristas_items
  add column if not exists precio_detalle  numeric(12,2) check (precio_detalle is null or precio_detalle > 0),
  add column if not exists disponible_web  boolean not null default false,
  add column if not exists estado          text check (estado is null or estado in ('camino','ultima','unico')),
  add column if not exists actualizado_por text;

-- Precio de cliente final, disponibilidad y estado: los mismos que tienda.html ya publicaba. No toca `precio` ni `disponible`.
update public.tienda_mayoristas_items i
   set precio_detalle = v.det, estado = v.est, disponible_web = v.det is not null
  from (values
    (1,null::numeric,'camino'),(2,null,'camino'),(3,null,'camino'),
    (4,29000,null),(5,29000,null),(6,29000,null),(7,33000,'ultima'),(8,23000,null),(9,24000,null),(10,null,null),
    (11,240000,'unico'),(12,160000,'unico'),
    (28,null,null),(13,14990,null),(14,21990,null),(15,25000,null),(16,34000,null),
    (17,null,null),(18,null,null),(19,40000,null),(20,null,null),(21,24000,null),
    (22,5990,null),(23,3900,null),(24,3900,null),(25,3900,null),(26,8500,null),(27,2800,null)
  ) v(id,det,est)
 where i.id = v.id and i.precio_detalle is null and i.estado is null and i.actualizado_por is null;

create or replace function public.tienda_catalogo_publico()
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', id, 'precio', precio_detalle, 'disponible', disponible_web, 'estado', estado) order by orden, id), '[]'::jsonb)
    from tienda_mayoristas_items where activo;
$$;
revoke all on function public.tienda_catalogo_publico() from public;
grant execute on function public.tienda_catalogo_publico() to anon, authenticated;

-- Solo administrador o gerente DE STUDIO: esta lista trae los precios al por mayor.
create or replace function public.tienda_lista_exigir()
returns void language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  if coalesce(public.mi_rol(), '') not in ('admin', 'gerente')
     or public.mi_organizacion() is distinct from (select id from public.organizaciones where slug = 'studio')
     or public.mi_organizacion() is null then raise exception 'SOLO_ADMIN_GERENTE'; end if;
end $$;
revoke all on function public.tienda_lista_exigir() from public, anon, authenticated;

create or replace function public.tienda_lista_ver()
returns jsonb language plpgsql stable security definer set search_path = public, pg_temp as $$
begin
  perform public.tienda_lista_exigir();
  return coalesce((select jsonb_agg(jsonb_build_object(
           'id', id, 'grupo', grupo, 'nombre', nombre, 'detalle', detalle, 'foto', foto,
           'mayor', precio, 'web', precio_detalle, 'disp_mayor', disponible, 'disp_web', disponible_web, 'estado', estado,
           'actualizado', actualizado, 'actualizado_por', actualizado_por) order by orden, id)
      from tienda_mayoristas_items where activo), '[]'::jsonb);
end $$;
revoke all on function public.tienda_lista_ver() from public, anon;
grant execute on function public.tienda_lista_ver() to authenticated;

-- p_cambios: [{id, mayor, web, disp_mayor, disp_web, estado}]. Todo o nada: si un renglón está mal, no se guarda ninguno.
create or replace function public.tienda_lista_guardar(p_cambios jsonb)
returns integer language plpgsql security definer set search_path = public, pg_temp as $$
declare c jsonb; n int := 0; v_mayor numeric; v_web numeric; v_estado text; v_nom text;
begin
  perform public.tienda_lista_exigir();
  if jsonb_typeof(p_cambios) is distinct from 'array' or jsonb_array_length(p_cambios) not between 1 and 200 then raise exception 'CAMBIOS_INVALIDOS'; end if;
  select nom into v_nom from public.profiles where id = auth.uid();
  for c in select * from jsonb_array_elements(p_cambios) loop
    v_mayor := (c->>'mayor')::numeric; v_web := (c->>'web')::numeric; v_estado := nullif(c->>'estado', '');
    if v_mayor is null or v_mayor <= 0 then raise exception 'PRECIO_MAYOR_INVALIDO'; end if;
    if v_web is not null and v_web <= 0 then raise exception 'PRECIO_WEB_INVALIDO'; end if;
    if v_web is not null and v_web < v_mayor then raise exception 'WEB_MENOR_QUE_MAYOR'; end if;
    if v_estado is not null and v_estado not in ('camino','ultima','unico') then raise exception 'ESTADO_INVALIDO'; end if;
    if jsonb_typeof(c->'disp_mayor') is distinct from 'boolean' or jsonb_typeof(c->'disp_web') is distinct from 'boolean' then raise exception 'DISPONIBLE_INVALIDO'; end if;
    update tienda_mayoristas_items
       set precio = v_mayor, precio_detalle = v_web,
           disponible = (c->>'disp_mayor')::boolean, disponible_web = (c->>'disp_web')::boolean, estado = v_estado,
           actualizado = now(), actualizado_por = v_nom
     where id = (c->>'id')::bigint and activo;
    if not found then raise exception 'ARTICULO_NO_EXISTE'; end if;
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public.tienda_lista_guardar(jsonb) from public, anon;
grant execute on function public.tienda_lista_guardar(jsonb) to authenticated;
