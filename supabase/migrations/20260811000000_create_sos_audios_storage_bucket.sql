-- Create public storage bucket for audio SOS files
INSERT INTO storage.buckets (id, name, public)
VALUES ('sos_audios', 'sos_audios', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Policy to allow public read access to sos_audios
DROP POLICY IF EXISTS "Public Read SOS Audios" ON storage.objects;
CREATE POLICY "Public Read SOS Audios" ON storage.objects
FOR SELECT TO public
USING (bucket_id = 'sos_audios');

-- Policy to allow authenticated users / admin to upload sos_audios
DROP POLICY IF EXISTS "Authenticated Upload SOS Audios" ON storage.objects;
CREATE POLICY "Authenticated Upload SOS Audios" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'sos_audios');

-- Policy to allow authenticated users / admin to update sos_audios
DROP POLICY IF EXISTS "Authenticated Update SOS Audios" ON storage.objects;
CREATE POLICY "Authenticated Update SOS Audios" ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id = 'sos_audios');

-- Policy to allow authenticated users / admin to delete sos_audios
DROP POLICY IF EXISTS "Authenticated Delete SOS Audios" ON storage.objects;
CREATE POLICY "Authenticated Delete SOS Audios" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'sos_audios');
