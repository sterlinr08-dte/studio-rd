-- Contrato de financiamiento: la frase de las tasas se arma según el plan (dueño, 11-dic-2026).
-- Antes la plantilla decía «{{cuotas_fase1}} cuota(s) al {{tasa1}} y el resto al {{tasa2}}» y, con un plan de
-- una sola tasa (cuotas_fase1 = 0), salía «0 cuota(s) al 7 % y el resto al 0 %», aunque pos_fin_amortizacion
-- cobra la tasa 1 en TODAS las cuotas. Ahora existe {{tasas}}, que sigue la misma regla que la amortización:
--   dos tasas solo si 0 < cuotas_fase1 < cuotas; en cualquier otro caso, una sola (tasa 1).
-- No toca pos_fin_crear_financiamiento_v2 ni ningún cálculo: solo el armado del texto.
-- NO APLICADA hasta el «Publícalo» del dueño.

create or replace function public.pos_fin_render_plantilla(p_plantilla text, p_vars jsonb)
 returns text
 language plpgsql
 immutable
 set search_path to 'public'
 set "TimeZone" to 'America/Santo_Domingo'
as $function$
declare v text := coalesce(p_plantilla, ''); r record; j jsonb := coalesce(p_vars, '{}'::jsonb);
        v_f1 integer; v_n integer;
begin
  if not (j ? 'tasas') and (j ? 'tasa1') then
    v_f1 := case when coalesce(j->>'cuotas_fase1', '') ~ '^\d+$' then (j->>'cuotas_fase1')::integer else 0 end;
    v_n  := case when coalesce(j->>'cuotas', '') ~ '^\d+$' then (j->>'cuotas')::integer else 0 end;
    j := j || jsonb_build_object('tasas',
      case when v_f1 > 0 and v_f1 < v_n
        then (j->>'tasa1') || ' en ' || case when v_f1 = 1 then 'la primera cuota' else 'las primeras ' || v_f1 || ' cuotas' end
             || ' y ' || coalesce(j->>'tasa2', '0 %') || ' en las demás'
        else (j->>'tasa1') || ' en cada cuota' end);
  end if;
  for r in select key, value from jsonb_each_text(j) loop
    v := replace(v, '{{' || r.key || '}}', coalesce(r.value, ''));
  end loop;
  return v;
end $function$;

-- La plantilla guardada: solo se cambia el fragmento de las tasas, si está tal cual. El resto (incluida la
-- cláusula CUARTO) no se toca.
update public.pos_config
   set fin_contrato_plantilla = replace(fin_contrato_plantilla,
         '{{cuotas_fase1}} cuota(s) al {{tasa1}} y el resto al {{tasa2}}', '{{tasas}}')
 where fin_contrato_plantilla like '%{{cuotas_fase1}} cuota(s) al {{tasa1}} y el resto al {{tasa2}}%';

-- Deshacer: volver a crear la función de 14_financiamiento_v2.sql y hacer el replace inverso.
