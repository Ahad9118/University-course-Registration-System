const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DEPT = ['Computer Science', 'Software Engineering', 'Data Science', 'Electrical Engineering', 'Mathematics', 'Business Administration'];
// field: [name, label, type | options[] | 'ref:collection:valueKey:labelKey', autoOnCreate?]
const E = {
  students: { k: 'student_id', f: [['student_id', 'Student ID (STU00001)', 'text'], ['name', 'Name', 'text'], ['email', 'Email', 'email'], ['department', 'Department', DEPT], ['semester', 'Semester', 'number']] },
  instructors: { k: 'instructor_id', f: [['instructor_id', 'Instructor ID (INS00001)', 'text'], ['name', 'Name', 'text'], ['department', 'Department', DEPT], ['email', 'Email', 'email']] },
  courses: { k: 'course_id', f: [['course_id', 'Course ID (CS101)', 'text'], ['course_title', 'Title', 'text'], ['credit_hours', 'Credit Hours', 'number'], ['department', 'Department', DEPT], ['instructor_id', 'Instructor', 'ref:instructors:instructor_id:name']] },
  registrations: { k: 'registration_id', f: [['registration_id', 'Reg ID', 'text', 1], ['student_id', 'Student', 'ref:students:student_id:name'], ['course_id', 'Course', 'ref:courses:course_id:course_title'], ['status', 'Status', ['Active', 'Completed', 'Dropped', 'Pending']]] },
};
function toast(m, err) { const t = $('#toast'); t.textContent = m; t.className = 'show' + (err ? ' err' : ''); setTimeout(() => t.className = '', 3000); }
const table = (cols, rows, act) => `<div class="card"><table><thead><tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}${act ? '<th></th>' : ''}</tr></thead><tbody>${rows.length ? rows.map((r, i) => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}${act ? `<td>${act(i)}</td>` : ''}</tr>`).join('') : `<tr><td class="empty" colspan="9">No records</td></tr>`}</tbody></table></div>`;

const BADGE = { Active: 'ok', Completed: 'info', Dropped: 'bad', Pending: 'warn' };
const FILT = { students: 'department', instructors: 'department', courses: 'department', registrations: 'status' };
const uniq = (l, k) => new Set(l.map(x => x[k])).size, sum = (l, k) => l.reduce((a, x) => a + (+x[k] || 0), 0), cnt = (l, v) => l.filter(x => x.status === v).length;
const avg = (l, k) => (sum(l, k) / (l.length || 1)).toFixed(1);
const SUM = {
  students: l => [[l.length, 'Total students'], [uniq(l, 'department'), 'Departments'], [avg(l, 'semester'), 'Avg semester']],
  instructors: l => [[l.length, 'Total instructors'], [uniq(l, 'department'), 'Departments']],
  courses: l => [[l.length, 'Total courses'], [sum(l, 'credit_hours'), 'Total credit hours'], [avg(l, 'credit_hours'), 'Avg credit hours'], [uniq(l, 'instructor_id'), 'Instructors teaching']],
  registrations: l => [[l.length, 'Total'], [cnt(l, 'Active'), 'Active'], [cnt(l, 'Completed'), 'Completed'], [cnt(l, 'Dropped'), 'Dropped'], [cnt(l, 'Pending'), 'Pending']],
};
const card = (v, l) => `<div class="stat"><b>${esc(v)}</b><span>${esc(l)}</span></div>`;

async function entity(n) {
  const e = E[n], list = (await api.get(n)).data || [], refs = {}, fk = FILT[n];
  await Promise.all(e.f.filter(f => typeof f[2] === 'string' && f[2].startsWith('ref:')).map(async f => {
    const [, c, k, l] = f[2].split(':'); refs[f[0]] = Object.fromEntries((await api.get(c)).data.map(x => [x[k], x[l]]));
  }));
  const fo = fk ? e.f.find(f => f[0] === fk)[2] : [];
  $('#view').innerHTML = `<div class="stats">${SUM[n](list).map(([v, l]) => card(v, l)).join('')}</div>
  <div class="bar"><input id="q" placeholder="Search…">${fk ? `<select id="fl" class="fl"><option value="">All ${fk}s</option>${fo.map(x => `<option>${esc(x)}</option>`).join('')}</select>` : ''}<button id="ex">Export CSV</button><button class="pri" id="add">+ Add New</button></div><div id="tb"></div>`;
  let cur = [], so = { k: null, d: 1 };
  const cell = (f, r) => {
    const v = r[f[0]];
    if (f[0] === 'name') return `<span class="av">${esc(String(v)[0])}</span>${esc(v)}`;
    if (f[0] === 'status') return `<span class="badge ${BADGE[v]}">${esc(v)}</span>`;
    if (f[0] === 'department') return `<span class="badge dept">${esc(v)}</span>`;
    if (refs[f[0]]) return `${esc(v)} · <b>${esc(refs[f[0]][v] || '')}</b>`;
    return esc(v);
  };
  const draw = () => {
    const q = $('#q').value.toLowerCase(), fv = fk ? $('#fl').value : '';
    cur = list.filter(r => (!fv || r[fk] === fv) && JSON.stringify(r).toLowerCase().includes(q));
    if (so.k) cur.sort((a, b) => String(a[so.k]).localeCompare(String(b[so.k]), undefined, { numeric: true }) * so.d);
    $('#tb').innerHTML = `<div class="card"><table><thead><tr>${e.f.map(f => `<th class="srt" data-s="${f[0]}">${esc(f[1].split(' (')[0])}${so.k === f[0] ? (so.d > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('')}<th></th></tr></thead><tbody>${cur.length ? cur.map((r, i) => `<tr>${e.f.map(f => `<td>${cell(f, r)}</td>`).join('')}<td><button data-e="${i}">Edit</button><button class="del" data-d="${i}">Delete</button></td></tr>`).join('') : '<tr><td class="empty" colspan="9">No records found</td></tr>'}</tbody></table></div><p class="cnt">Showing ${cur.length} of ${list.length} records</p>`;
  };
  draw();
  $('#q').oninput = draw;
  if (fk) $('#fl').onchange = draw;
  $('#add').onclick = () => form(n, null);
  $('#ex').onclick = () => {
    const rows = [e.f.map(f => f[0]), ...cur.map(r => e.f.map(f => r[f[0]]))];
    const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = n + '.csv'; a.click();
  };
  $('#tb').onclick = async ev => {
    const b = ev.target;
    if (b.dataset.s) { so = { k: b.dataset.s, d: so.k === b.dataset.s ? -so.d : 1 }; draw(); }
    if (b.dataset.e !== undefined) form(n, cur[b.dataset.e]);
    if (b.dataset.d !== undefined && confirm('Delete this record?')) {
      try { const r = await api.del(`${n}/${cur[b.dataset.d][e.k]}`); toast(r.message || 'Deleted'); route(); } catch (x) { toast(x.message, 1); }
    }
  };
}

