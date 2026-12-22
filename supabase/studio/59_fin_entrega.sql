-- 59 · Entrega del artículo financiado (22-dic-2026)
-- Dueño: opción B, entregan el administrador, el gerente y el cajero. Solo deja constancia de quién y cuándo:
-- la factura, el inventario y el IMEI ya se mueven al aprobar (pos_fin_aprobar_solicitud); aquí no se toca dinero ni existencia.
-- Se escribe únicamente por esta función: el candado pos_financiamientos_aa_guard rechaza cualquier cambio directo.

alter table public.pos_financiamientos
  add column if not exists entregado_en         timestamptz,
  add column if not exists entregado_por        uuid,
  add column if not exists entregado_por_nombre text;

create or replace function public.pos_fin_entregar(p_financiamiento_id uuid)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare v_org uuid := public.mi_organizacion(); f public.pos_financiamientos%rowtype; v_nom text;
begin
  if v_org is null or coalesce(public.mi_rol(), '') not in ('admin', 'gerente', 'cajero') then raise exception 'FIN_ENTREGA_SIN_PERMISO'; end if;
  select * into f from public.pos_financiamientos where id = p_financiamiento_id and organizacion_id = v_org for update;
  if f.id is null then raise exception 'FIN_ENTREGA_NO_ENCONTRADO'; end if;
  -- Doble toque o dos personas a la vez: vale la primera entrega.
  if f.entregado_en is not null then
    return jsonb_build_object('ok', true, 'repetida', true, 'entregado_en', f.entregado_en, 'entregado_por_nombre', f.entregado_por_nombre);
  end if;
  if f.estado not in ('activo', 'saldado') or f.refinanciado_desde_id is not null
     or exists (select 1 from public.pos_ventas v where v.id = f.venta_id and v.estado = 'anulada') then raise exception 'FIN_ENTREGA_NO_APLICA'; end if;
  if coalesce(f.firma_cliente, '') = '' then raise exception 'FIN_ENTREGA_SIN_FIRMA'; end if;
  select nom into v_nom from public.profiles where id = auth.uid();
  update public.pos_financiamientos set entregado_en = now(), entregado_por = auth.uid(), entregado_por_nombre = v_nom where id = f.id returning * into f;
  return jsonb_build_object('ok', true, 'repetida', false, 'entregado_en', f.entregado_en, 'entregado_por_nombre', f.entregado_por_nombre);
end $$;
revoke all on function public.pos_fin_entregar(uuid) from public, anon;
grant execute on function public.pos_fin_entregar(uuid) to authenticated;
