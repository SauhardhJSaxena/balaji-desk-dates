CREATE POLICY "Anyone can read calendar creatives"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'creatives');