export type FocusMode = "pomodoro" | "deep_work" | "short_break" | "long_break";

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          default_focus_minutes: number;
          default_break_minutes: number;
          created_at: string;
        };
        Insert: {
          id: string;
          display_name?: string;
          default_focus_minutes?: number;
          default_break_minutes?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string;
          default_focus_minutes?: number;
          default_break_minutes?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      tasks: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          is_completed: boolean;
          estimated_pomodoros: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          is_completed?: boolean;
          estimated_pomodoros?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          is_completed?: boolean;
          estimated_pomodoros?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      focus_sessions: {
        Row: {
          id: string;
          user_id: string;
          task_id: string | null;
          duration_minutes: number;
          mode: FocusMode;
          completed_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          task_id?: string | null;
          duration_minutes: number;
          mode: FocusMode;
          completed_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          task_id?: string | null;
          duration_minutes?: number;
          mode?: FocusMode;
          completed_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Task = Database["public"]["Tables"]["tasks"]["Row"];
export type FocusSession = Database["public"]["Tables"]["focus_sessions"]["Row"];
