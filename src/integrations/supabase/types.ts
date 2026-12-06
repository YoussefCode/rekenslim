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
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      class_domains: {
        Row: {
          class_id: string
          created_at: string
          description: string | null
          domain_name: string
          html_file_url: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          class_id: string
          created_at?: string
          description?: string | null
          domain_name: string
          html_file_url?: string | null
          id?: string
          updated_at?: string
        }
        Update: {
          class_id?: string
          created_at?: string
          description?: string | null
          domain_name?: string
          html_file_url?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_domains_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      class_students: {
        Row: {
          class_id: string
          created_at: string
          id: string
          student_id: string
        }
        ComputedFields: never
        Insert: {
          class_id: string
          created_at?: string
          id?: string
          student_id: string
        }
        Update: {
          class_id?: string
          created_at?: string
          id?: string
          student_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "class_students_class_id_fkey"
            columns: ["class_id"]
            isOneToOne: false
            referencedRelation: "classes"
            referencedColumns: ["id"]
          },
        ]
      }
      classes: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      content: {
        Row: {
          created_at: string
          description: string | null
          id: string
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      practice_materials: {
        Row: {
          created_at: string
          description: string | null
          html_file_url: string | null
          id: string
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          html_file_url?: string | null
          id?: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          html_file_url?: string | null
          id?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      practice_questions: {
        Row: {
          answer: string
          created_at: string
          explanation: string | null
          id: string
          practice_set_id: string
          question_text: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer: string
          created_at?: string
          explanation?: string | null
          id?: string
          practice_set_id: string
          question_text: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          answer?: string
          created_at?: string
          explanation?: string | null
          id?: string
          practice_set_id?: string
          question_text?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "practice_questions_practice_set_id_fkey"
            columns: ["practice_set_id"]
            isOneToOne: false
            referencedRelation: "practice_sets"
            referencedColumns: ["id"]
          },
        ]
      }
      practice_sets: {
        Row: {
          created_at: string
          description: string | null
          domain: string
          id: string
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          domain: string
          id?: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          domain?: string
          id?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          first_name: string | null
          id: string
          last_login_at: string | null
          last_name: string | null
          role: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          first_name?: string | null
          id?: string
          last_login_at?: string | null
          last_name?: string | null
          role?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string
          first_name?: string | null
          id?: string
          last_login_at?: string | null
          last_name?: string | null
          role?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      questions: {
        Row: {
          correct_answer: number
          created_at: string
          domain: string | null
          id: string
          level: string
          options: NonNullable<Json>
          question_text: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          correct_answer: number
          created_at?: string
          domain?: string | null
          id?: string
          level?: string
          options: NonNullable<Json>
          question_text: string
          updated_at?: string
        }
        Update: {
          correct_answer?: number
          created_at?: string
          domain?: string | null
          id?: string
          level?: string
          options?: NonNullable<Json>
          question_text?: string
          updated_at?: string
        }
        Relationships: []
      }
      quiz_submissions: {
        Row: {
          answers: NonNullable<Json>
          domain_results: Json | null
          email: string
          first_name: string
          id: string
          last_name: string
          level: string
          parent_name: string | null
          percentage: number
          phone_number: string
          score: number
          submitted_at: string
          total_questions: number
        }
        ComputedFields: never
        Insert: {
          answers: NonNullable<Json>
          domain_results?: Json | null
          email: string
          first_name: string
          id?: string
          last_name: string
          level?: string
          parent_name?: string | null
          percentage: number
          phone_number: string
          score: number
          submitted_at?: string
          total_questions: number
        }
        Update: {
          answers?: NonNullable<Json>
          domain_results?: Json | null
          email?: string
          first_name?: string
          id?: string
          last_name?: string
          level?: string
          parent_name?: string | null
          percentage?: number
          phone_number?: string
          score?: number
          submitted_at?: string
          total_questions?: number
        }
        Relationships: []
      }
      student_domain_results: {
        Row: {
          id: string
          result_data: NonNullable<Json>
          student_domain_id: string
          student_id: string
          submitted_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          result_data?: NonNullable<Json>
          student_domain_id: string
          student_id: string
          submitted_at?: string
        }
        Update: {
          id?: string
          result_data?: NonNullable<Json>
          student_domain_id?: string
          student_id?: string
          submitted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_domain_results_student_domain_id_fkey"
            columns: ["student_domain_id"]
            isOneToOne: false
            referencedRelation: "student_domains"
            referencedColumns: ["id"]
          },
        ]
      }
      student_domains: {
        Row: {
          class_domain_id: string | null
          created_at: string
          description: string | null
          domain_name: string
          html_file_url: string | null
          id: string
          student_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          class_domain_id?: string | null
          created_at?: string
          description?: string | null
          domain_name: string
          html_file_url?: string | null
          id?: string
          student_id: string
          updated_at?: string
        }
        Update: {
          class_domain_id?: string | null
          created_at?: string
          description?: string | null
          domain_name?: string
          html_file_url?: string | null
          id?: string
          student_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_domains_class_domain_id_fkey"
            columns: ["class_domain_id"]
            isOneToOne: false
            referencedRelation: "class_domains"
            referencedColumns: ["id"]
          },
        ]
      }
      student_materials: {
        Row: {
          content: string | null
          created_at: string
          file_url: string | null
          id: string
          student_domain_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          created_at?: string
          file_url?: string | null
          id?: string
          student_domain_id: string
          title: string
          updated_at?: string
        }
        Update: {
          content?: string | null
          created_at?: string
          file_url?: string | null
          id?: string
          student_domain_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_materials_student_domain_id_fkey"
            columns: ["student_domain_id"]
            isOneToOne: false
            referencedRelation: "student_domains"
            referencedColumns: ["id"]
          },
        ]
      }
      student_questions: {
        Row: {
          correct_answer: number
          created_at: string
          explanation: string | null
          id: string
          options: NonNullable<Json>
          question_text: string
          student_domain_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          correct_answer: number
          created_at?: string
          explanation?: string | null
          id?: string
          options?: NonNullable<Json>
          question_text: string
          student_domain_id: string
          updated_at?: string
        }
        Update: {
          correct_answer?: number
          created_at?: string
          explanation?: string | null
          id?: string
          options?: NonNullable<Json>
          question_text?: string
          student_domain_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "student_questions_student_domain_id_fkey"
            columns: ["student_domain_id"]
            isOneToOne: false
            referencedRelation: "student_domains"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_quiz_questions:
        | {
            Args: Record<PropertyKey, never>
            Returns: {
              correct_answer: number
              created_at: string
              id: string
              options: Json
              question_text: string
              updated_at: string
            }[]
          }
        | {
            Args: { quiz_level?: string }
            Returns: {
              correct_answer: number
              created_at: string
              domain: string
              id: string
              level: string
              options: Json
              question_text: string
              updated_at: string
            }[]
          }
      get_students_with_last_login: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          first_name: string
          last_login_at: string
          last_name: string
          role: string
          user_id: string
        }[]
      }
      is_admin: { Args: { _user_id: string }; Returns: boolean }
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
