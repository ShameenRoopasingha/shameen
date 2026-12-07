export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.1";
  };
  public: {
    Tables: {
      cms_admins: {
        Row: {
          created_at: string;
          email: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          email: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          email?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      portfolio_capabilities: {
        Row: {
          code: string;
          focus: string;
          id: string;
          items: NonNullable<Json>;
          published: boolean;
          sort_order: number;
          title: string;
          updated_at: string;
        };
        Insert: {
          code: string;
          focus: string;
          id?: string;
          items?: NonNullable<Json>;
          published?: boolean;
          sort_order?: number;
          title: string;
          updated_at?: string;
        };
        Update: {
          code?: string;
          focus?: string;
          id?: string;
          items?: NonNullable<Json>;
          published?: boolean;
          sort_order?: number;
          title?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      portfolio_logs: {
        Row: {
          id: string;
          location: string;
          organization: string;
          outcomes: NonNullable<Json>;
          period: string;
          published: boolean;
          role: string;
          sort_order: number;
          tags: NonNullable<Json>;
          updated_at: string;
        };
        Insert: {
          id?: string;
          location: string;
          organization: string;
          outcomes?: NonNullable<Json>;
          period: string;
          published?: boolean;
          role: string;
          sort_order?: number;
          tags?: NonNullable<Json>;
          updated_at?: string;
        };
        Update: {
          id?: string;
          location?: string;
          organization?: string;
          outcomes?: NonNullable<Json>;
          period?: string;
          published?: boolean;
          role?: string;
          sort_order?: number;
          tags?: NonNullable<Json>;
          updated_at?: string;
        };
        Relationships: [];
      };
      portfolio_profile: {
        Row: {
          availability: string;
          bio: string;
          email: string;
          eyebrow: string;
          github_handle: string;
          github_label: string;
          github_url: string;
          headline_accent: string;
          headline_prefix: string;
          headline_suffix: string;
          hero_highlights: NonNullable<Json>;
          hero_telemetry_tabs: NonNullable<Json>;
          hero_url: string;
          id: string;
          linkedin_handle: string;
          linkedin_label: string;
          linkedin_url: string;
          live_flagship_url: string;
          location: string;
          monogram: string;
          name: string;
          phone: string;
          resume_url: string;
          role: string;
          timezone: string;
          updated_at: string;
        };
        Insert: {
          availability: string;
          bio: string;
          email: string;
          eyebrow: string;
          github_handle: string;
          github_label: string;
          github_url: string;
          headline_accent: string;
          headline_prefix: string;
          headline_suffix: string;
          hero_highlights?: NonNullable<Json>;
          hero_telemetry_tabs?: NonNullable<Json>;
          hero_url: string;
          id?: string;
          linkedin_handle: string;
          linkedin_label: string;
          linkedin_url: string;
          live_flagship_url: string;
          location: string;
          monogram: string;
          name: string;
          phone: string;
          resume_url?: string;
          role: string;
          timezone: string;
          updated_at?: string;
        };
        Update: {
          availability?: string;
          bio?: string;
          email?: string;
          eyebrow?: string;
          github_handle?: string;
          github_label?: string;
          github_url?: string;
          headline_accent?: string;
          headline_prefix?: string;
          headline_suffix?: string;
          hero_highlights?: NonNullable<Json>;
          hero_telemetry_tabs?: NonNullable<Json>;
          hero_url?: string;
          id?: string;
          linkedin_handle?: string;
          linkedin_label?: string;
          linkedin_url?: string;
          live_flagship_url?: string;
          location?: string;
          monogram?: string;
          name?: string;
          phone?: string;
          resume_url?: string;
          role?: string;
          timezone?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      portfolio_projects: {
        Row: {
          architecture: string;
          code: string;
          created_at: string;
          decisions: NonNullable<Json>;
          featured: boolean;
          full_tech_stack: NonNullable<Json>;
          id: string;
          impact_metric: string;
          live_url: string | null;
          nodes: NonNullable<Json>;
          problem: string;
          published: boolean;
          repo_url: string | null;
          sort_order: number;
          status: string;
          summary: string;
          tagline: string;
          tech_stack: NonNullable<Json>;
          title: string;
          updated_at: string;
        };
        Insert: {
          architecture: string;
          code: string;
          created_at?: string;
          decisions?: NonNullable<Json>;
          featured?: boolean;
          full_tech_stack?: NonNullable<Json>;
          id: string;
          impact_metric: string;
          live_url?: string | null;
          nodes?: NonNullable<Json>;
          problem: string;
          published?: boolean;
          repo_url?: string | null;
          sort_order?: number;
          status: string;
          summary: string;
          tagline: string;
          tech_stack?: NonNullable<Json>;
          title: string;
          updated_at?: string;
        };
        Update: {
          architecture?: string;
          code?: string;
          created_at?: string;
          decisions?: NonNullable<Json>;
          featured?: boolean;
          full_tech_stack?: NonNullable<Json>;
          id?: string;
          impact_metric?: string;
          live_url?: string | null;
          nodes?: NonNullable<Json>;
          problem?: string;
          published?: boolean;
          repo_url?: string | null;
          sort_order?: number;
          status?: string;
          summary?: string;
          tagline?: string;
          tech_stack?: NonNullable<Json>;
          title?: string;
          updated_at?: string;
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
