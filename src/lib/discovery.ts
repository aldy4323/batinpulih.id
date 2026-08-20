import { supabase } from "@/integrations/supabase/client";

export interface UserCondition {
  id: string;
  emoji: string;
  label_text: string;
  order_index: number;
}

export interface MaterialCategory {
  id: string;
  emoji: string;
  name: string;
  description: string | null;
  order_index: number;
}

export interface DiscoveryQuestion {
  id: string;
  question_text: string;
  order_index: number;
}

export interface MaterialItem {
  id: string;
  title: string;
  slug: string;
  content_body: string;
  media_url: string | null;
  is_premium: boolean;
  category_id: string | null;
  created_at: string;
  category?: MaterialCategory | null;
}

export interface MaterialMapping {
  id: string;
  material_id: string;
  condition_id: string | null;
  question_id: string | null;
}

/**
 * Fallback static data if database is initialising or offline
 */
export const DEFAULT_USER_CONDITIONS: UserCondition[] = [
  {
    id: "11111111-1111-1111-1111-111111111101",
    emoji: "💔",
    label_text: "Baru mengetahui perselingkuhan",
    order_index: 1,
  },
  {
    id: "11111111-1111-1111-1111-111111111102",
    emoji: "😢",
    label_text: "Masih sangat sakit",
    order_index: 2,
  },
  {
    id: "11111111-1111-1111-1111-111111111103",
    emoji: "🤯",
    label_text: "Bingung harus bertahan atau pergi",
    order_index: 3,
  },
  {
    id: "11111111-1111-1111-1111-111111111104",
    emoji: "😔",
    label_text: "Sulit move on",
    order_index: 4,
  },
  {
    id: "11111111-1111-1111-1111-111111111105",
    emoji: "😡",
    label_text: "Dipenuhi marah dan dendam",
    order_index: 5,
  },
  {
    id: "11111111-1111-1111-1111-111111111106",
    emoji: "😰",
    label_text: "Overthinking setiap hari",
    order_index: 6,
  },
  {
    id: "11111111-1111-1111-1111-111111111107",
    emoji: "❤️",
    label_text: "Sedang mencoba memperbaiki rumah tangga",
    order_index: 7,
  },
  {
    id: "11111111-1111-1111-1111-111111111108",
    emoji: "🌱",
    label_text: "Sedang fokus menyembuhkan diri",
    order_index: 8,
  },
];

