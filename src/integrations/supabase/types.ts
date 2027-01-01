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
      areas: {
        Row: {
          created_at: string
          id: string
          name: string
          zone_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          zone_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          zone_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "areas_zone_id_fkey"
            columns: ["zone_id"]
            isOneToOne: false
            referencedRelation: "zones"
            referencedColumns: ["id"]
          },
        ]
      }
      arena_bookings: {
        Row: {
          access_key: string
          amount: number
          booking_type: string
          commission_amount: number
          commission_paid: boolean
          created_at: string
          customer_name: string
          hold_until: string
          hours: number
          id: string
          phone: string
          proof_path: string
          receipt_no: string | null
          reference: string
          referrer_name: string
          review_note: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          access_key?: string
          amount: number
          booking_type: string
          commission_amount?: number
          commission_paid?: boolean
          created_at?: string
          customer_name: string
          hold_until?: string
          hours: number
          id?: string
          phone: string
          proof_path: string
          receipt_no?: string | null
          reference?: string
          referrer_name?: string
          review_note?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Update: {
          access_key?: string
          amount?: number
          booking_type?: string
          commission_amount?: number
          commission_paid?: boolean
          created_at?: string
          customer_name?: string
          hold_until?: string
          hours?: number
          id?: string
          phone?: string
          proof_path?: string
          receipt_no?: string | null
          reference?: string
          referrer_name?: string
          review_note?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
        }
        Relationships: []
      }
      arena_sessions: {
        Row: {
          booking_id: string
          ends_at: string
          id: string
          starts_at: string
        }
        ComputedFields: never
        Insert: {
          booking_id: string
          ends_at: string
          id?: string
          starts_at: string
        }
        Update: {
          booking_id?: string
          ends_at?: string
          id?: string
          starts_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "arena_sessions_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "arena_bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      arena_settings: {
        Row: {
          account_name: string
          account_number: string
          bank_name: string
          closing_hour: number
          evening_end: number | null
          evening_rate: number
          evening_start: number | null
          event_rate: number
          id: number
          instructions: string
          monthly_hours: number
          monthly_rate: number
          monthly_sessions: number
          morning_end: number | null
          morning_rate: number
          morning_start: number | null
          night_end: number | null
          night_rate: number
          night_start: number | null
          opening_hour: number
          regular_rate: number
          three_days_rate: number
        }
        ComputedFields: never
        Insert: {
          account_name?: string
          account_number?: string
          bank_name?: string
          closing_hour?: number
          evening_end?: number | null
          evening_rate?: number
          evening_start?: number | null
          event_rate?: number
          id?: number
          instructions?: string
          monthly_hours?: number
          monthly_rate?: number
          monthly_sessions?: number
          morning_end?: number | null
          morning_rate?: number
          morning_start?: number | null
          night_end?: number | null
          night_rate?: number
          night_start?: number | null
          opening_hour?: number
          regular_rate?: number
          three_days_rate?: number
        }
        Update: {
          account_name?: string
          account_number?: string
          bank_name?: string
          closing_hour?: number
          evening_end?: number | null
          evening_rate?: number
          evening_start?: number | null
          event_rate?: number
          id?: number
          instructions?: string
          monthly_hours?: number
          monthly_rate?: number
          monthly_sessions?: number
          morning_end?: number | null
          morning_rate?: number
          morning_start?: number | null
          night_end?: number | null
          night_rate?: number
          night_start?: number | null
          opening_hour?: number
          regular_rate?: number
          three_days_rate?: number
        }
        Relationships: []
      }
      easy_buy_programs: {
        Row: {
          active: boolean
          created_at: string
          description: string | null
          id: string
          max_months: number
          min_down_pct: number
          name: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          description?: string | null
          id?: string
          max_months?: number
          min_down_pct?: number
          name: string
          sort?: number
        }
        Update: {
          active?: boolean
          created_at?: string
          description?: string | null
          id?: string
          max_months?: number
          min_down_pct?: number
          name?: string
          sort?: number
        }
        Relationships: []
      }
      inquiries: {
        Row: {
          created_at: string
          id: string
          message: string | null
          name: string
          phone: string
          property_code: string | null
          property_id: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          message?: string | null
          name: string
          phone: string
          property_code?: string | null
          property_id?: string | null
          status?: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string | null
          name?: string
          phone?: string
          property_code?: string | null
          property_id?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "inquiries_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      inspections: {
        Row: {
          created_at: string
          estate: string
          id: string
          name: string
          note: string | null
          phone: string
          preferred_date: string
          status: string
          time_slot: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          estate: string
          id?: string
          name: string
          note?: string | null
          phone: string
          preferred_date: string
          status?: string
          time_slot: string
        }
        Update: {
          created_at?: string
          estate?: string
          id?: string
          name?: string
          note?: string | null
          phone?: string
          preferred_date?: string
          status?: string
          time_slot?: string
        }
        Relationships: []
      }
      owner_handovers: {
        Row: {
          completed: boolean
          created_at: string
          id: number
          owner_user_id: string
          previous_user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          created_at?: string
          id?: number
          owner_user_id: string
          previous_user_id: string
        }
        Update: {
          completed?: boolean
          created_at?: string
          id?: number
          owner_user_id?: string
          previous_user_id?: string
        }
        Relationships: []
      }
      properties: {
        Row: {
          area_id: string | null
          category: string
          code: string
          condition: string | null
          contact_phone: string | null
          cover_key: string | null
          created_at: string
          description: string | null
          easy_buy: boolean
          featured: boolean
          id: string
          is_demo: boolean
          lat: number | null
          lng: number | null
          price: number
          published: boolean
          size_text: string | null
          status: string
          title: string
          transaction: string
          unit_no: string | null
          units_available: number
          updated_at: string
          zone_id: string | null
        }
        ComputedFields: never
        Insert: {
          area_id?: string | null
          category: string
          code: string
          condition?: string | null
          contact_phone?: string | null
          cover_key?: string | null
          created_at?: string
          description?: string | null
          easy_buy?: boolean
          featured?: boolean
          id?: string
          is_demo?: boolean
          lat?: number | null
          lng?: number | null
          price?: number
          published?: boolean
          size_text?: string | null
          status?: string
          title: string
          transaction: string
          unit_no?: string | null
          units_available?: number
          updated_at?: string
          zone_id?: string | null
        }
        Update: {
          area_id?: string | null
          category?: string
          code?: string
          condition?: string | null
          contact_phone?: string | null
          cover_key?: string | null
          created_at?: string
          description?: string | null
          easy_buy?: boolean
          featured?: boolean
          id?: string
          is_demo?: boolean
          lat?: number | null
          lng?: number | null
          price?: number
          published?: boolean
          size_text?: string | null
          status?: string
          title?: string
          transaction?: string
          unit_no?: string | null
          units_available?: number
          updated_at?: string
          zone_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "properties_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "properties_zone_id_fkey"
            columns: ["zone_id"]
            isOneToOne: false
            referencedRelation: "zones"
            referencedColumns: ["id"]
          },
        ]
      }
      property_photos: {
        Row: {
          created_at: string
          id: string
          path: string | null
          property_id: string
          sort: number
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          path?: string | null
          property_id: string
          sort?: number
          url: string
        }
        Update: {
          created_at?: string
          id?: string
          path?: string | null
          property_id?: string
          sort?: number
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_photos_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      sales: {
        Row: {
          amount: number
          amount_paid: number
          buyer_address: string | null
          buyer_name: string
          buyer_phone: string
          created_at: string
          created_by: string | null
          id: string
          monthly: number | null
          months: number | null
          notes: string | null
          payment_method: string
          plot_details: string | null
          property_code: string | null
          property_id: string | null
          property_title: string | null
          receipt_no: string
          sale_date: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          amount_paid?: number
          buyer_address?: string | null
          buyer_name: string
          buyer_phone: string
          created_at?: string
          created_by?: string | null
          id?: string
          monthly?: number | null
          months?: number | null
          notes?: string | null
          payment_method: string
          plot_details?: string | null
          property_code?: string | null
          property_id?: string | null
          property_title?: string | null
          receipt_no: string
          sale_date?: string
        }
        Update: {
          amount?: number
          amount_paid?: number
          buyer_address?: string | null
          buyer_name?: string
          buyer_phone?: string
          created_at?: string
          created_by?: string | null
          id?: string
          monthly?: number | null
          months?: number | null
          notes?: string | null
          payment_method?: string
          plot_details?: string | null
          property_code?: string | null
          property_id?: string | null
          property_title?: string | null
          receipt_no?: string
          sale_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "sales_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          easy_buy_enabled: boolean
          id: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          easy_buy_enabled?: boolean
          id?: number
          updated_at?: string
        }
        Update: {
          easy_buy_enabled?: boolean
          id?: number
          updated_at?: string
        }
        Relationships: []
      }
      streets: {
        Row: {
          area_id: string
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          area_id: string
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          area_id?: string
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "streets_area_id_fkey"
            columns: ["area_id"]
            isOneToOne: false
            referencedRelation: "areas"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      zones: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          sort?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          sort?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      approve_owner_handover: {
        Args: { _owner_id: string }
        Returns: undefined
      }
      arena_availability: {
        Args: { _from: string; _to: string }
        Returns: {
          ends_at: string
          starts_at: string
        }[]
      }
      arena_reserve: {
        Args: {
          _amount: number
          _dates: string[]
          _hours: number
          _name: string
          _phone: string
          _proof: string
          _referrer: string
          _type: string
        }
        Returns: {
          access_key: string
          amount: number
          booking_type: string
          commission_amount: number
          commission_paid: boolean
          created_at: string
          customer_name: string
          hold_until: string
          hours: number
          id: string
          phone: string
          proof_path: string
          receipt_no: string | null
          reference: string
          referrer_name: string
          review_note: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
        }
        SetofOptions: {
          from: "*"
          to: "arena_bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      arena_review: {
        Args: {
          _commission: number
          _id: string
          _note: string
          _paid: boolean
          _referrer: string
          _status: string
        }
        Returns: undefined
      }
      arena_summary: { Args: { _from: string; _to: string }; Returns: Json }
      delete_demo_properties: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      next_property_code: { Args: { _prefix: string }; Returns: string }
      next_receipt_no: { Args: Record<PropertyKey, never>; Returns: string }
    }
    Enums: {
      app_role: "admin" | "staff"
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
    Enums: {
      app_role: ["admin", "staff"],
    },
  },
} as const
