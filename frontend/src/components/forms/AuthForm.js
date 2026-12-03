'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { api, fieldErrors } from '@/lib/api';
import { Alert, Button, Field, inputClass } from '@/components/common/ui';

function safeNext(value) {
  // Only allow internal dashboard paths, never an external redirect.
  return value && value.startsWith('/dashboard') ? value : '/dashboard';
}

export default function AuthForm({ mode }) {
  const router = useRouter();
  const params = useSearchParams();
  const isRegister = mode === 'register';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  function validateLocally() {
    const e = {};
    if (isRegister && form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Enter a valid email address';
    if (isRegister) {
      if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
      else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) e.password = 'Password must contain a letter and a number';
    } else if (!form.password) e.password = 'Password is required';
    return e;
  }

  async function onSubmit(event) {
    event.preventDefault();
    setMessage('');
    const local = validateLocally();
    setErrors(local);
    if (Object.keys(local).length) return;

    setSubmitting(true);
    try {
      const body = isRegister ? form : { email: form.email, password: form.password };
      await api.post(isRegister ? '/auth/register' : '/auth/login', body);
      router.replace(isRegister ? '/dashboard/profile' : safeNext(params.get('next')));
    } catch (err) {
      setErrors(fieldErrors(err));
      setMessage(err.message);
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      {message && <Alert tone="error">{message}</Alert>}
      {isRegister && (
        <Field label="Full name" htmlFor="name" error={errors.name}>
          <input id="name" className={inputClass} value={form.name} onChange={set('name')} autoComplete="name" aria-invalid={Boolean(errors.name)} />
        </Field>
      )}
      <Field label="Email" htmlFor="email" error={errors.email}>
        <input id="email" type="email" className={inputClass} value={form.email} onChange={set('email')} autoComplete="email" aria-invalid={Boolean(errors.email)} />
      </Field>
      <Field
        label="Password"
        htmlFor="password"
        error={errors.password}
        hint={isRegister ? 'At least 8 characters, with a letter and a number.' : undefined}
      >
        <input
          id="password"
          type="password"
          className={inputClass}
          value={form.password}
          onChange={set('password')}
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          aria-invalid={Boolean(errors.password)}
        />
      </Field>
      <Button type="submit" className="w-full" loading={submitting}>
        {isRegister ? 'Create account' : 'Log in'}
      </Button>
      <p className="text-center text-sm text-slate-600">
        {isRegister ? 'Already have an account? ' : 'New to NoCapSkills? '}
        <Link href={isRegister ? '/login' : '/register'} className="font-semibold text-indigo-600 hover:text-indigo-500">
          {isRegister ? 'Log in' : 'Create an account'}
        </Link>
      </p>
    </form>
  );
}
