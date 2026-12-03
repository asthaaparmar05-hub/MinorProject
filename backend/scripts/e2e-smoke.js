// End-to-end API test against a running backend.
//   npm run test:e2e                         (API at http://localhost:5000)
//   API_URL=https://your-api.up.railway.app npm run test:e2e
//
// Covers the plan's integration flows (A: new student with resume, B: no resume,
// C: improvement), cross-student isolation, and the edge-case table.
// Creates throwaway accounts and deletes them at the end.
const { makePdf, makeBlankPdf, SAMPLE_RESUMES } = require('./lib/pdf');

const BASE = (process.env.API_URL || 'http://localhost:5000').replace(/\/$/, '');
const RUN = Date.now().toString(36);
const results = [];

class Client {
  constructor(label) {
    this.label = label;
    this.cookie = '';
  }

  async call(method, path, { json, file, fileName = 'resume.pdf', fileType = 'application/pdf' } = {}) {
    const headers = {};
    let body;
    if (this.cookie) headers.Cookie = this.cookie;
    if (json !== undefined) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(json);
    } else if (file) {
      body = new FormData();
      body.append('resume', new Blob([file], { type: fileType }), fileName);
    }
    const res = await fetch(BASE + path, { method, headers, body });
    const setCookie = res.headers.getSetCookie?.() || [];
    for (const c of setCookie) {
      const [pair] = c.split(';');
      if (pair.startsWith('ncs_token=')) this.cookie = pair.endsWith('=') ? '' : pair;
    }
    let data = null;
    try {
      data = await res.json();
    } catch {
      /* non-JSON */
    }
    return { status: res.status, body: data };
  }
}

