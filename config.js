
const SUPABASE_URL = "https://bsoijnklrjqwshpgwtcr.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJzb2lqbmtscmpxd3NocGd3dGNyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwMDQyMTcsImV4cCI6MjExMTU4MDIxN30.Mc6cFcWqFmD38gVcvMKWdeKNHEVdMXKjvzB2nZGYwn8";


const IMAGE_BUCKET = "hostel-images";

const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
