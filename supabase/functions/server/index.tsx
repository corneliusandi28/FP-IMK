import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use('*', cors());

// Health check endpoint
app.get("/make-server-3b5d2bd3/health", (c) => {
  return c.json({ status: "ok" });
});

// Create Supabase client
const getSupabase = () => {
  return createClient(
    Deno.env.get('SUPABASE_URL') || '',
    Deno.env.get('SUPABASE_ANON_KEY') || ''
  );
};

// Signup route
app.post("/make-server-3b5d2bd3/signup", async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, name } = body;
    
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') || '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || ''
    );
    
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      email_confirm: true
    });
    
    if (error) throw error;
    
    return c.json({ user: data.user });
  } catch (error: any) {
    console.error("Signup error:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Middleware to check auth
const authMiddleware = async (c: any, next: any) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader) {
    return c.json({ error: "Missing Authorization header" }, 401);
  }
  
  const token = authHeader.split(' ')[1];
  const supabase = getSupabase();
  const { data: { user }, error } = await supabase.auth.getUser(token);
  
  if (error || !user) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  
  c.set('user', user);
  await next();
};

// Get User Data
app.get("/make-server-3b5d2bd3/user/data", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const key = `brainspark_data_${user.id}`;
    const data = await kv.get(key);
    return c.json({ data: data || { history: [], settings: { scaleMultiplier: 1 } } });
  } catch (error: any) {
    console.error("Get data error:", error);
    return c.json({ error: error.message }, 500);
  }
});

// Update User Data
app.post("/make-server-3b5d2bd3/user/data", authMiddleware, async (c) => {
  try {
    const user = c.get('user');
    const body = await c.req.json();
    const key = `brainspark_data_${user.id}`;
    await kv.set(key, body);
    return c.json({ success: true });
  } catch (error: any) {
    console.error("Set data error:", error);
    return c.json({ error: error.message }, 500);
  }
});

Deno.serve(app.fetch);