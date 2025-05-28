export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          username: string
          full_name: string | null
          avatar_url: string | null
          team_name: string | null
          total_points: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          username: string
          full_name?: string | null
          avatar_url?: string | null
          team_name?: string | null
          total_points?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          username?: string | null
          full_name?: string | null
          avatar_url?: string | null
          team_name?: string | null
          total_points?: number
          created_at?: string
          updated_at?: string
        }
      }
      clubs: {
        Row: {
          id: number
          name: string
          logo_url: string | null
          founded_year: number | null
          city: string | null
          created_at: string
        }
        Insert: {
          id?: number
          name: string
          logo_url?: string | null
          founded_year?: number | null
          city?: string | null
          created_at?: string
        }
        Update: {
          id?: number
          name?: string
          logo_url?: string | null
          founded_year?: number | null
          city?: string | null
          created_at?: string
        }
      }
      positions: {
        Row: {
          id: number
          name: string
          abbreviation: string | null
          description: string | null
        }
        Insert: {
          id?: number
          name: string
          abbreviation?: string | null
          description?: string | null
        }
        Update: {
          id?: number
          name?: string
          abbreviation?: string | null
          description?: string | null
        }
      }
      players: {
        Row: {
          id: number
          name: string
          position_id: number | null
          club_id: number | null
          jersey_number: number | null
          height: number | null
          weight: number | null
          birth_date: string | null
          nationality: string | null
          image_url: string | null
          fantasy_price: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          name: string
          position_id?: number | null
          club_id?: number | null
          jersey_number?: number | null
          height?: number | null
          weight?: number | null
          birth_date?: string | null
          nationality?: string | null
          image_url?: string | null
          fantasy_price?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          name?: string
          position_id?: number | null
          club_id?: number | null
          jersey_number?: number | null
          height?: number | null
          weight?: number | null
          birth_date?: string | null
          nationality?: string | null
          image_url?: string | null
          fantasy_price?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      player_stats: {
        Row: {
          id: number
          player_id: number
          season: string
          matches_played: number
          points: number
          attacks: number
          attacks_successful: number
          blocks: number
          aces: number
          assists: number
          digs: number
          receptions: number
          errors: number
          fantasy_points: number
          last_updated: string
        }
        Insert: {
          id?: number
          player_id: number
          season: string
          matches_played?: number
          points?: number
          attacks?: number
          attacks_successful?: number
          blocks?: number
          aces?: number
          assists?: number
          digs?: number
          receptions?: number
          errors?: number
          fantasy_points?: number
          last_updated?: string
        }
        Update: {
          id?: number
          player_id?: number
          season?: string
          matches_played?: number
          points?: number
          attacks?: number
          attacks_successful?: number
          blocks?: number
          aces?: number
          assists?: number
          digs?: number
          receptions?: number
          errors?: number
          fantasy_points?: number
          last_updated?: string
        }
      }
      fantasy_teams: {
        Row: {
          id: number
          user_id: string
          team_name: string
          season: string
          total_points: number
          weekly_points: number
          budget_remaining: number
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          user_id: string
          team_name: string
          season: string
          total_points?: number
          weekly_points?: number
          budget_remaining?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          user_id?: string
          team_name?: string
          season?: string
          total_points?: number
          weekly_points?: number
          budget_remaining?: number
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      fantasy_team_players: {
        Row: {
          id: number
          fantasy_team_id: number
          player_id: number
          is_captain: boolean
          is_vice_captain: boolean
          position_in_team: string | null
          added_at: string
        }
        Insert: {
          id?: number
          fantasy_team_id: number
          player_id: number
          is_captain?: boolean
          is_vice_captain?: boolean
          position_in_team?: string | null
          added_at?: string
        }
        Update: {
          id?: number
          fantasy_team_id?: number
          player_id?: number
          is_captain?: boolean
          is_vice_captain?: boolean
          position_in_team?: string | null
          added_at?: string
        }
      }
      matches: {
        Row: {
          id: number
          match_date: string
          home_team_id: number
          away_team_id: number
          home_score: number
          away_score: number
          home_sets: number[] | null
          away_sets: number[] | null
          current_set: number | null
          status: string
          location: string
          season: string
        }
        Insert: {
          id?: number
          match_date: string
          home_team_id: number
          away_team_id: number
          home_score?: number
          away_score?: number
          home_sets?: number[] | null
          away_sets?: number[] | null
          current_set?: number | null
          status: string
          location: string
          season: string
        }
        Update: {
          id?: number
          match_date?: string
          home_team_id?: number
          away_team_id?: number
          home_score?: number
          away_score?: number
          home_sets?: number[] | null
          away_sets?: number[] | null
          current_set?: number | null
          status?: string
          location?: string
          season?: string
        }
      }
      competitions: {
        Row: {
          id: number
          name: string
          description: string | null
          creator_id: string
          invite_code: string
          is_public: boolean
          max_participants: number
          season: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          name: string
          description?: string | null
          creator_id: string
          invite_code?: string
          is_public?: boolean
          max_participants?: number
          season?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          name?: string
          description?: string | null
          creator_id?: string
          invite_code?: string
          is_public?: boolean
          max_participants?: number
          season?: string
          created_at?: string
          updated_at?: string
        }
      }
      competition_participants: {
        Row: {
          id: number
          competition_id: number
          user_id: string
          joined_at: string
          total_points: number
        }
        Insert: {
          id?: number
          competition_id: number
          user_id: string
          joined_at?: string
          total_points?: number
        }
        Update: {
          id?: number
          competition_id?: number
          user_id?: string
          joined_at?: string
          total_points?: number
        }
      }
      match_predictions: {
        Row: {
          id: number
          competition_id: number
          user_id: string
          match_id: number
          predicted_winner_id: number
          predicted_home_sets: number[] | null
          predicted_away_sets: number[] | null
          points_earned: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          competition_id: number
          user_id: string
          match_id: number
          predicted_winner_id: number
          predicted_home_sets?: number[] | null
          predicted_away_sets?: number[] | null
          points_earned?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          competition_id?: number
          user_id?: string
          match_id?: number
          predicted_winner_id?: number
          predicted_home_sets?: number[] | null
          predicted_away_sets?: number[] | null
          points_earned?: number
          created_at?: string
          updated_at?: string
        }
      }
      chat_messages: {
        Row: {
          id: number
          competition_id: number
          user_id: string
          message: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: number
          competition_id: number
          user_id: string
          message: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: number
          competition_id?: number
          user_id?: string
          message?: string
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