function check(name, condition, detail = '') {
  results.push({ name, ok: Boolean(condition), detail });
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${name}${!condition && detail ? `  -> ${detail}` : ''}`);
}

const expectStatus = (name, res, status) =>
  check(`${name} (${status})`, res.status === status, `got ${res.status}: ${res.body?.message}`);

async function main() {
  console.log(`E2E against ${BASE}\n`);
  const health = await new Client('anon').call('GET', '/api/health');
  expectStatus('health check', health, 200);
  if (health.status !== 200) return finish();
  check('database encoding is UTF-8 (resumes contain symbols)', health.body?.data?.databaseEncoding === 'UTF8', health.body?.data?.databaseEncoding);

  const roles = (await new Client('anon').call('GET', '/api/roles')).body.data.roles;
  const roleId = (slug) => roles.find((r) => r.slug === slug).id;
  const catalogue = (await new Client('anon').call('GET', '/api/skills/catalogue')).body.data.skills;
  const skillId = (name) => catalogue.find((s) => s.name === name).id;
  check('roles and catalogue are seeded', roles.length >= 10 && catalogue.length >= 90);

  const password = 'Test1234pass';
  const a = new Client('A');
  const b = new Client('B');
  const c = new Client('C');

  // ---------------- Flow A: new student with a resume ----------------
  console.log('\n-- Flow A: new student with resume');
  const regA = await a.call('POST', '/api/auth/register', { json: { name: 'Rahul Test', email: `rahul.${RUN}@example.test`, password } });
  expectStatus('register', regA, 201);
  check('auth cookie is set on register', Boolean(a.cookie));
  expectStatus('GET /auth/me', await a.call('GET', '/api/auth/me'), 200);
  check('password hash is never returned', !JSON.stringify(regA.body).includes('passwordHash'));

  const profile = await a.call('PUT', '/api/profile', {
    json: {
      college: 'Sample Institute of Technology', degree: 'B.Tech', branch: 'CSE (Data Science)', semester: 6,
      interests: ['Data Science'], preferredRoleIds: [roleId('data-scientist')],
      projects: [{ title: 'Sales analysis', description: 'Pandas EDA', techStack: ['Python', 'Pandas'] }],
    },
  });
  expectStatus('create/update profile', profile, 200);
  const unicodeBio = 'Bullets ▪ • arrows → ✓ emoji 🚀 Hindi हिंदी';
  const bio = await a.call('PUT', '/api/profile', { json: { bio: unicodeBio } });
  check('non-Latin text (▪ → ✓ 🚀 हिंदी) is stored and returned intact', bio.status === 200 && bio.body?.data?.profile?.bio === unicodeBio, `${bio.status} ${bio.body?.message}`);
  check('profile completeness is calculated', profile.body?.data?.completeness > 50);

  const upload = await a.call('POST', '/api/resume/upload', { file: await makePdf(SAMPLE_RESUMES['rahul-data-science']) });
  expectStatus('upload text-based PDF resume', upload, 201);
  const detected = upload.body?.data?.resume?.detections?.map((d) => d.skillName) || [];
  check('resume skills detected (Python, SQL, Pandas, NumPy, MySQL)', ['Python', 'SQL', 'Pandas', 'NumPy', 'MySQL'].every((s) => detected.includes(s)), detected.join(', '));
  const resumeIdA = upload.body?.data?.resume?.id;

  const mine = await a.call('GET', '/api/skills');
  check('detections are pending review, not auto-confirmed', mine.body.data.pending.length > 0 && mine.body.data.confirmed.length === 0);

  const confirm = await a.call('PUT', '/api/skills', {
    json: {
      updates: [
        { skillId: skillId('Python'), status: 'CONFIRMED', proficiency: 3 },
        { skillId: skillId('SQL'), status: 'CONFIRMED', proficiency: 3 },
        { skillId: skillId('Pandas'), status: 'CONFIRMED', proficiency: 2 },
        { skillId: skillId('NumPy'), status: 'CONFIRMED', proficiency: 2 },
        { skillId: skillId('Statistics'), status: 'CONFIRMED', proficiency: 2 },
        { skillId: skillId('Machine Learning'), status: 'CONFIRMED', proficiency: 1 },
        { skillId: skillId('HTML'), status: 'REJECTED' },
      ],
    },
  });
  expectStatus('confirm skills and set proficiency', confirm, 200);
  check('confirmed list has 6 skills', confirm.body?.data?.confirmed?.length === 6);

  const analysis1 = await a.call('POST', '/api/analysis', { json: { targetRoleId: roleId('data-scientist') } });
  expectStatus('generate analysis for Data Scientist', analysis1, 201);
  const an1 = analysis1.body?.data?.analysis;
  check('analysis ranks all roles', an1?.matches?.length === roles.length);
  check('target role is Data Scientist', an1?.targetRole?.name === 'Data Scientist');
  const mlGap = an1?.gaps?.find((g) => g.skillName === 'Machine Learning');
  check('Machine Learning shows as a partial gap', mlGap?.status === 'PARTIAL' && mlGap.gap === 1, JSON.stringify(mlGap));
  check('every match has an explanation', an1?.matches?.every((m) => m.explanation.length > 0));
  check('preferred role is flagged', an1?.matches?.find((m) => m.roleName === 'Data Scientist')?.isPreferred === true);

  expectStatus('GET /analysis/:id/gaps', await a.call('GET', `/api/analysis/${an1.id}/gaps`), 200);
  expectStatus('GET /analysis/:id/matches', await a.call('GET', `/api/analysis/${an1.id}/matches`), 200);
  expectStatus('GET /analysis/latest', await a.call('GET', '/api/analysis/latest'), 200);

  const roadmapRes = await a.call('POST', '/api/roadmap/generate', { json: { analysisId: an1.id } });
  expectStatus('generate roadmap', roadmapRes, 201);
  const roadmap = roadmapRes.body?.data?.roadmap;
  check('roadmap has tasks linked to skills', roadmap?.tasks?.length > 0 && roadmap.tasks.every((t) => t.skillId));
  check('roadmap recommends projects', roadmap?.projects?.length > 0);
  check('roadmap resources are curated https links or empty', roadmap.tasks.every((t) => !t.resourceUrl || t.resourceUrl.startsWith('https://')));
  const again = await a.call('POST', '/api/roadmap/generate', { json: { analysisId: an1.id } });
  check('re-generating returns the existing roadmap', again.status === 200 && again.body.data.roadmap.id === roadmap.id);

  const taskId = roadmap.tasks[0].id;
  const upd = await a.call('PATCH', `/api/roadmap/tasks/${taskId}`, { json: { status: 'COMPLETED' } });
  expectStatus('update task status', upd, 200);
  const progress = await a.call('GET', '/api/progress');
  check('progress is calculated from saved tasks', progress.body?.data?.tasks?.completed === 1, JSON.stringify(progress.body?.data?.tasks));
  const projects = await a.call('GET', '/api/projects/recommended');
  check('recommended projects relate to gap skills', projects.body?.data?.projects?.every((p) => p.skills.some((s) => s.isGap)));

  // Session persistence: log out, log back in, status is still saved.
  expectStatus('logout', await a.call('POST', '/api/auth/logout'), 200);
  expectStatus('after logout, /me is rejected', await a.call('GET', '/api/auth/me'), 401);
  expectStatus('login', await a.call('POST', '/api/auth/login', { json: { email: `rahul.${RUN}@example.test`, password } }), 200);
  const rm = await a.call('GET', `/api/roadmap/${roadmap.id}`);
  check('task status persists after logout/login', rm.body?.data?.roadmap?.tasks?.find((t) => t.id === taskId)?.status === 'COMPLETED');

  // ---------------- Flow C: improvement ----------------
  console.log('\n-- Flow C: improvement and history');
  await a.call('PUT', '/api/skills', { json: { updates: [{ skillId: skillId('Machine Learning'), status: 'CONFIRMED', proficiency: 2 }] } });
  const analysis2 = await a.call('POST', '/api/analysis', { json: { targetRoleId: roleId('data-scientist') } });
  expectStatus('new analysis after improving a skill', analysis2, 201);
  const an2 = analysis2.body.data.analysis;
  check('fit improves after a skill improves', an2.targetRole.fitScore > an1.targetRole.fitScore, `${an1.targetRole.fitScore} -> ${an2.targetRole.fitScore}`);
  const old = await a.call('GET', `/api/analysis/${an1.id}`);
  check('old analysis snapshot is unchanged', old.body?.data?.analysis?.targetRole?.fitScore === an1.targetRole.fitScore);
  const history = await a.call('GET', '/api/analysis/history');
  check('history keeps both analyses', history.body?.data?.analyses?.length === 2);

  // ---------------- Flow B: student without a resume ----------------
  console.log('\n-- Flow B: student without resume');
  expectStatus('register second student', await b.call('POST', '/api/auth/register', { json: { name: 'Priya Test', email: `priya.${RUN}@example.test`, password } }), 201);
  expectStatus('analysis with no confirmed skills is refused', await b.call('POST', '/api/analysis', { json: {} }), 422);
  await b.call('PUT', '/api/skills', {
    json: { updates: ['HTML', 'CSS', 'JavaScript', 'React'].map((n) => ({ skillId: skillId(n), status: 'CONFIRMED', proficiency: 2 })) },
  });
  const anB = await b.call('POST', '/api/analysis', { json: {} });
  expectStatus('analysis without choosing a role', anB, 201);
  check('top match becomes the target', anB.body?.data?.analysis?.targetChosen === false && anB.body.data.analysis.targetRole.name === anB.body.data.analysis.matches[0].roleName);
  check('web skills rank a web role first', /Frontend|Full Stack/.test(anB.body?.data?.analysis?.matches?.[0]?.roleName), anB.body?.data?.analysis?.matches?.[0]?.roleName);

  // ---------------- Data isolation ----------------
  console.log('\n-- Cross-student data isolation');
  expectStatus("B cannot read A's analysis", await b.call('GET', `/api/analysis/${an1.id}`), 404);
  expectStatus("B cannot read A's resume", await b.call('GET', `/api/resume/${resumeIdA}`), 404);
  expectStatus("B cannot read A's resume text", await b.call('GET', `/api/resume/${resumeIdA}/text`), 404);
  expectStatus("B cannot read A's roadmap", await b.call('GET', `/api/roadmap/${roadmap.id}`), 404);
  expectStatus("B cannot update A's task", await b.call('PATCH', `/api/roadmap/tasks/${taskId}`, { json: { status: 'NOT_STARTED' } }), 404);
  expectStatus("B cannot build a roadmap from A's analysis", await b.call('POST', '/api/roadmap/generate', { json: { analysisId: an1.id } }), 404);
  check("B's lists do not contain A's data", (await b.call('GET', '/api/resume')).body.data.resumes.length === 0 && (await b.call('GET', '/api/analysis/history')).body.data.analyses.length === 1);

  // ---------------- Edge cases ----------------
  console.log('\n-- Edge cases');
  const anon = new Client('anon');
  expectStatus('unauthenticated request', await anon.call('GET', '/api/skills'), 401);
  expectStatus('duplicate email', await anon.call('POST', '/api/auth/register', { json: { name: 'Dup', email: `rahul.${RUN}@example.test`, password } }), 409);
  expectStatus('wrong password', await anon.call('POST', '/api/auth/login', { json: { email: `rahul.${RUN}@example.test`, password: 'nope12345' } }), 401);
  const bad = await anon.call('POST', '/api/auth/register', { json: { name: 'X', email: 'not-an-email', password: 'short' } });
  expectStatus('invalid registration data', bad, 400);
  check('validation errors name the fields', bad.body?.errors?.some((e) => e.field === 'email') && bad.body.errors.some((e) => e.field === 'password'));
  expectStatus('malformed id', await b.call('GET', '/api/analysis/not-a-uuid'), 400);
  expectStatus('text file renamed to .pdf', await b.call('POST', '/api/resume/upload', { file: Buffer.from('just some text, not a pdf at all') }), 400);
  expectStatus('non-PDF file type', await b.call('POST', '/api/resume/upload', { file: Buffer.from('fake'), fileName: 'photo.png', fileType: 'image/png' }), 400);
  const scanned = await b.call('POST', '/api/resume/upload', { file: await makeBlankPdf() });
  expectStatus('scanned/empty PDF gives a clear error', scanned, 422);
  check('scanned PDF message mentions scanned image', /scanned/i.test(scanned.body?.message));
  expectStatus('oversized PDF', await b.call('POST', '/api/resume/upload', { file: Buffer.concat([Buffer.from('%PDF-1.4\n'), Buffer.alloc(6 * 1024 * 1024)]) }), 413);
  const none = await b.call('POST', '/api/resume/upload', { file: await makePdf(SAMPLE_RESUMES['no-known-skills']) });
  check('resume with no known skills succeeds with an empty result', none.status === 201 && none.body.data.summary.detected === 0, `${none.status} ${none.body?.message}`);
  const failedList = (await b.call('GET', '/api/resume')).body.data.resumes;
  check('failed uploads are recorded with status FAILED', failedList.some((r) => r.status === 'FAILED'));

  expectStatus('register third student', await c.call('POST', '/api/auth/register', { json: { name: 'All Met', email: `allmet.${RUN}@example.test`, password } }), 201);
  const fe = (await c.call('GET', `/api/roles/${roleId('frontend-developer')}`)).body.data.role;
  const allSkills = fe.requirements.map((r) => r.skills[0].id);
  await c.call('PUT', '/api/skills', { json: { updates: allSkills.map((id) => ({ skillId: id, status: 'CONFIRMED', proficiency: 3 })) } });
  const anC = await c.call('POST', '/api/analysis', { json: { targetRoleId: roleId('frontend-developer') } });
  check('all requirements met -> 100% fit and zero gaps', anC.body?.data?.analysis?.targetRole?.fitScore === 100 && anC.body.data.analysis.gaps.every((g) => g.gap === 0));
  expectStatus('roadmap with no gaps is refused with a reason', await c.call('POST', '/api/roadmap/generate', { json: { analysisId: anC.body.data.analysis.id } }), 422);

  // ---------------- Account deletion (also cleans up) ----------------
  console.log('\n-- Account deletion and cleanup');
  expectStatus('delete account needs the right password', await a.call('DELETE', '/api/auth/account', { json: { password: 'wrongpass1' } }), 401);
  for (const [client, email] of [[a, `rahul.${RUN}`], [b, `priya.${RUN}`], [c, `allmet.${RUN}`]]) {
    expectStatus(`delete account ${email}`, await client.call('DELETE', '/api/auth/account', { json: { password } }), 200);
  }
  expectStatus('deleted account cannot log in', await anon.call('POST', '/api/auth/login', { json: { email: `rahul.${RUN}@example.test`, password } }), 401);

  finish();
}

function finish() {
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed.`);
  if (failed.length) {
    console.log('Failed:\n' + failed.map((f) => ` - ${f.name}: ${f.detail}`).join('\n'));
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
