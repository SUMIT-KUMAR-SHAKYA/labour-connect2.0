export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          phone: string | null
          full_name: string | null
          role: 'worker' | 'customer' | 'agent' | null
          avatar_url: string | null
          city: string | null
          created_at: string
        }
        Insert: {
          id: string
          phone?: string | null
          full_name?: string | null
          role?: 'worker' | 'customer' | 'agent' | null
          avatar_url?: string | null
          city?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          phone?: string | null
          full_name?: string | null
          role?: 'worker' | 'customer' | 'agent' | null
          avatar_url?: string | null
          city?: string | null
          created_at?: string
        }
      }
      worker_details: {
        Row: {
          worker_id: string
          trade: string | null
          daily_rate: number | null
          experience_years: string | null
          rating: number | null
          full_address: string | null
          bio: string | null
          is_verified: boolean | null
          is_online: boolean | null
        }
        Insert: {
          worker_id: string
          trade?: string | null
          daily_rate?: number | null
          experience_years?: string | null
          rating?: number | null
          full_address?: string | null
          bio?: string | null
          is_verified?: boolean | null
          is_online?: boolean | null
        }
        Update: {
          worker_id?: string
          trade?: string | null
          daily_rate?: number | null
          experience_years?: string | null
          rating?: number | null
          full_address?: string | null
          bio?: string | null
          is_verified?: boolean | null
          is_online?: boolean | null
        }
      }
      bookings: {
        Row: {
          id: string
          customer_id: string
          worker_id: string
          booking_date: string
          duration: string
          job_description: string | null
          status: 'pending' | 'accepted' | 'completed' | 'cancelled'
          amount: number | null
          created_at: string
        }
        Insert: {
          id?: string
          customer_id: string
          worker_id: string
          booking_date: string
          duration: string
          job_description?: string | null
          status?: 'pending' | 'accepted' | 'completed' | 'cancelled'
          amount?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          customer_id?: string
          worker_id?: string
          booking_date?: string
          duration?: string
          job_description?: string | null
          status?: 'pending' | 'accepted' | 'completed' | 'cancelled'
          amount?: number | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
