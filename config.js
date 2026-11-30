const SUPABASE_URL = "https://bsoijnklrjqwshpgwtcr.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJzb2lqbmtscmpxd3NocGd3dGNyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwMDQyMTcsImV4cCI6MjExMTU4MDIxN30.Mc6cFcWqFmD38gVcvMKWdeKNHEVdMXKjvzB2nZGYwn8";

// Name of the storage bucket (folder in the cloud) that keeps uploaded photos
const IMAGE_BUCKET = "hostel-images";

// "db" is the object every other file uses to talk to Supabase:
//   db.auth    -> register / login / logout
//   db.from()  -> read and write the tables
//   db.storage -> upload photo files
const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