export const DEFAULT_CATEGORIES: (MaterialCategory & { subtopics: string[] })[] = [
  {
    id: "22222222-2222-2222-2222-222222222201",
    emoji: "🌿",
    name: "Luka Batin",
    description: "Apa itu luka batin, Mengapa sulit sembuh, Tahapan penyembuhan, Trigger emosi",
    order_index: 1,
    subtopics: [
      "Apa itu luka batin",
      "Mengapa sulit sembuh",
      "Tahapan penyembuhan",
      "Trigger emosi",
    ],
  },
  {
    id: "22222222-2222-2222-2222-222222222202",
    emoji: "❤️",
    name: "Perselingkuhan",
    description:
      "Mengapa orang selingkuh, Dampak perselingkuhan, Kesalahan korban, Tanda perubahan pasangan",
    order_index: 2,
    subtopics: [
      "Mengapa orang selingkuh",
      "Dampak perselingkuhan",
      "Kesalahan korban",
      "Tanda perubahan pasangan",
    ],
  },
  {
    id: "22222222-2222-2222-2222-222222222203",
    emoji: "🏠",
    name: "Memperbaiki Rumah Tangga",
    description: "Membangun komunikasi, Mengembalikan kepercayaan, Menetapkan batasan, Memaafkan",
    order_index: 3,
    subtopics: [
      "Membangun komunikasi",
      "Mengembalikan kepercayaan",
      "Menetapkan batasan",
      "Memaafkan",
    ],
  },
  {
    id: "22222222-2222-2222-2222-222222222204",
    emoji: "⚖️",
    name: "Bertahan atau Melepaskan",
    description: "Layak diperjuangkan vs kapan berhenti, Red/Green flag, Ambil keputusan",
    order_index: 4,
    subtopics: ["Layak diperjuangkan vs kapan berhenti", "Red/Green flag", "Ambil keputusan"],
  },
  {
    id: "22222222-2222-2222-2222-222222222205",
    emoji: "🧠",
    name: "Mengenal Perilaku Pasangan",
    description: "Manipulatif, Gaslighting, Silent treatment, Kebohongan, Siklus selingkuh",
    order_index: 5,
    subtopics: ["Manipulatif", "Gaslighting", "Silent treatment", "Kebohongan", "Siklus selingkuh"],
  },
  {
    id: "22222222-2222-2222-2222-222222222206",
    emoji: "💖",
    name: "Mencintai Diri Sendiri",
    description: "Self-worth, Self-care, Boundaries, Percaya diri",
    order_index: 6,
    subtopics: ["Self-worth", "Self-care", "Boundaries", "Percaya diri"],
  },
  {
    id: "22222222-2222-2222-2222-222222222207",
    emoji: "🌱",
    name: "Healing",
    description: "Journaling, Meditasi, Relaksasi, Afirmasi, Mengelola emosi",
    order_index: 7,
    subtopics: ["Journaling", "Meditasi", "Relaksasi", "Afirmasi", "Mengelola emosi"],
  },
  {
    id: "22222222-2222-2222-2222-222222222208",
    emoji: "👶",
    name: "Anak dan Keluarga",
    description: "Menjelaskan konflik ke anak, Dampak pada anak, Co-parenting",
    order_index: 8,
    subtopics: ["Menjelaskan konflik ke anak", "Dampak pada anak", "Co-parenting"],
  },
  {
    id: "22222222-2222-2222-2222-222222222209",
    emoji: "🙏",
    name: "Spiritual",
    description: "Doa, Ikhlas, Memaafkan, Berserah, Bersyukur",
    order_index: 9,
    subtopics: ["Doa", "Ikhlas", "Memaafkan", "Berserah", "Bersyukur"],
  },
  {
    id: "22222222-2222-2222-2222-222222222210",
    emoji: "🚀",
    name: "Bangkit Kembali",
    description: "Memulai hidup baru, Karier, Pertemanan, Rutinitas sehat, Tujuan hidup",
    order_index: 10,
    subtopics: ["Memulai hidup baru", "Karier", "Pertemanan", "Rutinitas sehat", "Tujuan hidup"],
  },
];

export const DEFAULT_QUESTIONS: DiscoveryQuestion[] = [
  {
    id: "33333333-3333-3333-3333-333333333301",
    question_text: "Kenapa saya masih menangis setiap hari?",
    order_index: 1,
  },
  {
    id: "33333333-3333-3333-3333-333333333302",
    question_text: "Kenapa suami bisa berubah?",
    order_index: 2,
  },
  {
    id: "33333333-3333-3333-3333-333333333303",
    question_text: "Apa saya terlalu bodoh karena memaafkan?",
    order_index: 3,
  },
  {
    id: "33333333-3333-3333-3333-333333333304",
    question_text: "Bagaimana cara berhenti overthinking?",
    order_index: 4,
  },
  {
    id: "33333333-3333-3333-3333-333333333305",
    question_text: "Apakah rumah tangga saya masih bisa diselamatkan?",
    order_index: 5,
  },
  {
    id: "33333333-3333-3333-3333-333333333306",
    question_text: "Bagaimana menghadapi pelakor?",
    order_index: 6,
  },
  {
    id: "33333333-3333-3333-3333-333333333307",
    question_text: "Bagaimana membangun kembali kepercayaan?",
    order_index: 7,
  },
  {
    id: "33333333-3333-3333-3333-333333333308",
    question_text: "Bagaimana memaafkan tanpa melupakan?",
    order_index: 8,
  },
  {
    id: "33333333-3333-3333-3333-333333333309",
    question_text: "Bagaimana agar tidak bergantung secara emosional?",
    order_index: 9,
  },
];

