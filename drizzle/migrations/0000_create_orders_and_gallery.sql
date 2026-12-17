CREATE TABLE public.orders (
  id text PRIMARY KEY,
  token_hash text NOT NULL,
  version integer NOT NULL DEFAULT 1,
  status text NOT NULL DEFAULT 'new',
  alias text NOT NULL,
  phone text NOT NULL,
  whatsapp text,
  idea text NOT NULL DEFAULT '',
  occasion text NOT NULL,
  servings integer NOT NULL,
  flavor text NOT NULL,
  pickup_date date NOT NULL,
  delivery date NOT NULL,
  customer_note text NOT NULL DEFAULT '',
  private_note text NOT NULL DEFAULT '',
  price integer,
  deposit integer,
  finance jsonb NOT NULL DEFAULT '{"received":0,"materials":0,"other":0}'::jsonb,
  concept_path text,
  reference_paths jsonb NOT NULL DEFAULT '[]'::jsonb,
  messages jsonb NOT NULL DEFAULT '[]'::jsonb,
  lang text NOT NULL DEFAULT 'ar',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX orders_delivery_idx ON public.orders (delivery);
CREATE INDEX orders_status_idx ON public.orders (status);
CREATE INDEX orders_created_at_idx ON public.orders (created_at DESC);
GRANT ALL ON public.orders TO service_role;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.gallery_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'أخرى',
  image_path text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX gallery_items_created_at_idx ON public.gallery_items (created_at DESC);
GRANT SELECT ON public.gallery_items TO anon, authenticated;
GRANT ALL ON public.gallery_items TO service_role;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view gallery items" ON public.gallery_items FOR SELECT TO anon, authenticated USING (true);