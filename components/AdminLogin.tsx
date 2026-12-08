'use client';

import { Lock } from 'lucide-react';
import { useState } from 'react';

export function AdminLogin() {
  const [password, setPassword] = useState('');
  const [state, setState] = useState<'idle' | 'working' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState('working');
    setMessage('');
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(payload.error ?? 'Sign-in failed.');
      }
      window.location.href = '/';
    } catch (error) {
      setState('error');
      setMessage(error instanceof Error ? error.message : 'Sign-in failed.');
    }
  }

  return (
    <main className="admin-login">
      <form onSubmit={submit} className="admin-card">
        <span className="admin-icon"><Lock size={20} /></span>
        <h1>Owner sign-in</h1>
        <p>Sign in to edit your portfolio. Visitors never see this page or the edit tools.</p>
        <label className="editor-field">
          <span>Password</span>
          <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus required />
        </label>
        <button className="primary-button" type="submit" disabled={state === 'working'}>
          {state === 'working' ? 'Signing in…' : 'Sign in'}
        </button>
        {message && <p className="admin-error" role="alert">{message}</p>}
      </form>
    </main>
  );
}
