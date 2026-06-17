export interface Pet {
  id: string;
  user_id: string;
  name: string;
  breed?: string;
  birthdate?: string;
  photo_url?: string;
  created_at: string;
}

export interface Medication {
  id: string;
  pet_id: string;
  name: string;
  frequency_days: number;
  last_given_date?: string;
  next_due_date?: string;
  notes?: string;
  created_at: string;
}

export interface VetVisit {
  id: string;
  pet_id: string;
  visit_date: string;
  reason?: string;
  notes?: string;
  created_at: string;
}
