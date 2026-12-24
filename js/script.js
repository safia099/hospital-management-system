// SE282 • Frontend prototype. Role selection simulates a user session.
const pop = document.querySelector('dialog');
const art = `<svg viewBox="0 0 420 260" aria-hidden="true"><circle fill="#84deca" cx="226" cy="156" r="147"/><circle fill="#ffdc96" cx="331" cy="55" r="28"/><path d="M0 210Q80 120 174 197T420 156V260H0" fill="#46b4a4"/><path fill="#9cd9d8" d="M45 254V124H360V254"/><path fill="#f7fffd" d="M105 254V58L222 30V254"/><path fill="#c3eae6" d="M222 30L295 61V254H222"/><path stroke="#07877d" stroke-width="11" d="M165 64V101M146 82H184"/>${Array.from({
  length: 3
}, (_, i) => [64, 124, 153, 182, 239, 262, 310, 335].map(x => '<rect x="' + x + '" y="' + (137 + i * 31) + '" width="14" height="18" rx="2" fill="#377587"/>').join('')).join('')}<path fill="#12445a" d="M126 260V217H208V260"/><path stroke="#74cfc2" stroke-width="4" d="M167 218V260"/><path stroke="#129387" stroke-width="10" d="M112 216H222"/><g fill="#137569"><ellipse cx="42" cy="198" rx="24" ry="49"/><ellipse cx="369" cy="190" rx="26" ry="59"/></g><path stroke="#103e50" stroke-width="5" d="M42 260V195M369 260V172"/><path stroke="#68d1ba" stroke-width="14" d="M0 257H420"/></svg>`;
const paths = ['M12 3L4 6v6q0 6 8 10 8-4 8-10V6z M9 12l2 2 4-5', 'M5 3H3v6a5 5 0 0 0 10 0V3h-2 M8 14v2a5 5 0 0 0 10 0v-3 M18 13a3 3 0 1 1 .01 0', 'M12 12a4 4 0 1 0-.01 0 M4 21a8 7 0 0 1 16 0', 'M3 5h18v16H3z M3 10h18 M8 3v4 M16 3v4 M8 15h3', 'M2 12h5l3-8 4 16 3-8h5', 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'];
const icon = i => `<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[i]}"/></svg>`;
const roles = ['Administrator', 'Doctor', 'Patient', 'Receptionist', 'Nurse'],
  names = ['Sana Mir', 'Dr. Ahmed Khan', 'Hira Ali', 'Amna Shah', 'Noor Malik'];
const help = ['Manage doctors, nurses and clinic bookings', 'Review your visits and set your availability', 'Find a doctor and manage your appointments', 'Register patients, schedule visits and check in arrivals', 'Prepare assigned patients for their visits'];
const menus = [['Staff', 'Appointments'], ['My schedule', 'Availability'], ['Find a doctor', 'My visits'], ['Patients', 'Appointments'], ['Assigned patients']];
// Role indexes: 0 administrator, 1 doctor, 2 patient, 3 receptionist, 4 nurse.
// Staff entries: name, department, optional nurse flag.
let r,
  page,
  notice = '',
  staff = [['Dr. Ahmed Khan', 'Cardiology'], ['Dr. Ayesha Malik', 'Dermatology'], ['Dr. Ali Hassan', 'Neurology'], ['Dr. Sara Ahmed', 'General Medicine'], ['Noor Malik', 'Cardiology', true], ['Hana Asif', 'Neurology', true]];
let people = ['Hira Ali', 'Zoya Malik', 'Bilal Shah', 'Asad Ali'],
  times = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30'],
  days = ['Mon, 4 Jan', 'Tue, 5 Jan', 'Wed, 6 Jan'];
// Visit fields: patient index, doctor index, day, time, status.
let visits = [[0, 0, 0, 0, 0], [1, 0, 0, 1, 1], [2, 2, 0, 2, 0], [3, 0, 1, 3, 0]],
  blocked = new Set();
const status = ['Confirmed', 'Checked in', 'Ready', 'Completed', 'Cancelled'];
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const btn = (s, f, c = '') => `<button class="${c}" onclick="${f}">${s}</button>`;

// Each role has its own ordered set of pages, matching its sidebar.
const routes = [['dashboard', 'doctors', 'appointments'], ['dashboard', 'appointments', 'doctors'], ['dashboard', 'doctors', 'appointments'], ['dashboard', 'patients', 'appointments'], ['dashboard', 'patients']];
const key = 'medicare.se282.demo.v1';
function saveDemo() {
  sessionStorage.setItem(key, JSON.stringify({
    staff,
    people,
    visits,
    blocked: [...blocked],
    r,
    notice
  }));
}
function switchRole() {
  r = null;
  notice = '';
  saveDemo();
  location.assign('index.html');
}
function resetDemo() {
  if (confirm('Reset all fictional records in this tab?')) {
    sessionStorage.removeItem(key);
    location.reload();
  }
}
function enter(i) {
  r = i;
  go(0);
}
function go(i) {
  notice = '';
  saveDemo();
  location.assign(routes[r][i] + '.html');
}
function finish(s) {
  pop.close();
  notice = s;
  const next = routes[r][page];
  if (next !== document.body.dataset.page) {
    saveDemo();
    location.assign(next + '.html');
    return;
  }
  render();
}
function start() {
  const current = document.body.dataset.page;
  const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
  if (saved) {
    ({
      staff,
      people,
      visits,
      r,
      notice
    } = saved);
    blocked = new Set(saved.blocked);
  }
  if (current === 'index') {
    document.querySelector('#illustration').innerHTML = art;
    document.querySelector('#roles').innerHTML = roles.map((role, i) => btn(`<span class="icon">${icon(i)}</span>
 <span><strong>${role}</strong><small>${help[i]}</small></span>
 <span aria-hidden="true">›</span>`, 'enter(' + i + ')', 'choice')).join('');
    return;
  }
  if (!Number.isInteger(r) || !routes[r]) {
    location.replace('index.html');
    return;
  }
  page = routes[r].indexOf(current);
  if (page < 0) {
    location.replace('dashboard.html');
    return;
  }
  render();
}
// Only display records belonging to the selected demo role.
function mine(v) {
  return r === 0 || r === 3 || r === 1 && v[1] === 0 || r === 2 && v[0] === 0 || r === 4 && v[1] === 0 && v[2] === 0 && v[4] < 3;
}
function render() {
  const tabs = ['Overview', ...menus[r]],
    title = ['Clinic overview', 'My consultations', 'My appointments', 'Front desk', 'My care queue'][r];
  let actions = [btn('+ Add doctor', 'add(0)', 'primary') + btn('+ Add nurse', 'add(1)'), btn('Set availability', 'go(2)', 'primary'), btn('Find a doctor', 'go(1)', 'primary'), btn('+ Register patient', 'add(2)', 'primary') + btn('Book visit', 'book()'), btn('View assigned patients', 'go(1)', 'primary')][r];
  let body = page === 0 ? `<div class="banner"><div><div class="label">${roles[r]} workspace</div><h1>${title}</h1><p>${help[r]}.</p><div class="actions">${actions}</div></div>${art}</div>` : '';
  if (r === 0 && page === 1 || r === 2 && page === 1 || r === 3 && page === 1) {
    body += '<div class="line"><h1>' + tabs[page] + '</h1><div class="actions">' + (r === 2 ? '' : actions) + '</div></div><input type=search aria-label="Search directory" placeholder="Search by name or department" oninput="filterCards(this.value)" style="margin-top:22px"><div class="cards">';
    (r === 3 ? people.map(p => [p, 'Registered patient']) : staff).forEach(([name, dep, nurse], i) => {
      if (r === 2 && nurse) return;
      body += `<div class="card"><div class="line"><span class="icon">${icon(r === 3 ? 2 : nurse ? 4 : 1)}</span><span class="pill">${r === 3 ? 'P-10' + i : nurse ? 'Nurse' : 'Doctor'}</span></div><h2 style="margin-top:18px">${esc(name)}</h2><p>${esc(dep)}</p>${r === 0 ? btn('Edit profile', 'add(' + (nurse ? 1 : 0) + ',' + i + ')') : btn('Book appointment', r === 2 ? 'book(-1,' + i + ')' : 'book(-1,0,' + i + ')', 'primary')}</div>`;
    });
    body += '</div><p id="none" hidden>No matches found.</p>';
  } else if (r === 1 && page === 2) {
    body += '<h1>My availability</h1><p>Select an open time to block it. Booked visits stay reserved.</p>' + days.map((d, j) => '<div class="panel"><h2>' + d + '</h2><br><div class="actions">' + times.map((t, k) => busy(0, j, k) ? '<span class="pill muted">' + t + ' · Booked</span>' : btn(t + (blocked.has(j * 10 + k) ? ' · Blocked' : ' · Open'), 'toggleSlot(' + j + ',' + k + ')', blocked.has(j * 10 + k) ? '' : 'primary')).join('') + '</div></div>').join('');
  } else {
    let list = visits.map((v, i) => ({
      v,
      i
    })).filter(o => mine(o.v)).sort((a, b) => a.v[2] - b.v[2] || a.v[3] - b.v[3]);
    body += `<section class="panel"><div class="line"><h2>${page ? tabs[page] : ['Clinic appointments', 'My schedule', 'Visit details', 'Visit queue', 'Assigned patients'][r]} · ${list.length}</h2>${[0, 3, 2].includes(r) ? btn('+ Book visit', 'book()') : ''}</div>`;
    for (let {
      v: [p, d, j, k, s],
      i
    } of list) {
      let a = '';
      if ([0, 2, 3].includes(r) && s === 0) a = btn('Reschedule', 'book(' + i + ')') + btn('Cancel visit', 'change(' + i + ',4)', 'danger');
      if (r === 3 && s === 0) a = btn('Check in', 'change(' + i + ',1)', 'primary') + a;
      if (r === 4 && s === 1) a = btn('Mark ready', 'change(' + i + ',2)', 'primary');
      if (r === 1 && [1, 2].includes(s)) a = btn('Complete visit', 'change(' + i + ',3)', 'primary');
      body += `<div class="row line"><div class="person"><span class="icon">${icon(3)}</span><div><strong>${esc(r === 2 ? staff[d][0] : people[p])}</strong><small>${days[j]} · ${times[k]} · ${esc(r === 2 || r === 1 ? staff[d][1] : staff[d][0])} · APT-${101 + i}</small></div></div><div class="actions"><span class="pill ${s >= 3 ? 'muted' : ''}">${status[s]}</span>${a}</div></div>`;
    }
    body += (list.length ? '' : '<p>No visits in this view.</p>') + '</section>';
  }
  document.querySelector('nav').innerHTML = tabs.map((label, i) => {
    const symbol = i === 0 ? 5 : label === 'Staff' || label === 'Patients' || r === 4 ? 2 : label === 'Find a doctor' ? 1 : 3;
    return btn(icon(symbol) + label, 'go(' + i + ')', i === page ? 'active' : '');
  }).join('');
  document.title = 'MediCare | ' + roles[r] + ' | ' + tabs[page];
  const name = r === 1 ? staff[0][0] : r === 4 ? staff[4][0] : names[r];
  document.querySelector('header').innerHTML = `
 <div class="person">
   <span class="icon">${icon(r)}</span>
   <div><strong>${esc(name)}</strong><small>${roles[r]}</small></div>
 </div>
 <small>Demo week &nbsp; 4–6 Jan 2027</small>`;
  document.querySelector('#content').innerHTML = body;
  const message = document.querySelector('#msg');
  message.hidden = !notice;
  message.textContent = notice;
  notice = '';
  saveDemo();
}
function filterCards(q) {
  let n = 0;
  document.querySelectorAll('.card').forEach(c => {
    c.hidden = !c.textContent.toLowerCase().includes(q.trim().toLowerCase());
    if (!c.hidden) n++;
  });
  document.querySelector('#none').hidden = !!n;
}
function modal(title, fields, submit, save) {
  pop.innerHTML = '<form><h2 id=dialogTitle>' + title + '</h2><small>Demo only · Use fictional information</small>' + fields + '<p role=alert></p><div class="actions"><button class="primary">' + submit + '</button><button type=button onclick="pop.close()">Go back</button></div></form>';
  pop.querySelector('form').onsubmit = e => {
    e.preventDefault();
    save(new FormData(e.target));
  };
  pop.showModal();
}
// Staff editing is admin-only. Reception can register patients.
function add(type, id = -1) {
  if (type === 2 ? r !== 3 : r !== 0) return;
  let title = (id < 0 ? 'Add ' : 'Edit ') + ['doctor', 'nurse', 'patient'][type];
  modal(title, '<label>Full name<input name=full maxlength=45 required></label>' + (type === 2 ? '' : '<label>Department<input name=dep maxlength=40 required></label>'), 'Save', f => {
    let n = f.get('full').trim(),
      dep = f.get('dep')?.trim();
    if (!n || type !== 2 && !dep) {
      pop.querySelector('p').textContent = 'Complete each field.';
      return;
    }
    if (type === 2) {
      people.push(n);
      page = 1;
    } else {
      staff[id < 0 ? staff.length : id] = [n, dep, type === 1];
      page = 1;
    }
    finish('Saved in this preview.');
  });
  if (id >= 0) {
    pop.querySelector('[name=full]').value = staff[id][0];
    pop.querySelector('[name=dep]').value = staff[id][1];
  }
}
// Prevent overlapping patient and doctor slots in the demo.
function busy(d, j, k, skip = -1, p = -1) {
  return visits.some((v, i) => i !== skip && v[4] !== 4 && (v[1] === d || v[0] === p) && v[2] === j && v[3] === k);
}
function toggleSlot(j, k) {
  if (r !== 1 || busy(0, j, k)) return;
  let key = j * 10 + k;
  blocked.has(key) ? blocked.delete(key) : blocked.add(key);
  finish('Availability updated for Dr. ' + staff[0][0].replace(/^Dr\. /, '') + '.');
}
// Validate the requested visit status against the selected role.
function change(i, s) {
  let v = visits[i];
  if (!mine(v) || !(s === 4 && [0, 2, 3].includes(r) && v[4] === 0 || s === 1 && r === 3 && v[4] === 0 || s === 2 && r === 4 && v[4] === 1 || s === 3 && r === 1 && [1, 2].includes(v[4]))) return;
  modal(['', 'Check in patient?', 'Mark patient ready?', 'Complete visit?', 'Cancel visit?'][s], '<p style="margin-top:16px">' + esc(people[v[0]]) + ' · ' + days[v[2]] + ' · ' + times[v[3]] + '</p>', 'Confirm', () => {
    v[4] = s;
    finish('APT-' + (101 + i) + ' · ' + status[s]);
  });
}
// Booking and rescheduling share one dialog.
function book(id = -1, doc = 0, patient = 0) {
  if (![0, 2, 3].includes(r) || id >= 0 && (!mine(visits[id]) || visits[id][4] !== 0)) return;
  let [p, d, j, k] = visits[id] || [patient, doc, 0, -1];
  if (r === 2) p = 0;
  const select = (label, key, arr, val) => '<label>' + label + '<select required name="' + key + '">' + arr.map((x, i) => x ? '<option value="' + i + '" ' + (val === i ? 'selected' : '') + '>' + esc(x) + '</option>' : '').join('') + '</select></label>';
  modal(id < 0 ? 'Book appointment' : 'Reschedule visit', (r === 2 || id >= 0 ? '<p>' + esc(people[p]) + '</p>' : select('Patient', 'p', people, p)) + select('Doctor', 'd', staff.map(a => a[2] ? null : a[0] + ' · ' + a[1]), d) + select('Date', 'j', days, j) + select('Available time', 'k', [], k), 'Confirm visit', f => {
    let slot = +f.get('k');
    if (!free(slot)) return;
    let index = id < 0 ? visits.length : id;
    visits[index] = [p, d, j, slot, 0];
    page = 0;
    finish('Visit confirmed · APT-' + (101 + index));
  });
  function free(t) {
    return !(d === 0 && blocked.has(j * 10 + t)) && !busy(d, j, t, id, p);
  }
  function refresh() {
    let el = pop.querySelector('form').elements;
    p = el.p ? +el.p.value : p;
    d = +el.d.value;
    j = +el.j.value;
    el.k.innerHTML = times.map((t, i) => free(i) ? '<option value="' + i + '" ' + (k === i ? 'selected' : '') + '>' + t + '</option>' : '').join('') || '<option value="">No slots available</option>';
  }
  pop.querySelectorAll('select:not([name=k])').forEach(e => e.onchange = refresh);
  refresh();
}
// Recheck the role when the browser restores an older page.
window.addEventListener('pageshow', event => {
  if (event.persisted) location.reload();
});
start();