async function form(n, rec) {
  const e = E[n], m = $('#m');
  let html = `<h2 style="margin-top:0">${rec ? 'Edit' : 'Add'} record</h2><form id="f">`;
  for (const f of e.f) {
    if (f[3] && !rec) continue;
    let o = f[2];
    if (typeof o === 'string' && o.startsWith('ref:')) { const [, c, k, l] = o.split(':'); o = (await api.get(c)).data.map(x => [x[k], `${x[k]} — ${x[l]}`]); }
    else if (Array.isArray(o)) o = o.map(x => [x, x]);
    const v = rec ? rec[f[0]] : '', dis = rec && f[0] === e.k ? 'disabled' : '';
    html += `<label>${esc(f[1])}</label>` + (Array.isArray(o)
      ? `<select name="${f[0]}" required>${o.map(([a, b]) => `<option value="${esc(a)}" ${a === v ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select>`
      : `<input name="${f[0]}" type="${o}" value="${esc(v)}" ${dis} required>`);
  }
  m.innerHTML = html + `<div class="end"><button type="button" id="x">Cancel</button><button class="pri">Save</button></div></form>`;
  m.showModal();
  $('#x').onclick = () => m.close();
  $('#f').onsubmit = async ev => {
    ev.preventDefault();
    const d = {};
    for (const f of e.f) { const el = ev.target.elements[f[0]]; if (el && !el.disabled) d[f[0]] = f[2] === 'number' ? Number(el.value) : el.value; }
    try {
      const r = rec ? await api.put(`${n}/${rec[e.k]}`, d) : await api.post(n, d);
      m.close(); toast(r.message || 'Saved'); route();
    } catch (x) { toast(x.message, 1); }
  };
}

const prim = o => Object.entries(o).filter(([, v]) => v === null || typeof v !== 'object');
const flat = a => { const c = [...new Set(a.flatMap(o => prim(o).map(x => x[0])))]; return table(c, a.map(o => c.map(k => o[k]))); };
function gen(d) {
  if (!d || (Array.isArray(d) && !d.length)) return '<p class="empty">No data</p>';
  if (Array.isArray(d)) return flat(d);
  return `<div class="card pad">${prim(d).map(([k, v]) => `<div><b>${esc(k)}</b>: ${esc(v)}</div>`).join('')}</div>` + Object.values(d).filter(v => v && typeof v === 'object').map(gen).join('');
}

async function dashboard() {
  const [h, s, d, r] = await Promise.all([api.get('health'), api.get('aggregations/students-per-course'), api.get('aggregations/department-stats'), api.get('registrations')]);
  const c = h.counts || {}, rows = s.data || [], deps = d.data || [], regs = r.data || [];
  const n = x => regs.filter(g => g.status === x).length, top = rows[0], td = deps[0];
  const avg = rows.length ? (rows.reduce((a, x) => a + x.totalStudents, 0) / rows.length).toFixed(1) : 0;
  const rate = regs.length ? Math.round(n('Active') / regs.length * 100) : 0;
  const card = (v, l, x = '', sub = '') => `<div class="stat ${x}"><b>${esc(v)}</b><span>${esc(l)}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</div>`;
  const bars = (a, lab, val) => { const m = Math.max(1, ...a.map(x => x[val])); return a.map(x => `<div class="row"><em>${esc(x[lab])}</em><div style="width:${x[val] / m * 60}%"></div><span>${x[val]}</span></div>`).join('') || '<p class="empty">No data</p>'; };
  $('#view').innerHTML = `<div class="stats">${Object.entries(c).map(([k, v]) => card(v, k)).join('')}</div>
  <div class="stats">${card(top ? top.course_title : '-', 'Most popular course', 'hl', top ? top.totalStudents + ' students' : '')}
  ${card(td ? td.department : '-', 'Top department', 'hl', td ? td.totalEnrollments + ' active enrollments' : '')}
  ${card(avg, 'Avg students per course', 'hl')}${card(rate + '%', 'Active registrations', 'hl', n('Active') + ' of ' + regs.length)}</div>
  <div class="stats">${['Active', 'Completed', 'Dropped', 'Pending'].map(x => card(n(x), x, 'st-' + x)).join('')}</div>
  <div class="two"><div><h2>Students per course</h2><div class="card pad">${bars(rows, 'course_id', 'totalStudents')}</div></div>
  <div><h2>Enrollments by department</h2><div class="card pad">${bars(deps.map(x => ({ ...x, short: x.department.split(' ')[0] })), 'short', 'totalEnrollments')}</div></div></div>
  <h2>Recent registrations</h2>${table(['Reg ID', 'Student', 'Course', 'Status'], regs.slice(0, 5).map(g => [g.registration_id, g.student_id, g.course_id, g.status]))}`;
}

async function reports() {
  const [a, b] = await Promise.all([api.get('aggregations/students-per-course'), api.get('aggregations/department-stats')]);
  $('#view').innerHTML = `<div class="bar"><button class="pri" onclick="window.print()">Print report</button></div><h2 style="margin-top:0">Students per course</h2>${gen(a.data)}<h2>Department stats</h2>${gen(b.data)}
  <h2>Courses of a student</h2><div class="bar"><input id="sid" placeholder="e.g. STU00001"><button class="pri" id="go">Search</button></div><div id="sr"></div>`;
  $('#go').onclick = async () => {
    try { $('#sr').innerHTML = gen((await api.get('aggregations/student-courses/' + encodeURIComponent($('#sid').value.trim()))).data); }
    catch (x) { $('#sr').innerHTML = `<p class="empty err">${esc(x.message)}</p>`; }
  };
}

const pages = { dashboard, reports, ...Object.fromEntries(Object.keys(E).map(n => [n, () => entity(n)])) };
async function route() {
  const p = (location.hash || '#dashboard').slice(1), pg = pages[p] ? p : 'dashboard';
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.dataset.p === pg));
  $('#title').textContent = $('nav a.on').textContent;
  api.get('health').then(() => { $('#dot').className = 'ok'; $('#dbt').textContent = 'MongoDB connected'; }).catch(() => { $('#dot').className = ''; $('#dbt').textContent = 'Backend offline'; });
  try { await pages[pg](); } catch (x) { $('#view').innerHTML = `<p class="empty err">${esc(x.message)}</p>`; }
}
addEventListener('hashchange', route);
route();