/**
 * Fetch all user conditions for Method 1
 */
export async function fetchUserConditions(): Promise<UserCondition[]> {
  const { data, error } = await supabase
    .from("user_conditions")
    .select("*")
    .order("order_index", { ascending: true });

  if (error || !data || data.length === 0) {
    return DEFAULT_USER_CONDITIONS;
  }
  return data as UserCondition[];
}

/**
 * Fetch all material categories for Method 2
 */
export async function fetchMaterialCategories(): Promise<MaterialCategory[]> {
  const { data, error } = await supabase
    .from("material_categories")
    .select("*")
    .order("order_index", { ascending: true });

  if (error || !data || data.length === 0) {
    return DEFAULT_CATEGORIES;
  }
  return data as MaterialCategory[];
}

/**
 * Fetch all discovery questions for Method 3
 */
export async function fetchDiscoveryQuestions(): Promise<DiscoveryQuestion[]> {
  const { data, error } = await supabase
    .from("questions_discovery")
    .select("*")
    .order("order_index", { ascending: true });

  if (error || !data || data.length === 0) {
    return DEFAULT_QUESTIONS;
  }
  return data as DiscoveryQuestion[];
}

/**
 * Fetch materials recommended for a specific user condition (Metode 1)
 */
export async function fetchMaterialsByCondition(conditionId: string): Promise<MaterialItem[]> {
  // First query material_mappings for this condition
  const { data: mappings } = await supabase
    .from("material_mappings")
    .select("material_id")
    .eq("condition_id", conditionId);

  const materialIds = mappings?.map((m) => m.material_id) || [];

  if (materialIds.length === 0) {
    // Fallback: search materials table
    const { data: fallbackData } = await supabase
      .from("materials")
      .select("*, category:material_categories(*)")
      .limit(6);
    return (fallbackData || []) as MaterialItem[];
  }

  const { data: materials, error } = await supabase
    .from("materials")
    .select("*, category:material_categories(*)")
    .in("id", materialIds)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (materials || []) as MaterialItem[];
}

/**
 * Fetch materials for a specific category (Metode 2)
 */
export async function fetchMaterialsByCategory(categoryId: string): Promise<MaterialItem[]> {
  const { data: materials, error } = await supabase
    .from("materials")
    .select("*, category:material_categories(*)")
    .eq("category_id", categoryId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (materials || []) as MaterialItem[];
}

/**
 * Fetch materials mapped to a popular question (Metode 3)
 */
export async function fetchMaterialsByQuestion(questionId: string): Promise<MaterialItem[]> {
  const { data: mappings } = await supabase
    .from("material_mappings")
    .select("material_id")
    .eq("question_id", questionId);

  const materialIds = mappings?.map((m) => m.material_id) || [];

  if (materialIds.length === 0) {
    // Fallback
    const { data: fallbackData } = await supabase
      .from("materials")
      .select("*, category:material_categories(*)")
      .limit(4);
    return (fallbackData || []) as MaterialItem[];
  }

  const { data: materials, error } = await supabase
    .from("materials")
    .select("*, category:material_categories(*)")
    .in("id", materialIds)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (materials || []) as MaterialItem[];
}

/**
 * Search materials by title or content
 */
export async function searchMaterials(query: string): Promise<MaterialItem[]> {
  if (!query.trim()) return [];

  const { data, error } = await supabase
    .from("materials")
    .select("*, category:material_categories(*)")
    .or(`title.ilike.%${query}%,content_body.ilike.%${query}%`)
    .limit(10);

  if (error) throw error;
  return (data || []) as MaterialItem[];
}
