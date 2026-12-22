-- Prueba de la migración 58 en un Postgres LOCAL (nunca en producción). Primero corre la 57, que arma la base de prueba.
-- createdb p58 && psql -v ON_ERROR_STOP=1 -d p58 -f supabase/studio/pruebas/58_prueba_cuotas_web.sql
\set QUIET 1
\ir 57_prueba_lista_web.sql
\t on
set t.uid = '';
create table pos_fin_planes(id int, organizacion_id uuid, nombre text, activo boolean, metodo text, frecuencia text, num_cuotas int, tasa1 numeric);
insert into pos_fin_planes values (1,'00000000-0000-0000-0000-0000000000a1','Plazo fijo',true,'plano','mensual',12,7),(2,'00000000-0000-0000-0000-0000000000a2','Ajeno',true,'plano','mensual',12,99);
create table pos_crm(id uuid primary key default gen_random_uuid(), organizacion_id uuid, nombre text not null, telefono text, interes text, monto_estimado numeric default 0, etapa text not null default 'nuevo', fuente text, notas text, created_by_name text, created_at timestamptz default now(), cliente_id uuid, asignado_id uuid, asignado_nombre text, motivo_perdida text, cerrado_at timestamptz, etapa_at timestamptz default now(), actualizado_at timestamptz default now());
alter table usuarios_sistema add column nom text, add column rol text, add column activo boolean;
create function mi_usuario_id() returns uuid language sql stable security definer set search_path = public as $$ select us.id from public.profiles p join public.usuarios_sistema us on us.id = p.usuario_sistema_id where p.id = auth.uid() limit 1 $$;
create table pos_crm_actividades(id uuid primary key default gen_random_uuid(), organizacion_id uuid not null, crm_id uuid references pos_crm(id) on delete cascade, cliente_id uuid, tipo text not null check (tipo in ('nota','llamada','whatsapp','visita','tarea','etapa','sistema')), texto text not null, vence_at timestamptz, hecha boolean not null default false, hecha_at timestamptz, asignado_id uuid, asignado_nombre text, creado_por uuid, created_by_name text, created_at timestamptz not null default now());
-- Los disparadores reales del CRM, sacados de su migración.
\! awk '/^create or replace function public.pos_crm_/{f=1} f{print} /^end \$/{f=0}' supabase/studio/33_crm_fase1.sql > /tmp/p58_crm.sql
\i /tmp/p58_crm.sql
create trigger a before insert or update on pos_crm for each row execute function pos_crm_antes();
create trigger b after insert or update on pos_crm for each row execute function pos_crm_despues();
create trigger c before insert or update on pos_crm_actividades for each row execute function pos_crm_act_antes();
alter table pos_crm enable row level security; revoke all on pos_crm from anon, authenticated;
-- La fórmula real, sacada de la migración 30.
\! awk '/create or replace function public.pos_fin_amortizacion/{f=1} f{print} f&&/^end \$|^\$\$;|^\$function\$;/{exit}' supabase/studio/30_fin_cuota_fija.sql > /tmp/p58_formula.sql
\i /tmp/p58_formula.sql
revoke all on function pos_fin_amortizacion(numeric,text,int,int,numeric,numeric,text,date) from public;
update tienda_mayoristas_items set actualizado_por = null, disponible_web = true, precio_detalle = 23000, estado = null where id = 8;
\ir ../58_cuotas_web.sql
\ir ../58_cuotas_web.sql
set role anon;
do $$ declare j jsonb; r record; k numeric; begin
  j := tienda_cuotas(8, 4600);
  assert j->'plazos' = '[{"n":3,"cuota":7422},{"n":6,"cuota":4355},{"n":12,"cuota":2822}]'::jsonb, j::text;
  assert (select array_agg(x order by x) from jsonb_object_keys(j) x) = array['inicial','plazos','precio'], 'sale una llave de más';
  assert jsonb_array_length(tienda_cuotas(11, 0)->'plazos') = 0, 'la monta carga hidráulica no enseña cuota';
