import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Cria um cliente Supabase apenas se as variáveis estiverem configuradas
// Isso permite que o build funcione mesmo sem as variáveis de ambiente
let supabase: SupabaseClient;

if (supabaseUrl && supabaseAnonKey) {
    supabase = createClient(supabaseUrl, supabaseAnonKey);
} else {
    // Cliente mock para build estático
    supabase = {
        auth: {
            getSession: async () => ({ data: { session: null } }),
            getUser: async () => ({ data: { user: null } }),
            onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => { } } } }),
            signInWithPassword: async () => ({ error: new Error('Supabase not configured') }),
            signUp: async () => ({ error: new Error('Supabase not configured') }),
            signOut: async () => ({}),
            resetPasswordForEmail: async () => ({ error: new Error('Supabase not configured') }),
        },
        from: () => ({
            select: () => ({
                order: () => ({
                    eq: async () => ({ data: [], error: null }),
                }),
                eq: () => ({
                    select: () => ({
                        single: async () => ({ data: null, error: null }),
                    }),
                }),
            }),
            insert: () => ({
                select: () => ({
                    single: async () => ({ data: null, error: null }),
                }),
            }),
            update: () => ({
                eq: () => ({
                    select: () => ({
                        single: async () => ({ data: null, error: null }),
                    }),
                }),
            }),
            delete: () => ({
                eq: async () => ({ error: null }),
            }),
        }),
    } as unknown as SupabaseClient;
}

export { supabase };
