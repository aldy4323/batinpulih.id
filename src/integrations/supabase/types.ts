export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      audio_first_aid: {
        Row: {
          audio_url: string
          category: Database["public"]["Enums"]["audio_category"]
          created_at: string
          duration_seconds: number
          id: string
          title: string
        }
        Insert: {
          audio_url: string
          category: Database["public"]["Enums"]["audio_category"]
          created_at?: string
          duration_seconds?: number
          id?: string
          title: string
        }
        Update: {
          audio_url?: string
          category?: Database["public"]["Enums"]["audio_category"]
          created_at?: string
          duration_seconds?: number
          id?: string
          title?: string
        }
        Relationships: []
      }
      community_posts: {
        Row: {
          content: string
          created_at: string
          id: string
          is_anonymous: boolean
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          is_anonymous?: boolean
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          is_anonymous?: boolean
          user_id?: string
        }
        Relationships: []
      }
      community_comments: {
        Row: {
          content: string
          created_at: string
          id: string
          is_admin_reply: boolean
          post_id: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          is_admin_reply?: boolean
          post_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          is_admin_reply?: boolean
          post_id?: string
          user_id?: string
        }
        Relationships: []
      }
      healing_modules: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_premium: boolean
          media_url: string | null
          order_index: number
          title: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_premium?: boolean
          media_url?: string | null
          order_index?: number
          title: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_premium?: boolean
          media_url?: string | null
          order_index?: number
          title?: string
        }
        Relationships: []
      }
      journal_prompts: {
        Row: {
          created_at: string
          id: string
          mood_category: string
          question_text: string
        }
        Insert: {
          created_at?: string
          id?: string
          mood_category: string
          question_text: string
        }
        Update: {
          created_at?: string
          id?: string
          mood_category?: string
          question_text?: string
        }
        Relationships: []
      }
      mentoring_leads: {
        Row: {
          created_at: string
          id: string
          note: string | null
          status: Database["public"]["Enums"]["lead_status"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          note?: string | null
          status?: Database["public"]["Enums"]["lead_status"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          note?: string | null
          status?: Database["public"]["Enums"]["lead_status"]
          user_id?: string
        }
        Relationships: []
      }
      mood_entries: {
        Row: {
          created_at: string
          id: string
          initial_intensity: number
          initial_mood: string
          journal_response: string | null
          post_intensity: number | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          initial_intensity: number
          initial_mood: string
          journal_response?: string | null
          post_intensity?: number | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          initial_intensity?: number
          initial_mood?: string
          journal_response?: string | null
          post_intensity?: number | null
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          is_banned: boolean
          membership_expires_at: string | null
          membership_status: Database["public"]["Enums"]["membership_status"]
          pin_hash: string | null
          tier_plan: string | null
          tier_expires_at: string | null
          daily_chat_count: number
          last_chat_reset: string | null
          user_profile_summary: string | null
        }
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          is_banned?: boolean
          membership_expires_at?: string | null
          membership_status?: Database["public"]["Enums"]["membership_status"]
          pin_hash?: string | null
          tier_plan?: string | null
          tier_expires_at?: string | null
          daily_chat_count?: number
          last_chat_reset?: string | null
          user_profile_summary?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          is_banned?: boolean
          membership_expires_at?: string | null
          membership_status?: Database["public"]["Enums"]["membership_status"]
          pin_hash?: string | null
          tier_plan?: string | null
          tier_expires_at?: string | null
          daily_chat_count?: number
          last_chat_reset?: string | null
          user_profile_summary?: string | null
        }
        Relationships: []
      }
      ai_chat_sessions: {
        Row: {
          id: string
          user_id: string
          title: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string | null
          created_at?: string
        }
        Relationships: []
      }
      ai_chat_messages: {
        Row: {
          id: string
          session_id: string
          sender: "user" | "assistant"
          content: string
          created_at: string
        }
        Insert: {
          id?: string
          session_id: string
          sender: "user" | "assistant"
          content: string
          created_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          sender?: "user" | "assistant"
          content?: string
          created_at?: string
        }
        Relationships: []
      }
      ai_knowledge_base: {
        Row: {
          id: string
          title: string
          category: string | null
          content: string
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          title: string
          category?: string | null
          content: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          category?: string | null
          content?: string
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      material_categories: {
        Row: {
          id: string
          emoji: string
          name: string
          description: string | null
          order_index: number
          created_at: string
        }
        Insert: {
          id?: string
          emoji?: string
          name: string
          description?: string | null
          order_index?: number
          created_at?: string
        }
        Update: {
          id?: string
          emoji?: string
          name?: string
          description?: string | null
          order_index?: number
          created_at?: string
        }
        Relationships: []
      }
      user_conditions: {
        Row: {
          id: string
          emoji: string
          label_text: string
          order_index: number
          created_at: string
        }
        Insert: {
          id?: string
          emoji?: string
          label_text: string
          order_index?: number
          created_at?: string
        }
        Update: {
          id?: string
          emoji?: string
          label_text?: string
          order_index?: number
          created_at?: string
        }
        Relationships: []
      }
      questions_discovery: {
        Row: {
          id: string
          question_text: string
          order_index: number
          created_at: string
        }
        Insert: {
          id?: string
          question_text: string
          order_index?: number
          created_at?: string
        }
        Update: {
          id?: string
          question_text?: string
          order_index?: number
          created_at?: string
        }
        Relationships: []
      }
      materials: {
        Row: {
          id: string
          title: string
          slug: string
          content_body: string
          media_url: string | null
          is_premium: boolean
          category_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          slug: string
          content_body: string
          media_url?: string | null
          is_premium?: boolean
          category_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          slug?: string
          content_body?: string
          media_url?: string | null
          is_premium?: boolean
          category_id?: string | null
          created_at?: string
        }
        Relationships: []
      }
      material_mappings: {
        Row: {
          id: string
          material_id: string
          condition_id: string | null
          question_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          material_id: string
          condition_id?: string | null
          question_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          material_id?: string
          condition_id?: string | null
          question_id?: string | null
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_delete_user: {
        Args: {
          target_user_id: string
        }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_premium: { Args: { _user_id: string }; Returns: boolean }
    }
    Enums: {
      app_role: "user" | "admin"
      audio_category: "Cemas" | "Marah" | "Sedih"
      lead_status: "new" | "contacted" | "completed"
      membership_status: "free" | "premium"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["user", "admin"],
      audio_category: ["Cemas", "Marah", "Sedih"],
      lead_status: ["new", "contacted", "completed"],
      membership_status: ["free", "premium"],
    },
  },
} as const
