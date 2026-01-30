export type Period = {
  id: string
  user_id: string
  name: string
  created_at: string
}

export type Student = {
  id: string
  period_id: string
  first_name: string
  last_name: string
  participation_points: number
  created_at: string
}
