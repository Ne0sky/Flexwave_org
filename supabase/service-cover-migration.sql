-- FLEXwave service cover image support. Safe to run more than once.
alter table public.services add column if not exists cover_image_url text not null default '';
alter table public.services add column if not exists cover_image_alt text not null default '';

-- Keep the existing category table and legacy data intact. The storefront/admin
-- already use services + product_services; categories are no longer needed in UI.
