-- Example ownership rule
create policy read_own_orders on orders for select using (owner_id = auth.uid());
