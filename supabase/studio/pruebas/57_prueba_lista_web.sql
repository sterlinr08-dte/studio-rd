-- Prueba de la migración 57 en un Postgres LOCAL vacío (nunca en producción). Precios al por mayor INVENTADOS (repo público).
-- createdb p57 && psql -v ON_ERROR_STOP=1 -d p57 -f supabase/studio/pruebas/57_prueba_lista_web.sql   (desde la raíz)
\set QUIET 1
do $$ begin create role anon; exception when duplicate_object then null; end $$;
do $$ begin create role authenticated; exception when duplicate_object then null; end $$;
create schema if not exists auth;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('t.uid', true), '')::uuid $$;
create table organizaciones(id uuid primary key, slug text);
create table usuarios_sistema(id uuid primary key, organizacion_id uuid);
create table profiles(id uuid primary key, usuario_sistema_id uuid, nom text, rol text, activo boolean);
create function mi_rol() returns text language sql stable security definer set search_path = public as $$ select rol from public.profiles where id = auth.uid() and coalesce(activo, true) $$;
create function mi_organizacion() returns uuid language sql stable security definer set search_path = public as $$ select us.organizacion_id from public.profiles p join public.usuarios_sistema us on us.id = p.usuario_sistema_id where p.id = auth.uid() limit 1 $$;
create table tienda_mayoristas_items(id bigint primary key, grupo text, nombre text, detalle text, foto text, precio numeric not null, disponible boolean not null default true, orden int default 0, activo boolean default true, actualizado timestamptz default now());
alter table tienda_mayoristas_items enable row level security;
revoke all on tienda_mayoristas_items from anon, authenticated;
insert into tienda_mayoristas_items(id, grupo, nombre, precio, disponible) select g, 'G', 'Art ' || g, 1000 + g, g not in (1,2,3,4,5,6,7,8,10,17,18,20,28) from generate_series(1,28) g;
insert into organizaciones values ('00000000-0000-0000-0000-0000000000a1','studio'),('00000000-0000-0000-0000-0000000000a2','otra');
insert into usuarios_sistema select ('00000000-0000-0000-0000-0000000000b'||g)::uuid, ('00000000-0000-0000-0000-0000000000a'||case when g=4 then 2 else 1 end)::uuid from generate_series(1,4) g;
insert into profiles values
 ('00000000-0000-0000-0000-0000000000c1','00000000-0000-0000-0000-0000000000b1','ADMIN','admin',true),
 ('00000000-0000-0000-0000-0000000000c2','00000000-0000-0000-0000-0000000000b2','VENDE','vendedor',true),
 ('00000000-0000-0000-0000-0000000000c3','00000000-0000-0000-0000-0000000000b3','GER BAJA','gerente',false),
 ('00000000-0000-0000-0000-0000000000c4','00000000-0000-0000-0000-0000000000b4','OTRA','admin',true);
create temp table antes as select id, precio, disponible from tienda_mayoristas_items;
\ir ../57_lista_unica_web.sql
\ir ../57_lista_unica_web.sql
create function pg_temp.falla(q text, esperado text) returns text language plpgsql as $$ begin execute q; raise exception 'NO FALLÓ: %', q;
 exception when others then if sqlerrm like '%'||esperado||'%' then return 'OK    '||esperado; end if; raise exception 'FALLA %: %', esperado, sqlerrm; end $$;
grant execute on function pg_temp.falla(text,text) to anon, authenticated;
\t on
do $$ begin
  assert (select count(*) from antes a join tienda_mayoristas_items i using(id) where a.precio = i.precio and a.disponible = i.disponible) = 28, 'cambió el precio o la disponibilidad al por mayor';
  assert (select count(*) from tienda_mayoristas_items where disponible_web) = 20, 'web disponibles';
end $$;
select 'OK    no cambia nada del catálogo al por mayor (aplicada dos veces)';
set role anon;
do $$ declare j jsonb := tienda_catalogo_publico(); begin
  assert jsonb_array_length(j) = 28;
  assert not exists (select 1 from jsonb_array_elements(j) e, jsonb_object_keys(e) k where k not in ('id','precio','disponible','estado')), 'sale una llave de más';
end $$;
select 'OK    el público solo recibe id, precio, disponible y estado';
select pg_temp.falla('select tienda_lista_ver()', 'permission denied');
select pg_temp.falla('select tienda_lista_guardar(''[]'')', 'permission denied');
select pg_temp.falla('select precio from tienda_mayoristas_items', 'permission denied');
set role authenticated;
select pg_temp.falla('select tienda_lista_exigir()', 'permission denied');
select pg_temp.falla('select tienda_lista_ver()', 'SOLO_ADMIN_GERENTE');
set t.uid = '00000000-0000-0000-0000-0000000000c2'; select pg_temp.falla('select tienda_lista_ver()', 'SOLO_ADMIN_GERENTE');
set t.uid = '00000000-0000-0000-0000-0000000000c3'; select pg_temp.falla('select tienda_lista_ver()', 'SOLO_ADMIN_GERENTE');
set t.uid = '00000000-0000-0000-0000-0000000000c4'; select pg_temp.falla('select tienda_lista_ver()', 'SOLO_ADMIN_GERENTE');
select pg_temp.falla($q$select tienda_lista_guardar('[{"id":9,"mayor":1,"web":2,"disp_mayor":true,"disp_web":true}]')$q$, 'SOLO_ADMIN_GERENTE');
set t.uid = '00000000-0000-0000-0000-0000000000c1';
select case when jsonb_array_length(tienda_lista_ver()) = 28 then 'OK    el administrador ve los 28' end;
select pg_temp.falla($q$select tienda_lista_guardar('[{"id":9,"mayor":500,"web":900,"disp_mayor":true,"disp_web":true},{"id":8,"mayor":500,"web":400,"disp_mayor":true,"disp_web":true}]')$q$, 'WEB_MENOR_QUE_MAYOR');
select pg_temp.falla($q$select tienda_lista_guardar('[{"id":9,"mayor":0,"web":900,"disp_mayor":true,"disp_web":true}]')$q$, 'PRECIO_MAYOR_INVALIDO');
select pg_temp.falla($q$select tienda_lista_guardar('[{"id":9,"mayor":5,"web":900,"disp_mayor":true}]')$q$, 'DISPONIBLE_INVALIDO');
select pg_temp.falla($q$select tienda_lista_guardar('[{"id":9,"mayor":5,"web":900,"disp_mayor":true,"disp_web":true,"estado":"x"}]')$q$, 'ESTADO_INVALIDO');
select pg_temp.falla($q$select tienda_lista_guardar('[{"id":99,"mayor":5,"web":900,"disp_mayor":true,"disp_web":true}]')$q$, 'ARTICULO_NO_EXISTE');
select case when tienda_lista_guardar('[{"id":8,"mayor":500,"web":null,"disp_mayor":false,"disp_web":true,"estado":"ultima"}]') = 1 then 'OK    guarda uno' end;
reset role;
do $$ begin
  assert (select precio = 500 and precio_detalle is null and not disponible and disponible_web and estado = 'ultima' and actualizado_por = 'ADMIN' from tienda_mayoristas_items where id = 8);
  assert (select precio from tienda_mayoristas_items where id = 9) = 1009, 'guardó a medias';
end $$;
select 'OK    todo o nada; queda quién lo cambió';