end $$;
select 'OK    cuota igual al ejemplo (4,354.67 → 4,355 y 2,821.33 → 2,822) y sin el interés';
select pg_temp.falla('select tienda_cuotas(1, 0)', 'ARTICULO_NO_DISPONIBLE');
select pg_temp.falla('select tienda_cuotas(8, 23000)', 'INICIAL_INVALIDO');
select pg_temp.falla('select tienda_cuotas(8, -1)', 'INICIAL_INVALIDO');
select pg_temp.falla('select tienda_cuotas(8, ''NaN'')', 'INICIAL_INVALIDO');
select pg_temp.falla('select tienda_cuotas_de(8, 0)', 'permission denied');
select pg_temp.falla('select * from pos_crm', 'permission denied');
select pg_temp.falla('select * from pos_fin_planes', 'permission denied');
select pg_temp.falla($q$select tienda_pedir_cuotas(8,0,12,'A','8095551234')$q$, 'NOMBRE_INVALIDO');
select pg_temp.falla($q$select tienda_pedir_cuotas(8,0,12,'Ana Ruiz','55512')$q$, 'TELEFONO_INVALIDO');
select pg_temp.falla($q$select tienda_pedir_cuotas(8,0,24,'Ana Ruiz','8095551234')$q$, 'PLAZO_INVALIDO');
select case when tienda_pedir_cuotas(8,4600,12,E'  Ana\n Ruiz ','1 (809) 555-1234','vis12345') and tienda_pedir_cuotas(8,4600,12,'Ana Ruiz','8095551234','vis12345') then 'OK    recibe el pedido y el repetido' end;
select case when tienda_pedir_cuotas(9,0,3,'<img src=x onerror=alert(1)> José Núñez-D''Oleo','8495550001') then 'OK    recibe un nombre con código dentro' end;
select case when tienda_pedir_cuotas(11,0,6,'Luis Peña','8295550000') then 'OK    recibe el pedido sin cuota (monta carga hidráulica)' end;
do $$ begin for i in 1..4 loop perform tienda_pedir_cuotas(8, i * 100, 6, 'Ana Ruiz', '8095551234'); end loop; end $$;
select pg_temp.falla($q$select tienda_pedir_cuotas(8,900,6,'Ana Ruiz','8095551234')$q$, 'DEMASIADOS_PEDIDOS');
reset role;
do $$ declare r record; begin
  select * into strict r from pos_crm where web->>'visitante' = 'vis12345';
  assert r.nombre = 'Ana Ruiz' and r.telefono = '8095551234' and r.fuente = 'Web' and r.etapa = 'nuevo' and r.organizacion_id = '00000000-0000-0000-0000-0000000000a1';
  assert (r.web->>'cuota')::numeric = 2822 and (r.web->>'precio')::numeric = 23000 and r.notas like '%2,822 al mes%', r.notas;
  assert (select nombre from pos_crm where telefono = '8495550001') = 'img srcx onerroralert José Núñez-D''Oleo', (select nombre from pos_crm where telefono = '8495550001');
  assert (select count(*) from pos_crm_actividades a where a.crm_id = r.id and a.tipo = 'etapa' and a.created_by_name = 'Página web') = 1, 'historial del CRM';
  assert (select count(*) from pos_crm) = 7;
  assert (select count(*) from tienda_mayoristas_items where not cuota_web) = 1;
end $$;
select 'OK    un solo prospecto por pedido, con el precio y la cuota de la base';
insert into pos_crm(organizacion_id, nombre, web) select '00000000-0000-0000-0000-0000000000a1', 'x', '{}' from generate_series(1,150);
set role anon;
select pg_temp.falla($q$select tienda_pedir_cuotas(8,0,6,'Otra Persona','8095559999')$q$, 'DEMASIADOS_PEDIDOS');
