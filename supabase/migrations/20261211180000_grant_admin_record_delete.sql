-- Controlled delete entry point for the server-side admin action.
-- The application validates the signed-in role and the table name before calling this function.
create or replace function public.admin_delete_record(p_table text, p_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  case p_table
    when 'orders' then
      delete from public.orders where id = p_id;
    when 'enquiries' then
      delete from public.enquiries where id = p_id;
    when 'referrals' then
      delete from public.referrals where id = p_id;
    when 'reviews' then
      delete from public.reviews where id = p_id;
    else
      raise exception 'Table is not eligible for admin deletion';
  end case;

  return found;
end;
$$;

revoke all on function public.admin_delete_record(text, uuid) from public, anon, authenticated;
grant execute on function public.admin_delete_record(text, uuid) to service_role;
