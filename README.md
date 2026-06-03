# Immersive 3D Portfolio & Admin Console

An interactive, responsive 3D developer portfolio built with React 19, Tailwind CSS v4, React Three Fiber, and Supabase.

## Supabase Storage Configuration

To enable image and PDF uploads in the Admin Panel, you must manually create the following storage buckets in your Supabase dashboard:

| Bucket Name | Access Setting | Purpose |
|-------------|----------------|---------|
| `profile-photos` | **Public** | Administrator profile avatar pictures |
| `project-thumbnails` | **Public** | Image thumbnails for portfolio projects |
| `testimonial-avatars` | **Public** | Avatars for recommender testimonials |
| `moments` | **Public** | High-resolution campus and life gallery pictures |
| `resume` | **Public** | Curricula Vitae (CV) PDF documents |

### How to Create Buckets in Supabase:
1. Navigate to the **Storage** section in the left sidebar of your Supabase dashboard.
2. Click **New Bucket**.
3. Enter the exact name listed above.
4. Toggle the **Public bucket** switch to **ON** (so images/documents can be displayed on the portfolio).
5. Click **Create bucket**.

### Storage Row-Level Security (RLS) Policies:
By default, Supabase Storage buckets enable Row-Level Security (RLS), which blocks write operations (like file uploads) until access policies are created. To authorize uploads from the Admin Panel, navigate to **Storage** -> **Policies** in your Supabase dashboard and add the following policies for each bucket:

1. **Option A: Allow Authenticated Users (Recommended for secure production)**
   Create a policy allowing all operations for authenticated users (since the admin logs in via credentials):
   - **Allowed operations**: `SELECT`, `INSERT`, `UPDATE`, `DELETE`
   - **Target roles**: `authenticated`
   - **Policy definition**: `true` (always allow for authenticated users)

2. **Option B: SQL Editor Script (Easiest way to configure all at once)**
   Go to the **SQL Editor** tab in your Supabase dashboard and run this command:
   ```sql
   -- Allow authenticated users full access to storage objects in all buckets
   CREATE POLICY "Allow authenticated users full access" ON storage.objects
     FOR ALL TO authenticated USING (true) WITH CHECK (true);
   ```
   *(If you are testing locally in dev without Supabase Auth, you can change `authenticated` to `public` to allow everyone to upload, but be sure to restrict it before deploying to production.)*

