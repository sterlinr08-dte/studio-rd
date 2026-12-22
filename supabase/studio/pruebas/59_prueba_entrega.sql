-- Prueba de la migración 59 en un Postgres LOCAL (nunca en producción), con el candado real de pos_financiamientos.
-- createdb p59 && psql -v ON_ERROR_STOP=1 -d p59 -f supabase/studio/pruebas/59_prueba_entrega.sql   (desde la raíz)
\set QUIET 1
do $$ begin create role anon; exception when duplicate_object then null; end $$;
do $$ begin create role authenticated; exception when duplicate_object then null; end $$;
create schema auth; grant usage on schema auth to anon, authenticated;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('t.uid', true), '')::uuid $$;
create table profiles(id uuid primary key, nom text, rol text, org uuid);
create function mi_rol() returns text language sql stable security definer set search_path = public as $$ select rol from public.profiles where id = auth.uid() $$;
create function mi_organizacion() returns uuid language sql stable security definer set search_path = public as $$ select org from public.profiles where id = auth.uid() $$;
create table pos_config(organizacion_id uuid, financiamiento_v2 boolean);
create table pos_ventas(id uuid primary key, organizacion_id uuid, estado text);
create table pos_financiamientos(id uuid primary key, organizacion_id uuid, venta_id uuid, estado text, refinanciado_desde_id uuid, firma_cliente text, firma_tienda text, firma_tienda_por text, firma_tienda_en timestamptz);
\! awk '/^create or replace function public.(nx_fin_escritura_ok|nx_fin_v1_org|pos_financiamientos_aa_guard)/{f=1} f{print} f&&/\$\$;$|^end \$/{f=0}' supabase/studio/38_fin_candados_cobro.sql supabase/studio/38_fin_candados_cobro.sql > /tmp/p59_candado.sql
\i /tmp/p59_candado.sql
create trigger pos_financiamientos_aa_guard before insert or update or delete on pos_financiamientos for each row execute function pos_financiamientos_aa_guard();
alter table pos_financiamientos enable row level security;
create policy t on pos_financiamientos for all using (organizacion_id = mi_organizacion() and mi_rol() is not null);
grant select, update on pos_financiamientos to authenticated; grant select on pos_config, pos_ventas to authenticated;
insert into pos_config values ('00000000-0000-0000-0000-0000000000a1', true), ('00000000-0000-0000-0000-0000000000a2', true);
insert into profiles select ('00000000-0000-0000-0000-0000000000c' || n)::uuid, nom, rol, ('00000000-0000-0000-0000-0000000000a' || o)::uuid from (values (1,'ADMIN','admin',1),(2,'CAJA','cajero',1),(3,'VENDE','vendedor',1),(4,'OTRA','admin',2),(5,'GER','gerente',1)) x(n, nom, rol, o);
insert into pos_ventas values ('00000000-0000-0000-0000-0000000000e1','00000000-0000-0000-0000-0000000000a1','completada'),('00000000-0000-0000-0000-0000000000e2','00000000-0000-0000-0000-0000000000a1','anulada');
insert into pos_financiamientos(id, organizacion_id, venta_id, estado, firma_cliente, refinanciado_desde_id) select ('00000000-0000-0000-0000-0000000000f' || n)::uuid, '00000000-0000-0000-0000-0000000000a1', ('00000000-0000-0000-0000-0000000000e' || v)::uuid, est, fir, case when n = 6 then '00000000-0000-0000-0000-0000000000f1'::uuid end
  from (values (1,1,'activo','x'),(2,1,'activo',null),(3,1,'saldado','x'),(4,1,'cancelado','x'),(5,2,'activo','x'),(6,1,'activo','x')) x(n, v, est, fir);
\ir ../59_fin_entrega.sql
\ir ../59_fin_entrega.sql
create function pg_temp.falla(q text, esperado text) returns text language plpgsql as $$ begin execute q; raise exception 'NO FALLÓ: %', q;
 exception when others then if sqlerrm like '%'||esperado||'%' then return 'OK    '||esperado; end if; raise exception 'FALLA %: %', esperado, sqlerrm; end $$;
grant execute on function pg_temp.falla(text, text) to anon, authenticated;
\t on
set role anon; select pg_temp.falla($q$select pos_fin_entregar('00000000-0000-0000-0000-0000000000f1')$q$, 'permission denied');
set role authenticated;
select pg_temp.falla($q$select pos_fin_entregar('00000000-0000-0000-0000-0000000000f1')$q$, 'FIN_ENTREGA_SIN_PERMISO');
set t.uid = '00000000-0000-0000-0000-0000000000c3'; select pg_temp.falla($q$select pos_fin_entregar('00000000-0000-0000-0000-0000000000f1')$q$, 'FIN_ENTREGA_SIN_PERMISO');
set t.uid = '00000000-0000-0000-0000-0000000000c4'; select pg_temp.falla($q$select pos_fin_entregar('00000000-0000-0000-0000-0000000000f1')$q$, 'FIN_ENTREGA_NO_ENCONTRADO');
set t.uid = '00000000-0000-0000-0000-0000000000c2';
select pg_temp.falla($q$update pos_financiamientos set entregado_en = now() where id = '00000000-0000-0000-0000-0000000000f1'$q$, 'FIN_FINANCIAMIENTO_SOLO_POR_SISTEMA');
select pg_temp.falla($q$select pos_fin_entregar('00000000-0000-0000-0000-0000000000f2')$q$, 'FIN_ENTREGA_SIN_FIRMA');
select pg_temp.falla($q$select pos_fin_entregar('00000000-0000-0000-0000-0000000000f4')$q$, 'FIN_ENTREGA_NO_APLICA');
select pg_temp.falla($q$select pos_fin_entregar('00000000-0000-0000-0000-0000000000f5')$q$, 'FIN_ENTREGA_NO_APLICA');
select pg_temp.falla($q$select pos_fin_entregar('00000000-0000-0000-0000-0000000000f6')$q$, 'FIN_ENTREGA_NO_APLICA');
select case when pos_fin_entregar('00000000-0000-0000-0000-0000000000f1')->>'entregado_por_nombre' = 'CAJA' then 'OK    el cajero entrega' end;
set t.uid = '00000000-0000-0000-0000-0000000000c1';
select case when r->>'repetida' = 'true' and r->>'entregado_por_nombre' = 'CAJA' then 'OK    la segunda vez vale la primera' end from pos_fin_entregar('00000000-0000-0000-0000-0000000000f1') r;
set t.uid = '00000000-0000-0000-0000-0000000000c5';
select case when pos_fin_entregar('00000000-0000-0000-0000-0000000000f3')->>'entregado_por_nombre' = 'GER' then 'OK    saldado también se entrega' end;
reset role;
select case when count(*) = 2 and bool_and(estado in ('activo','saldado')) then 'OK    solo se marcaron dos y nada más cambió' end from pos_financiamientos where entregado_en is not null and entregado_por is not null;
