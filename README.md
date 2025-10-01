# Discord Dashboard

A Discord dashboard built with Next.js, Supabase, Tailwind CSS, and shadcn/ui with a Discord-style dark theme.

## Features

- 🔐 Discord OAuth authentication via Supabase
- 🎨 Discord-style dark theme
- 📱 Responsive design
- 🛡️ Protected routes with middleware
- 👤 User profile display

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up Supabase:**
   - Create a new project at [supabase.com](https://supabase.com)
   - Go to Authentication > Providers
   - Enable Discord provider
   - Add your Discord application credentials
   - Copy your project URL and anon key

3. **Configure environment variables:**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here
   ```

4. **Set up Discord OAuth:**
   - Go to [Discord Developer Portal](https://discord.com/developers/applications)
   - Create a new application
   - Go to OAuth2 > General
   - Add redirect URI: `http://localhost:3000/auth/callback` (for development)
   - Copy Client ID and Client Secret to Supabase

5. **Run the development server:**
   ```bash
   npm run dev
   ```

6. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── app/
│   ├── dashboard/          # Protected dashboard page
│   ├── login/              # Login page with Discord OAuth
│   ├── globals.css         # Global styles with Discord theme
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Home page (redirects to dashboard)
├── components/
│   └── ui/                 # shadcn/ui components
├── lib/
│   ├── supabase.ts         # Supabase client
│   ├── supabase-client.ts  # Browser client
│   └── supabase-server.ts  # Server client
└── middleware.ts           # Route protection middleware
```

## Tech Stack

- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **Supabase** - Backend and authentication
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **Discord OAuth** - Authentication provider

## Next Steps

This is a basic setup showing Discord authentication and user data display. You can extend it by adding:

- Server management features
- User roles and permissions
- Real-time updates
- Additional Discord API integrations
- Custom dashboard widgets