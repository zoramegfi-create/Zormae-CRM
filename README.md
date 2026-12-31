# Zorame CRM
1. Supabase project create pannunga. SQL Editor-la supabase/schema.sql run pannunga.
2. Authentication > Users-la staff email/password create pannunga. Password Supabase hash panni save pannum.
3. GitHub repo create panni indha code upload pannunga. .env upload pannadhinga (.gitignore block pannum).
4. Vercel-la GitHub repo import pannunga.
5. Vercel Environment Variables: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY add pannunga.
6. Deploy. Staff Android/iPhone browser-la link open panni own login use pannalam.
Security: Supabase parameterized queries (SQL injection protection), RLS enabled, .env ignored, passwords hashed by Supabase Auth. Service role key frontend-la podadhinga.
