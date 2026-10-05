CREATE TABLE public.content_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id text NOT NULL DEFAULT 'balaji-ship-cargo',
  title text NOT NULL,
  format text NOT NULL CHECK (format IN ('Static Post','Reel')),
  scheduled_date date NOT NULL,
  scheduled_time text,
  platform text NOT NULL DEFAULT 'Instagram',
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','published','missed')),
  actual_publication_date timestamptz,
  brief text NOT NULL DEFAULT '',
  asset_path text,
  asset_type text CHECK (asset_type IN ('image','video')),
  asset_uploaded_at timestamptz,
  published_post_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.content_entries TO anon, authenticated;
GRANT ALL ON public.content_entries TO service_role;
ALTER TABLE public.content_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read content entries" ON public.content_entries FOR SELECT TO anon, authenticated USING (true);
CREATE INDEX content_entries_date_idx ON public.content_entries (scheduled_date);
ALTER PUBLICATION supabase_realtime ADD TABLE public.content_entries;