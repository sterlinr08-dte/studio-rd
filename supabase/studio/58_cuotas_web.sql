-- 58 · Calculadora de cuotas en la página web (22-dic-2026)
-- El cliente ve una cuota ESTIMADA y deja su nombre y teléfono. El pedido entra a Prospectos del CRM (pos_crm, fuente «Web»),
-- no a una lista aparte. No crea clientes, solicitudes ni ventas, y no envía ningún mensaje: el inicial y el interés
-- definitivos se eligen en cada caso, al hacer la solicitud (decisión del dueño, 29-sep-2026).
-- El precio sale de la lista única (57) y el interés del plan activo: la página solo recibe la cuota.

alter table public.tienda_mayoristas_items add column if not exists cuota_web boolean not null default true;
comment on column public.tienda_mayoristas_items.cuota_web is 'false = la web no muestra cuota (se consulta), pero acepta el pedido';
update public.tienda_mayoristas_items set cuota_web = false where id = 11 and actualizado_por is null;  -- tiene un precio financiado aparte

alter table public.pos_crm add column if not exists web jsonb;
comment on column public.pos_crm.web is 'Pedido de cuotas hecho en la página: articulo_id, articulo, precio, inicial, cuotas, cuota, visitante, solicitud';
create index if not exists pos_crm_web_idx on public.pos_crm (created_at desc) where web is not null;

-- Interno: artículo a la venta en la web + cuota de cada plazo. Nunca devuelve el interés.
create or replace function public.tienda_cuotas_de(p_item bigint, p_inicial numeric)
returns jsonb language plpgsql stable security definer set search_path = public, pg_temp as $$
declare a record; pl record; v_cap numeric; v_ini numeric := round(coalesce(p_inicial, 0), 2); v jsonb;
begin
  select id, nombre, precio_detalle precio, cuota_web into a from tienda_mayoristas_items
   where id = p_item and activo and disponible_web and precio_detalle > 0;
  if not found then raise exception 'ARTICULO_NO_DISPONIBLE'; end if;
  if v_ini < 0 or v_ini >= a.precio then raise exception 'INICIAL_INVALIDO'; end if;
  select p.* into pl from pos_fin_planes p join organizaciones o on o.id = p.organizacion_id and o.slug = 'studio'
   where p.activo and p.frecuencia = 'mensual' order by p.nombre limit 1;
  v_cap := a.precio - v_ini;
  if found and a.cuota_web then
    -- Hacia arriba al peso: la web nunca enseña menos de lo que se cobraría.
    select jsonb_agg(jsonb_build_object('n', n, 'cuota', ceil((select cuota from pos_fin_amortizacion(v_cap, pl.metodo, n, 0, pl.tasa1, 0, 'mensual', current_date) where numero = 1))) order by n)
      into v from unnest(array[3, 6, 12]) n where n <= pl.num_cuotas;
  end if;
  return jsonb_build_object('articulo', a.nombre, 'precio', a.precio, 'inicial', v_ini, 'plazos', coalesce(v, '[]'::jsonb));
end $$;
revoke all on function public.tienda_cuotas_de(bigint, numeric) from public, anon, authenticated;

create or replace function public.tienda_cuotas(p_item bigint, p_inicial numeric default 0)
returns jsonb language sql stable security definer set search_path = public, pg_temp as $$
  select tienda_cuotas_de(p_item, p_inicial) - 'articulo';
$$;
revoke all on function public.tienda_cuotas(bigint, numeric) from public;
grant execute on function public.tienda_cuotas(bigint, numeric) to anon, authenticated;

