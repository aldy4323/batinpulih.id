-- =========================================================================
-- MIGRATION: Content Discovery & Healing Modules Finder
-- =========================================================================

-- 1. Material Categories Table (Metode 2: Master Data Topik)
CREATE TABLE IF NOT EXISTS public.material_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  emoji TEXT NOT NULL DEFAULT '🌿',
  name TEXT NOT NULL,
  description TEXT,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. User Conditions Table (Metode 1: Master Data Kondisi Saat Ini)
CREATE TABLE IF NOT EXISTS public.user_conditions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  emoji TEXT NOT NULL DEFAULT '💔',
  label_text TEXT NOT NULL,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Discovery Questions Table (Metode 3: Master Data Pertanyaan Populer)
CREATE TABLE IF NOT EXISTS public.questions_discovery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_text TEXT NOT NULL,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Materials Table (Tabel Utama Materi/Modul Pembelajaran & Media)
CREATE TABLE IF NOT EXISTS public.materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  content_body TEXT NOT NULL,
  media_url TEXT,
  is_premium BOOLEAN NOT NULL DEFAULT true,
  category_id UUID REFERENCES public.material_categories(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. Material Mappings Table (Recommendation Engine / Relasi Multi-Mapping)
CREATE TABLE IF NOT EXISTS public.material_mappings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  material_id UUID NOT NULL REFERENCES public.materials(id) ON DELETE CASCADE,
  condition_id UUID REFERENCES public.user_conditions(id) ON DELETE CASCADE,
  question_id UUID REFERENCES public.questions_discovery(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT chk_mapping_target CHECK (condition_id IS NOT NULL OR question_id IS NOT NULL)
);

-- Indexes for ultra-fast discovery queries (< 500ms)
CREATE INDEX IF NOT EXISTS idx_materials_category ON public.materials(category_id);
CREATE INDEX IF NOT EXISTS idx_mappings_material ON public.material_mappings(material_id);
CREATE INDEX IF NOT EXISTS idx_mappings_condition ON public.material_mappings(condition_id);
CREATE INDEX IF NOT EXISTS idx_mappings_question ON public.material_mappings(question_id);

-- Grants & Permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.material_categories TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_conditions TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.questions_discovery TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.materials TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.material_mappings TO authenticated, anon;

-- Row Level Security (RLS) Policies
ALTER TABLE public.material_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_conditions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions_discovery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.material_mappings ENABLE ROW LEVEL SECURITY;

-- SELECT Policies (Open to everyone)
DROP POLICY IF EXISTS "categories_select" ON public.material_categories;
CREATE POLICY "categories_select" ON public.material_categories FOR SELECT TO authenticated, anon USING (true);

DROP POLICY IF EXISTS "conditions_select" ON public.user_conditions;
CREATE POLICY "conditions_select" ON public.user_conditions FOR SELECT TO authenticated, anon USING (true);

DROP POLICY IF EXISTS "questions_select" ON public.questions_discovery;
CREATE POLICY "questions_select" ON public.questions_discovery FOR SELECT TO authenticated, anon USING (true);

DROP POLICY IF EXISTS "materials_select" ON public.materials;
CREATE POLICY "materials_select" ON public.materials FOR SELECT TO authenticated, anon USING (true);

DROP POLICY IF EXISTS "mappings_select" ON public.material_mappings;
CREATE POLICY "mappings_select" ON public.material_mappings FOR SELECT TO authenticated, anon USING (true);

-- ALL WRITE Policies (Authenticated Admin or write permissions)
DROP POLICY IF EXISTS "categories_write" ON public.material_categories;
CREATE POLICY "categories_write" ON public.material_categories FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "conditions_write" ON public.user_conditions;
CREATE POLICY "conditions_write" ON public.user_conditions FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "questions_write" ON public.questions_discovery;
CREATE POLICY "questions_write" ON public.questions_discovery FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "materials_write" ON public.materials;
CREATE POLICY "materials_write" ON public.materials FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "mappings_write" ON public.material_mappings;
CREATE POLICY "mappings_write" ON public.material_mappings FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- =========================================================================
-- SEED DATA (KONDISI, TOPOLOGI KATEGORI, PERTANYAAN POPULER, & MATERI INITIAL)
-- =========================================================================

-- Seed 8 User Conditions (Metode 1)
INSERT INTO public.user_conditions (id, emoji, label_text, order_index) VALUES
  ('11111111-1111-1111-1111-111111111101', '💔', 'Baru mengetahui perselingkuhan', 1),
  ('11111111-1111-1111-1111-111111111102', '😢', 'Masih sangat sakit', 2),
  ('11111111-1111-1111-1111-111111111103', '🤯', 'Bingung harus bertahan atau pergi', 3),
  ('11111111-1111-1111-1111-111111111104', '😔', 'Sulit move on', 4),
  ('11111111-1111-1111-1111-111111111105', '😡', 'Dipenuhi marah dan dendam', 5),
  ('11111111-1111-1111-1111-111111111106', '😰', 'Overthinking setiap hari', 6),
  ('11111111-1111-1111-1111-111111111107', '❤️', 'Sedang mencoba memperbaiki rumah tangga', 7),
  ('11111111-1111-1111-1111-111111111108', '🌱', 'Sedang fokus menyembuhkan diri', 8)
ON CONFLICT (id) DO UPDATE SET
  emoji = EXCLUDED.emoji,
  label_text = EXCLUDED.label_text,
  order_index = EXCLUDED.order_index;

-- Seed 10 Material Categories (Metode 2)
INSERT INTO public.material_categories (id, emoji, name, description, order_index) VALUES
  ('22222222-2222-2222-2222-222222222201', '🌿', 'Luka Batin', 'Memahami asal-usul luka batin, tahapan penyembuhan, dan cara memproses emosi mendalam.', 1),
  ('22222222-2222-2222-2222-222222222202', '❤️', 'Perselingkuhan', 'Memahami dinamika perselingkuhan, dampak emosional pada pasangan, dan langkah pertama usai krisis.', 2),
  ('22222222-2222-2222-2222-222222222203', '🏠', 'Memperbaiki Rumah Tangga', 'Panduan membangun kembali komunikasi, kejujuran, dan kepercayaan secara bertahap.', 3),
  ('22222222-2222-2222-2222-222222222204', '⚖️', 'Bertahan atau Melepaskan', 'Evaluasi objektif antara hubungan yang layak diperjuangkan vs indikator kapan harus melangkah pergi.', 4),
  ('22222222-2222-2222-2222-222222222205', '🧠', 'Mengenal Perilaku Pasangan', 'Mengenali manipulasi, gaslighting, silent treatment, dan pola perilaku narsisistik dalam hubungan.', 5),
  ('22222222-2222-2222-2222-222222222206', '💖', 'Mencintai Diri Sendiri', 'Membangun kembali self-worth, menetapkan batasan (boundaries), dan memulihkan rasa percaya diri.', 6),
  ('22222222-2222-2222-2222-222222222207', '🌱', 'Healing', 'Praktik journaling, latihan nafas relaksasi, afirmasi positif, dan manajemen gelombang emosi.', 7),
  ('22222222-2222-2222-2222-222222222208', '👶', 'Anak dan Keluarga', 'Melindungi mental anak dari konflik orang tua, komunikasi yang ramah anak, dan co-parenting.', 8),
  ('22222222-2222-2222-2222-222222222209', '🙏', 'Spiritual', 'Menemukan kedamaian melalui doa, keikhlasan, penyerahan diri, dan memaafkan tanpa memaksakan.', 9),
  ('22222222-2222-2222-2222-222222222210', '🚀', 'Bangkit Kembali', 'Menata ulang rutinitas harian, karier, pertemanan sehat, dan membangun masa depan baru.', 10)
ON CONFLICT (id) DO UPDATE SET
  emoji = EXCLUDED.emoji,
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  order_index = EXCLUDED.order_index;

-- Seed 9 Discovery Questions (Metode 3)
INSERT INTO public.questions_discovery (id, question_text, order_index) VALUES
  ('33333333-3333-3333-3333-333333333301', 'Kenapa saya masih menangis setiap hari?', 1),
  ('33333333-3333-3333-3333-333333333302', 'Kenapa suami bisa berubah?', 2),
  ('33333333-3333-3333-3333-333333333303', 'Apa saya terlalu bodoh karena memaafkan?', 3),
  ('33333333-3333-3333-3333-333333333304', 'Bagaimana cara berhenti overthinking?', 4),
  ('33333333-3333-3333-3333-333333333305', 'Apakah rumah tangga saya masih bisa diselamatkan?', 5),
  ('33333333-3333-3333-3333-333333333306', 'Bagaimana menghadapi pelakor?', 6),
  ('33333333-3333-3333-3333-333333333307', 'Bagaimana membangun kembali kepercayaan?', 7),
  ('33333333-3333-3333-3333-333333333308', 'Bagaimana memaafkan tanpa melupakan?', 8),
  ('33333333-3333-3333-3333-333333333309', 'Bagaimana agar tidak bergantung secara emosional?', 9)
ON CONFLICT (id) DO UPDATE SET
  question_text = EXCLUDED.question_text,
  order_index = EXCLUDED.order_index;

-- Seed Initial Materials & Mappings
INSERT INTO public.materials (id, title, slug, content_body, media_url, is_premium, category_id) VALUES
  (
    '44444444-4444-4444-4444-444444444401',
    'Pertolongan Pertama 24 Jam Pertama Usai Membongkar Perselingkuhan',
    'pertolongan-pertama-24-jam-perselingkuhan',
    'Mengetahui fakta bahwa pasangan selingkuh adalah salah satu trauma emosional terbesar yang dapat dialami seseorang. Syok, gemetar, mual, dan denial adalah reaksi neurobiologis alami saat sistem saraf Anda mengalami ancaman berat.\n\n### Langkah Darurat 24 Jam Pertama:\n1. **Jangan Mengambil Keputusan Besar Hari Ini**: Jangan terburu-buru menandatangani dokumen bercerai atau mengusir pasangan saat emosi puncak. Tunda keputusan permanen hingga pikiran Anda kembali jernih.\n2. **Amankan Bukti & Batasi Konfrontasi**: Simpan bukti-bukti secara privat (screenshot/cloud). Hindari kekerasan fisik atau percekcokan berjam-jam yang merusak energi Anda.\n3. **Cari Ruang Aman Privat**: Hubungi 1 orang sahabat terpercaya atau datanglah ke tempat aman tempat Anda bisa menangis tanpa dinilai.\n4. **Praktikkan Grounding 5-4-3-2-1**: Tatap 5 benda di sekitar, sentuh 4 tekstur, dengar 3 suara, hirup 2 aroma, dan rasakan 1 sensasi napas untuk menurunkan kepanikan.',
    'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    false,
    '22222222-2222-2222-2222-222222222202'
  ),
  (
    '44444444-4444-4444-4444-444444444402',
    'Kenapa Menangis Setiap Hari Itu Normal dalam Proses Trauma Healing',
    'kenapa-menangis-setiap-hari-trauma-healing',
    'Air mata bukanlah tanda kelemahan, melainkan mekanisme biologis tubuh untuk melepaskan hormon kortisol dan zat beracun stres dari sistem saraf Anda.\n\nKetika kepercayaan dihancurkan, otak memproses rasa kehilangan tersebut mirip dengan duka kematian (grief). Anda sedang berduka atas bayangan masa depan yang hancur.\n\n### Mengapa Anda Masih Menangis?\n- **Emotional Release**: Menangis merangsang produksi endorfin dan oksitosin (hormon penenang alami).\n- **Penyesuaian Realita**: Otak butuh waktu memproses perbedaan antara siapa pasangan Anda dulu vs siapa dia sekarang.\n- **Pemicu Memori (Memory Triggers)**: Tempat, musik, atau bau tertentu secara otomatis mengaktifkan trauma memori di amygdala.',
    NULL,
    false,
    '22222222-2222-2222-2222-222222222201'
  ),
  (
    '44444444-4444-4444-4444-444444444403',
    'Panduan Evaluasi: Kapan Rumah Tangga Layak Diperjuangkan vs Harus Dilepaskan',
    'evaluasi-bertahan-atau-melepaskan-rumah-tangga',
    'Salah satu kebingungan terberat korban perselingkuhan adalah dilema: *"Apakah saya harus bertahan demi anak/keluarga atau saya harus melangkah pergi?"*\n\n### Indikator Hubungan Layak Diperjuangkan (Green Flags):\n1. Pasangan **mengakui kesalahan sepenuhnya** tanpa menyalahkan Anda atau keadaan.\n2. Pasangan **memutus kontak 100%** dengan pihak ketiga secara transparan.\n3. Pasangan bersedia bersikap **terbuka total** (transparansi ponsel, posisi, dan jadwal).\n4. Pasangan bersedia mengikuti konseling profesional bersama Anda.\n\n### Indikator Merah (Red Flags Kapan Harus Bertindak/Melepaskan):\n1. Pasangan masih menyalahkan Anda (*"Kamu yang bikin aku selingkuh"*).\n2. Pasangan melakukan *Gaslighting* dan memutarbalikkan fakta.\n3. Pasangan terus mengulangi kebohongan dan tidak ada rasa penyesalan tulus (*remorse*).\n4. Ada ancaman kekerasan fisik atau emosional berulang.',
    NULL,
    true,
    '22222222-2222-2222-2222-222222222204'
  ),
  (
    '44444444-4444-4444-4444-444444444404',
    'Teknik Menghentikan Rumor Overthinking & Spiral Pikiran Buruk',
    'teknik-menghentikan-overthinking-spiral-pikiran',
    'Overthinking setelah dikhianati disebabkan oleh usaha otak untuk *mencari kepastian* di tengah situasi yang mendadak tidak aman.\n\n### 3 Langkah Memutus Skenario Overthinking:\n1. **Teknik Fact vs Fiction**: Tanyakan pada diri sendiri: *"Apakah ini fakta yang terbukti hari ini, atau sekadar skenario terburuk yang dibayangkan otaku?"*\n2. **Waktu Khusus Khawatir (Worry Window)**: Alokasikan waktu 15 menit di sore hari untuk menuliskan semua kekhawatiran. Di luar jam tersebut, katakan: *"Aku akan memikirkannya saat Worry Window nanti."*\n3. **Relaksasi Pernapasan Kotak (Box Breathing 4-4-4-4)**: Tarik napas 4 detik, tahan 4 detik, hembuskan 4 detik, tahan 4 detik. Lakukan 5 siklus.',
    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    true,
    '22222222-2222-2222-2222-222222222207'
  ),
  (
    '44444444-4444-4444-4444-444444444405',
    'Mengenali Taktik Manipulasi Gaslighting & Silent Treatment Pasangan',
    'mengenali-gaslighting-silent-treatment-pasangan',
    'Gaslighting adalah bentuk manipulasi psikologis di mana pelaku membuat korban mempertanyakan ingatan, persepsi, atau kesehatan mental mereka sendiri.\n\n### Contoh Kalimat Gaslighting Populer:\n- *"Kamu terlalu baperan/paranoik."*\n- *"Aku nggak pernah ngomong begitu, kamu ngayal."*\n- *"Kalau kamu melayani aku dengan benar, aku nggak akan nyari di luar."*\n\n### Cara Menghadapi Gaslighting:\n- Catat fakta dalam jurnal secara konsisten agar Anda memiliki jangkar realita.\n- Jangan berdebat tentang persepsi Anda. Katakan: *"Aku tahu apa yang kulihat dan kurasakan, dan aku tidak menerima diperlakukan seperti ini."*',
    NULL,
    true,
    '22222222-2222-2222-2222-222222222205'
  ),
  (
    '44444444-4444-4444-4444-444444444406',
    'Audio Latihan Meditasi: Melepaskan Kemarahan & Rasa Dendam yang Membakar',
    'audio-meditasi-melepaskan-kemarahan-dendam',
    'Kemarahan yang ditahan di dalam tubuh ibarat menggenggam bara api dengan niat melemparnya ke orang lain — yang pertama kali terbakar adalah tangan Anda sendiri.\n\nDalam sesi audio ini, Anda akan dipandu untuk mengakui kemarahan tersebut tanpa menghakimi diri sendiri, membiarkan suhunya mereda, dan mengalirkan energinya menjadi ketegasan diri.',
    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    true,
    '22222222-2222-2222-2222-222222222207'
  ),
  (
    '44444444-4444-4444-4444-444444444407',
    'Membangun Kembali Kepercayaan yang Hancur: Tahapan Rekonsiliasi Tulus',
    'membangun-kembali-kepercayaan-rekonsiliasi',
    'Memperbaiki rumah tangga pasca perselingkuhan bukanlah kembali ke masa lalu, melainkan membangun rumah tangga baru di atas puing-puing lama.\n\n### 3 Pilar Rekonsiliasi Kepercayaan:\n1. **Transparansi Radikal**: Pasangan membuka sandi HP, lokasi live, dan catatan keuangan secara sukarela.\n2. **Konsistensi Tindakan v Kata-Kata**: Kepercayaan dibangun melalui bukti kecil setiap hari dalam hitungan bulan dan tahun.\n3. **Empati Tanpa Batas**: Pasangan penjelajah tidak boleh bosan mendengar kecemasan Anda dan siap memberikan penegasan kembali.',
    NULL,
    true,
    '22222222-2222-2222-2222-222222222203'
  )
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  slug = EXCLUDED.slug,
  content_body = EXCLUDED.content_body,
  media_url = EXCLUDED.media_url,
  is_premium = EXCLUDED.is_premium,
  category_id = EXCLUDED.category_id;

-- Seed Material Recommendation Mappings
INSERT INTO public.material_mappings (material_id, condition_id, question_id) VALUES
  ('44444444-4444-4444-4444-444444444401', '11111111-1111-1111-1111-111111111101', NULL),
  ('44444444-4444-4444-4444-444444444401', NULL, '33333333-3333-3333-3333-333333333306'),
  ('44444444-4444-4444-4444-444444444402', '11111111-1111-1111-1111-111111111102', NULL),
  ('44444444-4444-4444-4444-444444444402', NULL, '33333333-3333-3333-3333-333333333301'),
  ('44444444-4444-4444-4444-444444444403', '11111111-1111-1111-1111-111111111103', NULL),
  ('44444444-4444-4444-4444-444444444403', NULL, '33333333-3333-3333-3333-333333333305'),
  ('44444444-4444-4444-4444-444444444404', '11111111-1111-1111-1111-111111111106', NULL),
  ('44444444-4444-4444-4444-444444444404', NULL, '33333333-3333-3333-3333-333333333304'),
  ('44444444-4444-4444-4444-444444444405', '11111111-1111-1111-1111-111111111104', NULL),
  ('44444444-4444-4444-4444-444444444405', NULL, '33333333-3333-3333-3333-333333333302'),
  ('44444444-4444-4444-4444-444444444406', '11111111-1111-1111-1111-111111111105', NULL),
  ('44444444-4444-4444-4444-444444444406', NULL, '33333333-3333-3333-3333-333333333309'),
  ('44444444-4444-4444-4444-444444444407', '11111111-1111-1111-1111-111111111107', NULL),
  ('44444444-4444-4444-4444-444444444407', NULL, '33333333-3333-3333-3333-333333333307'),
  ('44444444-4444-4444-4444-444444444407', NULL, '33333333-3333-3333-3333-333333333308')
ON CONFLICT DO NOTHING;
