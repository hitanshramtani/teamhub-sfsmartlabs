// ─── TeamHub Configuration ────────────────────────────────────
// Edit this file with your actual credentials.
// This file is loaded before index.html scripts.

window.TEAMHUB_CONFIG = {
  // ── Access code (shared password for the whole team) ──────────
  // Anyone who opens the link needs this code to get in.
  // Change this to anything you want — share it with your team.
  ACCESS_CODE: '',
  
  // Supabase
  SUPABASE_URL: '',
  SUPABASE_KEY: '',
  // Cloudflare Worker (WhatsApp)
  NOTIFY_WEBHOOK: '',

  // Cloudinary (for image uploads in meeting notes)
  CLOUDINARY_CLOUD_NAME: '',   // e.g. 'dxyz123abc'
  CLOUDINARY_UPLOAD_PRESET: '', // create unsigned preset in Cloudinary
    
  // Team members — edit names and phone numbers
  TEAM: [
    { id: 'A', name: '',  phone: '', color: '#7fff6e', bg: '#1a2e1a' },
  ]
};