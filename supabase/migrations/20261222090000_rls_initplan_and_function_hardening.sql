-- Supabase advisors (audit of 2026-12-22). No table, column, row or permission of the app changes.
-- - RLS of week_days, shopping_lists and shopping_items: auth.uid() is read once per query instead of
--   once per row ((SELECT auth.uid()), as every other table already does). Same condition, same roles.
-- - rls_auto_enable(): the function of the event trigger ensure_rls could be called as an RPC by anyone.
--   It only works inside the trigger, which does not need this permission.
-- - set_updated_at(): fixed search_path.
ALTER POLICY week_days_delete_own ON public.week_days
  USING (EXISTS (SELECT 1 FROM public.weeks
    WHERE weeks.id = week_days.week_id AND weeks.user_id = (SELECT auth.uid())));

ALTER POLICY week_days_insert_own ON public.week_days
  WITH CHECK (EXISTS (SELECT 1 FROM public.weeks
    WHERE weeks.id = week_days.week_id AND weeks.user_id = (SELECT auth.uid())));

ALTER POLICY week_days_select_own ON public.week_days
  USING (EXISTS (SELECT 1 FROM public.weeks
    WHERE weeks.id = week_days.week_id AND weeks.user_id = (SELECT auth.uid())));

ALTER POLICY week_days_update_own ON public.week_days
  USING (EXISTS (SELECT 1 FROM public.weeks
    WHERE weeks.id = week_days.week_id AND weeks.user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.weeks
    WHERE weeks.id = week_days.week_id AND weeks.user_id = (SELECT auth.uid())));

ALTER POLICY shopping_lists_delete_own ON public.shopping_lists
  USING (EXISTS (SELECT 1 FROM public.weeks
    WHERE weeks.id = shopping_lists.week_id AND weeks.user_id = (SELECT auth.uid())));

ALTER POLICY shopping_lists_insert_own ON public.shopping_lists
  WITH CHECK (EXISTS (SELECT 1 FROM public.weeks
    WHERE weeks.id = shopping_lists.week_id AND weeks.user_id = (SELECT auth.uid())));

ALTER POLICY shopping_lists_select_own ON public.shopping_lists
  USING (EXISTS (SELECT 1 FROM public.weeks
    WHERE weeks.id = shopping_lists.week_id AND weeks.user_id = (SELECT auth.uid())));

ALTER POLICY shopping_lists_update_own ON public.shopping_lists
  USING (EXISTS (SELECT 1 FROM public.weeks
    WHERE weeks.id = shopping_lists.week_id AND weeks.user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.weeks
    WHERE weeks.id = shopping_lists.week_id AND weeks.user_id = (SELECT auth.uid())));

ALTER POLICY shopping_items_delete_own ON public.shopping_items
  USING (EXISTS (SELECT 1 FROM public.shopping_lists JOIN public.weeks ON weeks.id = shopping_lists.week_id
    WHERE shopping_lists.id = shopping_items.shopping_list_id AND weeks.user_id = (SELECT auth.uid())));

ALTER POLICY shopping_items_insert_own ON public.shopping_items
  WITH CHECK (EXISTS (SELECT 1 FROM public.shopping_lists JOIN public.weeks ON weeks.id = shopping_lists.week_id
    WHERE shopping_lists.id = shopping_items.shopping_list_id AND weeks.user_id = (SELECT auth.uid())));

ALTER POLICY shopping_items_select_own ON public.shopping_items
  USING (EXISTS (SELECT 1 FROM public.shopping_lists JOIN public.weeks ON weeks.id = shopping_lists.week_id
    WHERE shopping_lists.id = shopping_items.shopping_list_id AND weeks.user_id = (SELECT auth.uid())));

ALTER POLICY shopping_items_update_own ON public.shopping_items
  USING (EXISTS (SELECT 1 FROM public.shopping_lists JOIN public.weeks ON weeks.id = shopping_lists.week_id
    WHERE shopping_lists.id = shopping_items.shopping_list_id AND weeks.user_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.shopping_lists JOIN public.weeks ON weeks.id = shopping_lists.week_id
    WHERE shopping_lists.id = shopping_items.shopping_list_id AND weeks.user_id = (SELECT auth.uid())));

REVOKE EXECUTE ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated;

ALTER FUNCTION public.set_updated_at() SET search_path = '';

-- Rollback: the same ALTER POLICY statements with auth.uid() instead of (SELECT auth.uid());
-- GRANT EXECUTE ON FUNCTION public.rls_auto_enable() TO PUBLIC, anon, authenticated;
-- ALTER FUNCTION public.set_updated_at() RESET search_path;
