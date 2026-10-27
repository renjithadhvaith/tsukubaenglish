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
      students: {
        Row: {
          class_name: string
          created_at: string
          grade: number | null
          nickname: string
          user_id: string
        }
        Insert: {
          class_name?: string
          created_at?: string
          grade?: number | null
          nickname: string
          user_id: string
        }
        Update: {
          class_name?: string
          created_at?: string
          grade?: number | null
          nickname?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_owner: { Args: never; Returns: boolean }
      has_owner: { Args: never; Returns: boolean }
      is_owner: { Args: never; Returns: boolean }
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
      teacher_clear_tries: { Args: { lock_ids: string[] }; Returns: undefined }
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