create or replace function public.tienda_pedir_cuotas(p_item bigint, p_inicial numeric, p_cuotas integer, p_nombre text, p_telefono text, p_visitante text default null)
returns boolean language plpgsql security definer set search_path = public, pg_temp as $$
declare v_org uuid; v jsonb; v_nom text; v_tel text; v_vis text; v_cuota numeric; v_txt text;
begin
  -- El nombre lo escribe cualquiera y después sale en muchas pantallas: aquí se quita todo lo que no es de un nombre.
  v_nom := regexp_replace(coalesce(p_nombre, ''), '[][<>&"`=/\\(){};:@#$%*|~^_+!?0-9]', '', 'g');
  v_nom := left(btrim(regexp_replace(v_nom, '[[:cntrl:][:space:]]+', ' ', 'g')), 80);
  v_tel := regexp_replace(coalesce(p_telefono, ''), '\D', '', 'g');
  if length(v_tel) = 11 and left(v_tel, 1) = '1' then v_tel := substr(v_tel, 2); end if;
  v_vis := nullif(left(regexp_replace(coalesce(p_visitante, ''), '[^A-Za-z0-9]', '', 'g'), 24), '');
  if length(v_nom) < 3 then raise exception 'NOMBRE_INVALIDO'; end if;
  if v_tel !~ '^[2-9]\d{9}$' then raise exception 'TELEFONO_INVALIDO'; end if;
  v := tienda_cuotas_de(p_item, p_inicial);
  if jsonb_array_length(v->'plazos') > 0 then
    select (x->>'cuota')::numeric into v_cuota from jsonb_array_elements(v->'plazos') x where (x->>'n')::int = p_cuotas;
    if v_cuota is null then raise exception 'PLAZO_INVALIDO'; end if;
  elsif p_cuotas is null or p_cuotas not in (3, 6, 12) then raise exception 'PLAZO_INVALIDO';
  end if;
  select id into v_org from organizaciones where slug = 'studio';
  if v_org is null then raise exception 'SIN_TIENDA'; end if;
  perform pg_advisory_xact_lock(hashtext('tienda_pedir_cuotas'));
  -- El mismo pedido otra vez (doble toque, reintento): se da por recibido sin duplicarlo.
  if exists (select 1 from pos_crm where organizacion_id = v_org and web is not null and telefono = v_tel and (web->>'articulo_id')::bigint = p_item
             and (web->>'inicial')::numeric = (v->>'inicial')::numeric and (web->>'cuotas')::int = p_cuotas and created_at > now() - interval '1 day') then return true; end if;
  if (select count(*) from pos_crm where web is not null and telefono = v_tel and created_at > now() - interval '1 day') >= 5
     or (v_vis is not null and (select count(*) from pos_crm where web->>'visitante' = v_vis and created_at > now() - interval '1 day') >= 5)
     or (select count(*) from pos_crm where web is not null and created_at > now() - interval '1 day') >= 150 then raise exception 'DEMASIADOS_PEDIDOS'; end if;
  v_txt := 'Pedido de cuotas desde la página: precio RD$ ' || to_char((v->>'precio')::numeric, 'FM999,999,990') || ', inicial RD$ ' || to_char((v->>'inicial')::numeric, 'FM999,999,990')
        || ', ' || p_cuotas || ' cuotas mensuales' || case when v_cuota is null then ' (cuota por consultar).' else ', estimado RD$ ' || to_char(v_cuota, 'FM999,999,990') || ' al mes.' end;
  insert into pos_crm (organizacion_id, nombre, telefono, interes, monto_estimado, etapa, fuente, notas, created_by_name, web)
  values (v_org, v_nom, v_tel, v->>'articulo', (v->>'precio')::numeric, 'nuevo', 'Web', v_txt, 'Página web',
          jsonb_build_object('articulo_id', p_item, 'articulo', v->>'articulo', 'precio', (v->>'precio')::numeric, 'inicial', (v->>'inicial')::numeric, 'cuotas', p_cuotas, 'cuota', v_cuota, 'visitante', v_vis));
  return true;
end $$;
revoke all on function public.tienda_pedir_cuotas(bigint, numeric, integer, text, text, text) from public;
grant execute on function public.tienda_pedir_cuotas(bigint, numeric, integer, text, text, text) to anon, authenticated;
