// import { useState, useEffect } from 'react';
// import { supabase } from '../../lib/supabase';
// import { Sparkles, Mail, Lock } from 'lucide-react';
// import type { User } from '@supabase/supabase-js';

export function AuthWrapper({ children }: { children: React.ReactNode }) {
  // Login functionality temporarily removed/bypassed
  return <>{children}</>;

  /*
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Auth form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        setAuthError('Check your email for the login link!');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (err: any) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin }
    });
    if (error) setAuthError(error.message);
  }

  if (loading) {
    return <div className="h-screen bg-background flex items-center justify-center text-foreground">Loading Nexus...</div>;
  }

  if (!user) {
    return (
      <div className="h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl p-8">
            <div className="flex flex-col items-center mb-8">
                <div className="w-16 h-16 bg-gradient-to-br from-primary to-purple-500 rounded-2xl flex items-center justify-center shadow-lg mb-4">
                    <Sparkles className="w-8 h-8 text-white" />
                </div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">Nexus</h1>
                <p className="text-foreground/60 text-sm mt-2">The unified multi-LLM workspace.</p>
            </div>

            <button 
                onClick={handleGoogleLogin}
                className="w-full bg-foreground text-background font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2 mb-6 cursor-pointer"
            >
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/><path d="M1 1h22v22H1z" fill="none"/></svg>
                Continue with Google
            </button>

            <div className="relative flex items-center justify-center mb-6">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border"></div></div>
                <span className="relative bg-card px-4 text-xs text-foreground/50 uppercase tracking-widest font-semibold">Or</span>
            </div>

            <form onSubmit={handleAuth} className="space-y-4">
                <div className="space-y-1">
                    <label className="text-sm font-medium text-foreground/80 pl-1">Email</label>
                    <div className="relative">
                        <Mail className="w-5 h-5 absolute left-3 top-2.5 text-foreground/40" />
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full bg-background border border-border rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-foreground" placeholder="you@example.com" />
                    </div>
                </div>
                <div className="space-y-1">
                    <label className="text-sm font-medium text-foreground/80 pl-1">Password</label>
                    <div className="relative">
                        <Lock className="w-5 h-5 absolute left-3 top-2.5 text-foreground/40" />
                        <input type="password" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} className="w-full bg-background border border-border rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-foreground" placeholder="••••••••" />
                    </div>
                </div>

                {authError && <div className="text-red-500 text-sm font-medium bg-red-500/10 p-3 rounded-lg border border-red-500/20">{authError}</div>}

                <button type="submit" disabled={authLoading} className="w-full bg-primary text-primary-foreground font-semibold py-3 rounded-xl hover:bg-primary-hover transition-colors shadow-lg shadow-primary/20 disabled:opacity-50 cursor-pointer">
                    {authLoading ? 'Please wait...' : (isSignUp ? 'Create Account' : 'Sign In')}
                </button>
            </form>

            <div className="mt-6 text-center text-sm text-foreground/60">
                {isSignUp ? "Already have an account?" : "Don't have an account?"}
                <button onClick={() => { setIsSignUp(!isSignUp); setAuthError(''); }} className="ml-2 font-bold text-primary hover:underline cursor-pointer">
                    {isSignUp ? 'Sign In' : 'Sign Up'}
                </button>
            </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
  */
}
