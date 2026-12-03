'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { api, fieldErrors } from '@/lib/api';
import { useApi } from '@/hooks/useApi';
import { useAuth } from '@/components/layout/AuthContext';
import { Alert, Button, Card, CardBody, CardTitle, ErrorState, Field, LoadingBlock, PageHeader, ProgressBar, inputClass } from '@/components/common/ui';

const splitList = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);

function toForm(user, profile) {
  return {
    name: user.name,
    college: profile?.college || '',
    degree: profile?.degree || '',
    branch: profile?.branch || '',
    semester: profile?.semester ?? '',
    graduationYear: profile?.graduationYear ?? '',
    bio: profile?.bio || '',
    interests: (profile?.interests || []).join(', '),
    preferredRoleIds: (profile?.preferredRoles || []).map((r) => r.id),
    projects: (profile?.projects || []).map((p) => ({ ...p, techStack: (p.techStack || []).join(', '), url: p.url || '' })),
    certifications: (profile?.certifications || []).map((c) => ({ ...c, year: c.year ?? '', url: c.url || '' })),
  };
}

function ProfileForm({ initial, roles, initialCompleteness, onSaved }) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [saving, setSaving] = useState(false);
  const [completeness, setCompleteness] = useState(initialCompleteness);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const setItem = (list, index, key) => (e) =>
    setForm((f) => ({ ...f, [list]: f[list].map((item, i) => (i === index ? { ...item, [key]: e.target.value } : item)) }));
  const addItem = (list, blank) => setForm((f) => ({ ...f, [list]: [...f[list], blank] }));
  const removeItem = (list, index) => setForm((f) => ({ ...f, [list]: f[list].filter((_, i) => i !== index) }));
  const toggleRole = (id) =>
    setForm((f) => ({
      ...f,
      preferredRoleIds: f.preferredRoleIds.includes(id) ? f.preferredRoleIds.filter((r) => r !== id) : [...f.preferredRoleIds, id].slice(0, 5),
    }));

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    setErrors({});
    try {
      const body = {
        ...form,
        interests: splitList(form.interests),
        projects: form.projects.map((p) => ({ ...p, techStack: splitList(p.techStack) })),
      };
      const res = await api.put('/profile', body);
      setCompleteness(res.data.completeness);
      setStatus({ tone: 'success', text: 'Profile saved.' });
      onSaved();
    } catch (err) {
      setErrors(fieldErrors(err));
      setStatus({ tone: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <Card>
        <CardBody>
          <div className="mb-2 flex justify-between text-sm">
            <span className="font-medium text-slate-700">Profile completeness</span>
            <span className="font-semibold text-slate-900">{completeness}%</span>
          </div>
          <ProgressBar value={completeness} tone="indigo" label="Profile completeness" />
        </CardBody>
      </Card>

      <Card>
        <CardTitle description="Information that may not be in your resume.">Academic details</CardTitle>
        <CardBody className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" htmlFor="name" error={errors.name}>
            <input id="name" className={inputClass} value={form.name} onChange={set('name')} />
          </Field>
          <Field label="College / institution" htmlFor="college" error={errors.college}>
            <input id="college" className={inputClass} value={form.college} onChange={set('college')} />
          </Field>
          <Field label="Degree" htmlFor="degree" error={errors.degree}>
            <input id="degree" className={inputClass} placeholder="e.g. B.Tech" value={form.degree} onChange={set('degree')} />
          </Field>
          <Field label="Branch / specialisation" htmlFor="branch" error={errors.branch}>
            <input id="branch" className={inputClass} placeholder="e.g. CSE (Data Science)" value={form.branch} onChange={set('branch')} />
          </Field>
          <Field label="Semester" htmlFor="semester" error={errors.semester}>
            <input id="semester" type="number" min={1} max={12} className={inputClass} value={form.semester} onChange={set('semester')} />
          </Field>
          <Field label="Graduation year" htmlFor="graduationYear" error={errors.graduationYear}>
            <input id="graduationYear" type="number" min={2000} max={2100} className={inputClass} value={form.graduationYear} onChange={set('graduationYear')} />
          </Field>
          <Field label="Short bio" htmlFor="bio" error={errors.bio} className="sm:col-span-2">
            <textarea id="bio" rows={3} className={inputClass} value={form.bio} onChange={set('bio')} />
          </Field>
        </CardBody>
      </Card>

      <Card>
        <CardTitle description="Preferences are shown next to your results. They never change a fit score.">Interests and career preferences</CardTitle>
        <CardBody className="space-y-4">
          <Field label="Interests" htmlFor="interests" hint="Separate with commas, e.g. Data Science, Web Development" error={errors.interests}>
            <input id="interests" className={inputClass} value={form.interests} onChange={set('interests')} />
          </Field>
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-slate-700">Preferred roles (up to 5)</legend>
            <div className="flex flex-wrap gap-2">
              {roles.map((r) => {
                const on = form.preferredRoleIds.includes(r.id);
                return (
                  <button
                    key={r.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleRole(r.id)}
                    className={`rounded-full px-3 py-1.5 text-sm ring-1 ring-inset transition ${on ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-700 ring-slate-300 hover:bg-slate-50'}`}
                  >
                    {r.name}
                  </button>
                );
              })}
            </div>
            {errors.preferredRoleIds && <p className="mt-1 text-xs text-rose-600">{errors.preferredRoleIds}</p>}
          </fieldset>
        </CardBody>
      </Card>

      <Card>
        <CardTitle
          description="Academic or personal projects."
          action={<Button type="button" variant="secondary" size="sm" onClick={() => addItem('projects', { title: '', description: '', techStack: '', url: '' })}><Plus className="size-4" aria-hidden /> Add project</Button>}
        >
          Projects
        </CardTitle>
        <CardBody className="space-y-4">
          {!form.projects.length && <p className="text-sm text-slate-500">No projects added yet.</p>}
          {form.projects.map((p, i) => (
            <div key={i} className="grid gap-3 rounded-lg border border-slate-200 p-4 sm:grid-cols-2">
              <Field label="Title" htmlFor={`p-title-${i}`} error={errors[`projects.${i}.title`]}>
                <input id={`p-title-${i}`} className={inputClass} value={p.title} onChange={setItem('projects', i, 'title')} />
              </Field>
              <Field label="Technologies" htmlFor={`p-tech-${i}`} hint="Comma separated" error={errors[`projects.${i}.techStack`]}>
                <input id={`p-tech-${i}`} className={inputClass} value={p.techStack} onChange={setItem('projects', i, 'techStack')} />
              </Field>
              <Field label="Description" htmlFor={`p-desc-${i}`} className="sm:col-span-2" error={errors[`projects.${i}.description`]}>
                <textarea id={`p-desc-${i}`} rows={2} className={inputClass} value={p.description} onChange={setItem('projects', i, 'description')} />
              </Field>
              <Field label="Link (optional)" htmlFor={`p-url-${i}`} error={errors[`projects.${i}.url`]}>
                <input id={`p-url-${i}`} className={inputClass} placeholder="https://github.com/..." value={p.url} onChange={setItem('projects', i, 'url')} />
              </Field>
              <div className="flex items-end justify-end">
                <Button type="button" variant="ghost" size="sm" onClick={() => removeItem('projects', i)}><Trash2 className="size-4" aria-hidden /> Remove</Button>
              </div>
            </div>
          ))}
        </CardBody>
      </Card>

      <Card>
        <CardTitle action={<Button type="button" variant="secondary" size="sm" onClick={() => addItem('certifications', { name: '', issuer: '', year: '', url: '' })}><Plus className="size-4" aria-hidden /> Add certification</Button>}>
          Certifications
        </CardTitle>
        <CardBody className="space-y-4">
          {!form.certifications.length && <p className="text-sm text-slate-500">No certifications added yet.</p>}
          {form.certifications.map((c, i) => (
            <div key={i} className="grid gap-3 rounded-lg border border-slate-200 p-4 sm:grid-cols-4">
              <Field label="Name" htmlFor={`c-name-${i}`} className="sm:col-span-2" error={errors[`certifications.${i}.name`]}>
                <input id={`c-name-${i}`} className={inputClass} value={c.name} onChange={setItem('certifications', i, 'name')} />
              </Field>
              <Field label="Issuer" htmlFor={`c-issuer-${i}`} error={errors[`certifications.${i}.issuer`]}>
                <input id={`c-issuer-${i}`} className={inputClass} value={c.issuer} onChange={setItem('certifications', i, 'issuer')} />
              </Field>
              <Field label="Year" htmlFor={`c-year-${i}`} error={errors[`certifications.${i}.year`]}>
                <input id={`c-year-${i}`} type="number" className={inputClass} value={c.year} onChange={setItem('certifications', i, 'year')} />
              </Field>
              <Field label="Link (optional)" htmlFor={`c-url-${i}`} className="sm:col-span-3" error={errors[`certifications.${i}.url`]}>
                <input id={`c-url-${i}`} className={inputClass} value={c.url} onChange={setItem('certifications', i, 'url')} />
              </Field>
              <div className="flex items-end justify-end">
                <Button type="button" variant="ghost" size="sm" onClick={() => removeItem('certifications', i)}><Trash2 className="size-4" aria-hidden /> Remove</Button>
              </div>
            </div>
          ))}
        </CardBody>
      </Card>

      <div className="sticky bottom-4 flex flex-wrap items-center justify-end gap-3 rounded-xl border border-slate-200 bg-white/95 p-3 shadow-sm backdrop-blur">
        {status && <Alert tone={status.tone} className="flex-1">{status.text}</Alert>}
        <Button type="submit" loading={saving}>Save profile</Button>
      </div>
    </form>
  );
}

export default function ProfilePage() {
  const { user, reloadUser } = useAuth();
  const profile = useApi('/profile');
  const roles = useApi('/roles');

  const error = profile.error || roles.error;
  return (
    <>
      <PageHeader title="My Profile" description="Your academic details, interests, projects and career preferences." />
      {error ? (
        <ErrorState error={error} onRetry={() => { profile.reload(); roles.reload(); }} />
      ) : !profile.data || !roles.data || !user ? (
        <LoadingBlock label="Loading profile..." />
      ) : (
        <ProfileForm
          initial={toForm(user, profile.data.profile)}
          roles={roles.data.roles}
          initialCompleteness={profile.data.completeness}
          onSaved={reloadUser}
        />
      )}
    </>
  );
}
