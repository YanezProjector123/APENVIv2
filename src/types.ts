export interface Period {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
}

export interface Student {
  id: string;
  period_id: string;
  first_name: string;
  last_name: string;
  created_at: string;
  points: number;
}
