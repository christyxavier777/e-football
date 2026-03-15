import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://errripzqfryhlzywjkgc.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVycnJpcHpxZnJ5aGx6eXdqa2djIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMwNjI5NjEsImV4cCI6MjA4ODYzODk2MX0.CUGj-qmzUg6kKF-1e6glsQz3FiFJh_U-EGCQw-vf958';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function test() {
  const { data, error } = await supabase.from('teams').select('*');
  console.log('Select Data:', data);
  console.log('Select Error:', error);

  if (!data || data.length === 0) {
    console.log('Seeding table...');
    const initialTeams = [
      { id: 1, name: 'Arsenal', played: 0, wins: 0, draws: 0, losses: 0, gd: 0, points: 0 },
      { id: 2, name: 'Real Madrid', played: 0, wins: 0, draws: 0, losses: 0, gd: 0, points: 0 },
      { id: 3, name: 'Barcelona', played: 0, wins: 0, draws: 0, losses: 0, gd: 0, points: 0 },
      { id: 4, name: 'Dortmund', played: 0, wins: 0, draws: 0, losses: 0, gd: 0, points: 0 },
      { id: 5, name: 'AC Milan', played: 0, wins: 0, draws: 0, losses: 0, gd: 0, points: 0 },
      { id: 6, name: 'Bayern Munich', played: 0, wins: 0, draws: 0, losses: 0, gd: 0, points: 0 }
    ];
    const { data: insertData, error: insertError } = await supabase.from('teams').insert(initialTeams).select();
    console.log('Insert Data:', insertData);
    console.log('Insert Error:', insertError);
  }
}

test();
