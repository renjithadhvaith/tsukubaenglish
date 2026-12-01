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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      answers: {
        Row: {
          correct: boolean
          created_at: string
          game: string
          grade: string
          id: number
          unit: string
          user_id: string
          word: string
        }
        Insert: {
          correct: boolean
          created_at?: string
          game?: string
          grade?: string
          id?: never
          unit?: string
          user_id: string
          word: string
        }
        Update: {
          correct?: boolean
          created_at?: string
          game?: string
          grade?: string
          id?: never
          unit?: string
          user_id?: string
          word?: string
        }
        Relationships: []
      }
      attempts: {
        Row: {
          created_at: string
          game: string
          grade: string
          id: number
          score: number
          stars: number
          total: number
          unit: string
          user_id: string
        }
        Insert: {
          created_at?: string
          game?: string
          grade?: string
          id?: never
          score: number
          stars?: number
          total: number
          unit?: string
          user_id: string
        }
        Update: {
          created_at?: string
          game?: string
          grade?: string
          id?: never
          score?: number
          stars?: number
          total?: number
          unit?: string
          user_id?: string
        }
        Relationships: []
      }
      fun_scores: {
        Row: {
          created_at: string
          game: string
          grade: string
          id: number
          points: number
          user_id: string
        }
        Insert: {
          created_at?: string
          game: string
          grade: string
          id?: never
          points: number
          user_id?: string
        }
        Update: {
          created_at?: string
          game?: string
          grade?: string
          id?: never
          points?: number
          user_id?: string
        }
        Relationships: []
      }
      lock_flood: {
        Row: {
          fails: number
          lock_id: string
          wait_until: string | null
          window_start: string
        }
        Insert: {
          fails?: number
          lock_id: string
          wait_until?: string | null
          window_start?: string
        }
        Update: {
          fails?: number
          lock_id?: string
          wait_until?: string | null
          window_start?: string
        }
        Relationships: []
      }
      lock_tries: {
        Row: {
          device: string
          fails: number
          lock_id: string
          stage: number
          updated_at: string
          wait_until: string | null
        }
        Insert: {
          device: string
          fails?: number
          lock_id: string
          stage?: number
          updated_at?: string
          wait_until?: string | null
        }
        Update: {
          device?: string
          fails?: number
          lock_id?: string
          stage?: number
          updated_at?: string
          wait_until?: string | null
        }
        Relationships: []
      }
      locks: {
        Row: {
          code_hash: string
          enabled: boolean
          id: string
          is_default: boolean
          open_until: string | null
          updated_at: string
          version: number
        }
        Insert: {
          code_hash?: string
          enabled?: boolean
          id: string
          is_default?: boolean
          open_until?: string | null
          updated_at?: string
          version?: number
        }
        Update: {
          code_hash?: string
          enabled?: boolean
          id?: string
          is_default?: boolean
          open_until?: string | null
          updated_at?: string
          version?: number
        }
        Relationships: []
      }
      owners: {
        Row: {
          created_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      quiz_questions: {
        Row: {
          answer: string
          created_at: string
          grade: string
          id: string
          ja: string
          kind: string
          pic: string
          qkey: string | null
          question: string
          unit: string
          wrong: string[]
        }
        Insert: {
          answer?: string
          created_at?: string
          grade: string
          id?: string
          ja?: string
          kind?: string
          pic?: string
          qkey?: string | null
          question: string
          unit?: string
          wrong?: string[]
        }
        Update: {
          answer?: string
          created_at?: string
          grade?: string
          id?: string
          ja?: string
          kind?: string
          pic?: string
          qkey?: string | null
          question?: string
          unit?: string
          wrong?: string[]
        }
        Relationships: []
      }
      radar_backups: {
        Row: {
          data: Json
          key: string
          profile: string
          updated_at: string
        }
        Insert: {
          data: Json
          key: string
          profile?: string
          updated_at?: string
        }
        Update: {
          data?: Json
          key?: string
          profile?: string
          updated_at?: string
        }
        Relationships: []
      }
      share_links: {
        Row: {
          closed: boolean
          code_hash: string
          created_at: string
          flood_fails: number
          flood_start: string
          flood_until: string | null
          game: string
          grade: string
          id: string
          open_until: string
          title: string
          unit: string
        }
        Insert: {
          closed?: boolean
          code_hash: string
          created_at?: string
          flood_fails?: number
          flood_start?: string
          flood_until?: string | null
          game: string
          grade: string
          id: string
          open_until: string
          title?: string
          unit: string
        }
        Update: {
          closed?: boolean
          code_hash?: string
          created_at?: string
          flood_fails?: number
          flood_start?: string
          flood_until?: string | null
          game?: string
          grade?: string
          id?: string
          open_until?: string
          title?: string
          unit?: string
        }
        Relationships: []
      }
      share_tries: {
        Row: {
          device: string
          fails: number
          link_id: string
          stage: number
          updated_at: string
          wait_until: string | null
        }
        Insert: {
          device: string
          fails?: number
          link_id: string
          stage?: number
          updated_at?: string
          wait_until?: string | null
        }
        Update: {
          device?: string
          fails?: number
          link_id?: string
          stage?: number
          updated_at?: string
          wait_until?: string | null
        }
        Relationships: []
      }
      student_blocks: {
        Row: {
          created_at: string
          reason: string
          user_id: string
        }
        Insert: {
          created_at?: string
          reason?: string
          user_id: string
        }
        Update: {
          created_at?: string
          reason?: string
          user_id?: string
        }
        Relationships: []
      }
      students: {
        Row: {
          class_name: string
          created_at: string
          grade: number | null
          nickname: string
          seat: number | null
          user_id: string
        }
        Insert: {
          class_name?: string
          created_at?: string
          grade?: number | null
          nickname: string
          seat?: number | null
          user_id: string
        }
        Update: {
          class_name?: string
          created_at?: string
          grade?: number | null
          nickname?: string
          seat?: number | null
          user_id?: string
        }
        Relationships: []
      }
      trophy_stickers: {
        Row: {
          created_at: string
          game: string
          grade: string
          id: number
          place: number
          points: number
          user_id: string
          week: string
        }
        Insert: {
          created_at?: string
          game: string
          grade: string
          id?: never
          place: number
          points: number
          user_id: string
          week: string
        }
        Update: {
          created_at?: string
          game?: string
          grade?: string
          id?: never
          place?: number
          points?: number
          user_id?: string
          week?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      blocked_list: {
        Args: never
        Returns: {
          created_at: string
          reason: string
          user_id: string
        }[]
      }
      claim_owner: { Args: never; Returns: boolean }
      claim_trophy: {
        Args: {
          p_game: string
          p_grade: string
          p_since: string
          p_week: string
        }
        Returns: {
          is_new: boolean
          place: number
          points: number
        }[]
      }
      fun_top3: {
        Args: { p_game: string; p_grade: string; p_since: string }
        Returns: {
          is_me: boolean
          nickname: string
          place: number
          points: number
        }[]
      }
      has_owner: { Args: never; Returns: boolean }
      is_blocked: { Args: { uid: string }; Returns: boolean }
      is_owner: { Args: never; Returns: boolean }
      is_owner_user: { Args: { uid: string }; Returns: boolean }
      lock_status: {
        Args: never
        Returns: {
          enabled: boolean
          id: string
          is_default: boolean
          open_until: string
          version: number
        }[]
      }
      my_block: { Args: never; Returns: string }
      radar_backup_get: {
        Args: { p_key: string }
        Returns: {
          data: Json
          updated_at: string
        }[]
      }
      radar_backup_put: {
        Args: { p_data: Json; p_key: string; p_profile: string }
        Returns: string
      }
      share_close: { Args: { p_id: string }; Returns: boolean }
      share_create: {
        Args: {
          p_code: string
          p_game: string
          p_grade: string
          p_minutes: number
          p_title: string
          p_unit: string
        }
        Returns: string
      }
      share_list: {
        Args: never
        Returns: {
          closed: boolean
          created_at: string
          game: string
          grade: string
          id: string
          open_until: string
          title: string
          unit: string
        }[]
      }
      share_open: {
        Args: { p_code: string; p_device: string; p_id: string }
        Returns: {
          game: string
          grade: string
          open_until: string
          status: string
          title: string
          tries_left: number
          unit: string
          wait_until: string
        }[]
      }
      share_status: {
        Args: { p_id: string }
        Returns: {
          open_until: string
          status: string
        }[]
      }
      teacher_block: {
        Args: { target: string; why?: string }
        Returns: undefined
      }
      teacher_clear_tries: { Args: { lock_ids: string[] }; Returns: undefined }
      teacher_set_nickname: {
        Args: { new_nick: string; target: string }
        Returns: undefined
      }
      teacher_unblock: { Args: { target: string }; Returns: undefined }
      teacher_update: {
        Args: {
          lock_ids: string[]
          new_code?: string
          new_enabled?: boolean
          open_minutes?: number
          relock?: boolean
        }
        Returns: undefined
      }
      verify_code: {
        Args: { code: string; lock_id: string }
        Returns: {
          ok: boolean
          version: number
        }[]
      }
      verify_try: {
        Args: { code: string; device: string; lock_id: string }
        Returns: {
          ok: boolean
          tries_left: number
          version: number
          wait_until: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
