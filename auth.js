// Southmead Surgical Teaching — auth.js
// Admin authentication, learner authentication, registration, view toggle

// ── Admin Auth ──
// Password hashing moved server-side (authenticate Edge Function) — v3.6.8

async function doLogin() {
  const user = document.getElementById('loginUser').value.trim().toLowerCase();
  const pass = document.getElementById('loginPass').value.trim();
  if (!user || !pass) { showToast('Enter username and password'); return; }

  // Demo mode login
  if (user === DEMO_CREDENTIALS.username && pass === DEMO_CREDENTIALS.password) {
    isDemoMode = true;
    currentUser = { id: 0, username: 'demo', name: 'Demo User', role: 'admin' };
    setAuthSession('sst_user', JSON.stringify(currentUser));
    sessionStorage.setItem('sst_demo', 'true');
    setAdmin(true);
    closeModal('loginModal');
    document.getElementById('demoBanner').style.display = 'block';
    document.querySelector('.header').style.top = '36px';
    document.querySelector('.nav-bar').style.top = 'calc(72px + 36px)';
    showToast('Welcome to Demo Mode! Explore all features safely.');
    await loadEvents();
    renderAll();
    switchView('adminDash');
    // Start the guided tour after a short delay
    setTimeout(startDemoTour, 1200);
    return;
  }

  try {
    const result = await callAuth({ action: 'login', type: 'admin', username: user, password: pass });
    if (result.access_token) setAuthToken(result.access_token);
    const u = result.user;
    currentUser = { id: u.id, username: u.username, name: u.display_name, role: u.role };
    setAuthSession('sst_user', JSON.stringify(currentUser));
    setAdmin(true);
    closeModal('loginModal');
    showToast('Welcome, ' + currentUser.name);
    await loadEvents();
    renderAll();
    logAction('Logged in');
    logQI('admin_login', { metadata: { username: currentUser.username } });
    switchView('adminDash');
  } catch(e) {
    console.error('Login error:', e);
    logQI('admin_login', { metadata: { result: 'failed', username: user } });
    showToast(e.message || 'Login failed - check connection');
  }
}

function endDemoMode() {
  isDemoMode = false;
  sessionStorage.removeItem('sst_demo');
  document.getElementById('demoBanner').style.display = 'none';
  document.getElementById('demoTourOverlay').style.display = 'none';
  document.querySelector('.header').style.top = '';
  document.querySelector('.nav-bar').style.top = '';
  demoTourCurrentStep = 0;
  doLogout();
}

function doLogout() {
  // Clean up demo state if active
  if (isDemoMode) {
    isDemoMode = false;
    sessionStorage.removeItem('sst_demo');
    document.getElementById('demoBanner').style.display = 'none';
    document.getElementById('demoTourOverlay').style.display = 'none';
    document.querySelector('.header').style.top = '';
    document.querySelector('.nav-bar').style.top = '';
    demoTourCurrentStep = 0;
  }
  logAction('Logged out');
  if (currentUser) logQI('admin_logout', { metadata: { username: currentUser.username } });
  currentUser = null;
  currentLearner = null;
  currentTeacher = null;
  setAuthToken(null);
  clearAuthSession('sst_user');
  clearAuthSession('sst_learner');
  clearAuthSession('sst_teacher');
  document.body.classList.remove('is-learner');
  setAdmin(false);
  switchView('list');
  showToast('Logged out');
  loadEvents().then(() => renderAll());
}

function setAdmin(val) {
  isAdmin = val;
  document.body.classList.toggle('is-admin', val);
  updateHeaderButtons();
  // Deep analytics tabs — Suketu only (not managers, not demo)
  const u = (currentUser?.username || '').toLowerCase();
  const isSuketu = val && !isDemoMode && (u === 'suketu' || u === 'suketubatra');
  const restrictedTabs = ['logTab', 'qiDashTab', 'errorLogTab', 'surveyResultsTab', 'inboxTab'];
  restrictedTabs.forEach(tabId => {
    const tab = document.getElementById(tabId);
    if (tab) tab.style.cssText = isSuketu ? '' : 'display:none !important;';
  });
  // Auto-link admin to learner + teacher records
  if (val && currentUser) {
    linkAdminToLearner();
    linkAdminToTeacher();
  }
}

async function linkAdminToLearner() {
  if (!currentUser) return;
  if (isDemoMode) {
    // Use synthetic demo learner — never query real DB
    currentLearner = { id: 8001, name: 'Demo Admin', email: 'demo@nbt.nhs.uk', grade: 'Consultant', placement: 'Admin', verified: true };
    setAuthSession('sst_learner', JSON.stringify(currentLearner));
    document.body.classList.add('is-learner');
    updateHeaderButtons();
    return;
  }
  // Admin email mapping
  const adminEmails = {
    suketu: 'Suketu.Batra@nbt.nhs.uk',
    ilgin: 'Ilgin.Kilic@nbt.nhs.uk',
    nitin: 'Nitin.Arvind@nbt.nhs.uk',
    adam: 'Adam.Chambers@nbt.nhs.uk'
  };
  const email = (adminEmails[currentUser.username] || (currentUser.username + '@nbt.nhs.uk')).toLowerCase();
  try {
    const data = await sbGet('learners', `email=ilike.${encodeURIComponent(email)}&select=${LEARNER_FIELDS}`);
    if (data.length > 0) {
      currentLearner = data[0];
    } else {
      // Create a learner record for this admin
      // Find matching contact for auto-link
      let adminContactId = null;
      try {
        const contactMatch = await sbGet('contacts', `email=ilike.${encodeURIComponent(email)}&select=id`);
        if (contactMatch.length > 0) adminContactId = contactMatch[0].id;
      } catch(e) {}
      const result = await sbInsert('learners', {
        name: currentUser.name,
        email: email,
        grade: 'Consultant',
        placement: 'Admin',
        pin_code: null,
        contact_id: adminContactId,
        verified: true
      });
      currentLearner = result[0];
    }
    setAuthSession('sst_learner', JSON.stringify(currentLearner));
    document.body.classList.add('is-learner');
    // Show My Dashboard tab for admins
    updateHeaderButtons();
  } catch(e) {
    console.warn('Could not link admin to learner:', e);
  }
}

async function linkAdminToTeacher() {
  if (!currentUser) return;
  if (isDemoMode) {
    currentTeacher = { id: 9001, name: 'Demo Teacher', email: 'demo@nhs.net', specialty: 'General Surgery', is_manager: true };
    setAuthSession('sst_teacher', JSON.stringify(currentTeacher));
    updateHeaderButtons();
    return;
  }
  const adminEmails = {
    suketu: 'Suketu.Batra@nbt.nhs.uk',
    ilgin: 'Ilgin.Kilic@nbt.nhs.uk',
    nitin: 'Nitin.Arvind@nbt.nhs.uk',
    adam: 'Adam.Chambers@nbt.nhs.uk'
  };
  const email = (adminEmails[currentUser.username] || '').toLowerCase();
  if (!email) return;
  try {
    const data = await sbGet('contacts', `email=ilike.${encodeURIComponent(email)}&select=${CONTACT_FIELDS}`);
    if (data.length > 0) {
      currentTeacher = data[0];
      setAuthSession('sst_teacher', JSON.stringify(data[0]));
      updateHeaderButtons();
    }
  } catch(e) { console.warn('Could not link admin to teacher:', e); }
}

function updateHeaderButtons() {
  const loginBtn = document.getElementById('loginBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  const learnerLoginBtn = document.getElementById('learnerLoginBtn');
  const learnerLogoutBtn = document.getElementById('learnerLogoutBtn');
  const teacherLoginBtn = document.getElementById('teacherLoginBtn');
  const teacherLogoutBtn = document.getElementById('teacherLogoutBtn');
  const adminBadge = document.getElementById('adminBadge');
  const learnerBadge = document.getElementById('learnerBadge');
  const teacherBadge = document.getElementById('teacherBadge');
  const dashboardTab = document.getElementById('dashboardTab');
  const teacherDashTab = document.getElementById('teacherDashTab');

  // Hide all first
  [loginBtn, logoutBtn, learnerLoginBtn, learnerLogoutBtn, teacherLoginBtn, teacherLogoutBtn].forEach(b => { if(b) b.style.display = 'none'; });
  [adminBadge, learnerBadge, teacherBadge].forEach(b => { if(b) b.classList.remove('show'); });
  if (dashboardTab) dashboardTab.style.display = 'none';
  if (teacherDashTab) teacherDashTab.style.display = 'none';

  if (isAdmin) {
    logoutBtn.style.display = '';
    logoutBtn.textContent = 'Admin Logout';
    adminBadge.classList.add('show');
    if (dashboardTab) dashboardTab.style.display = '';
    // Show teacher dashboard tab if admin is also a teacher
    if (currentTeacher && teacherDashTab) {
      teacherDashTab.style.display = '';
      teacherBadge.classList.add('show');
      teacherBadge.textContent = currentTeacher.name.split(' ').pop();
    }
    // Show learner badge if admin is also a learner
    if (currentLearner) {
      learnerBadge.classList.add('show');
      learnerBadge.textContent = currentLearner.name.split(' ')[0];
    }
  } else if (currentTeacher) {
    teacherLogoutBtn.style.display = '';
    teacherBadge.classList.add('show');
    teacherBadge.textContent = currentTeacher.name.split(' ').pop();
    if (teacherDashTab) teacherDashTab.style.display = '';
    // If also a learner, show learner dashboard tab too
    if (currentLearner && dashboardTab) {
      dashboardTab.style.display = '';
      learnerBadge.classList.add('show');
      learnerBadge.textContent = currentLearner.name.split(' ')[0];
    }
  } else if (currentLearner) {
    learnerLogoutBtn.style.display = '';
    learnerBadge.classList.add('show');
    learnerBadge.textContent = currentLearner.name.split(' ')[0];
    if (dashboardTab) dashboardTab.style.display = '';
    // If also a teacher, show teacher dashboard tab too
    if (currentTeacher && teacherDashTab) {
      teacherDashTab.style.display = '';
      teacherBadge.classList.add('show');
      teacherBadge.textContent = currentTeacher.name.split(' ').pop();
    }
  } else {
    loginBtn.style.display = '';
    learnerLoginBtn.style.display = '';
    teacherLoginBtn.style.display = '';
  }
}

function checkSession() {
  const live = authTokenIsLive(); // restores the JWT into headers, or reports it dead
  const stored = getAuthSession('sst_user');
  if (stored && !live) { clearAuthSession('sst_user'); noticeSessionExpired(); return; }
  if (stored) {
    try {
      currentUser = JSON.parse(stored);
      setAdmin(true);
      // Restore demo mode if it was active
      if (sessionStorage.getItem('sst_demo') === 'true') {
        isDemoMode = true;
        document.getElementById('demoBanner').style.display = 'block';
        document.querySelector('.header').style.top = '36px';
        document.querySelector('.nav-bar').style.top = 'calc(72px + 36px)';
        // Show resume tour button if tour was in progress
        if (demoTourCurrentStep > 0) {
          document.getElementById('resumeTourBtn').style.display = 'inline-block';
        }
      }
    } catch(e) {}
  }
}

// ── Learner Auth ──

// showSetupPinForm() and the setup-success screen both replace
// #learnerLoginForm's innerHTML wholesale, which destroys #learnerEmail and
// #learnerPin. Any later openLearnerLoginModal() in the same page load then
// threw on line 1 of the body and never reached openModal() — the Learner
// Login button was simply dead until the page was reloaded, with no message
// and nothing on screen. Seen twice in the room on 19 Aug 2026 (error_log,
// openLearnerLoginModal@auth.js:275). Keep a pristine copy of the markup and
// put it back whenever the login form is asked for and the inputs are gone.
let _learnerLoginFormHTML = null;
function restoreLearnerLoginForm() {
  const body = document.getElementById('learnerLoginForm');
  if (!body) return;
  if (document.getElementById('learnerEmail')) {
    // Form is intact — take the snapshot the first time we see it.
    if (_learnerLoginFormHTML === null) _learnerLoginFormHTML = body.innerHTML;
  } else if (_learnerLoginFormHTML !== null) {
    body.innerHTML = _learnerLoginFormHTML;
  }
}

function openLearnerLoginModal() {
  showLearnerLoginForm();
  const emailEl = document.getElementById('learnerEmail');
  const pinEl = document.getElementById('learnerPin');
  if (emailEl) emailEl.value = '';
  if (pinEl) pinEl.value = '';
  openModal('learnerLoginModal');
  setTimeout(() => document.getElementById('learnerEmail')?.focus(), 100);
  initPasskeyUI();
}

function showLearnerLoginForm() {
  restoreLearnerLoginForm();
  document.getElementById('learnerLoginForm').style.display = '';
  document.getElementById('learnerRegisterForm').style.display = 'none';
  document.getElementById('learnerPinDisplay').style.display = 'none';
  document.getElementById('learnerModalTitle').textContent = 'Learner Login';
}

function showLearnerRegister() {
  document.getElementById('learnerLoginForm').style.display = 'none';
  document.getElementById('learnerRegisterForm').style.display = '';
  document.getElementById('learnerPinDisplay').style.display = 'none';
  document.getElementById('learnerModalTitle').textContent = 'Learner Registration';
  // Denominator for the registration funnel. learner_register only ever fires
  // on success, so before this there was no way to see people who opened the
  // form and gave up — which is exactly what a mandatory-fields change risks.
  try { logQI('registration_started'); } catch(_) {}
}

// After a successful login/setup, send the user back to the gated page that
// sent them here (e.g. induction.html), if one was recorded. Returns true if
// a redirect happened (caller should stop further post-login UI work).
function redirectAfterAuth() {
  const returnTo = sessionStorage.getItem('sst_return_to');
  const ts = Number(sessionStorage.getItem('sst_return_to_ts') || 0);
  sessionStorage.removeItem('sst_return_to');
  sessionStorage.removeItem('sst_return_to_ts');
  if (!returnTo || (Date.now() - ts) > 15 * 60 * 1000) return false; // stale intent (>15 min) — ignore
  window.location.href = returnTo;
  return true;
}

async function doLearnerLogin() {
  const email = document.getElementById('learnerEmail').value.trim().toLowerCase();
  const pin = document.getElementById('learnerPin').value.trim();
  if (!email || !pin) { showToast('Enter email and password'); return; }
  try {
    const result = await callAuth({ action: 'login', type: 'learner', email, password: pin });
    if (result.needs_setup) {
      showSetupPinForm(result.user, pin);
      return;
    }
    if (result.access_token) setAuthToken(result.access_token);
    const learner = result.user;
    currentLearner = learner;
    setAuthSession('sst_learner', JSON.stringify(currentLearner));
    setLearnerUI(true);
    logQI('learner_login', { metadata: { grade: learner.grade, placement: learner.placement } });
    await linkLearnerToTeacher();
    closeModal('learnerLoginModal');
    if (redirectAfterAuth()) return;
    showToast('Welcome, ' + learner.name + '!');
    updateHeaderButtons();
    handleLearnerURLParams();
    setTimeout(maybeOfferPasskey, 1200);
  } catch(e) { console.error('Learner login error:', e); showToast(e.message || 'Login failed'); }
}

function showSetupPinForm(learner, attemptedPin) {
  const body = document.getElementById('learnerLoginForm');
  body.innerHTML = `
    <div style="text-align:center;padding:10px 0;">
      <div style="font-size:36px;margin-bottom:8px;">👋</div>
      <h3 style="color:var(--nhs-dark-blue);margin-bottom:4px;">Welcome, ${esc(learner.name)}!</h3>
      <p style="color:var(--nhs-grey);font-size:13px;margin-bottom:16px;">Your account has been pre-created. Set a 6-digit PIN to get started.</p>
    </div>
    <label>Choose a password</label>
    <input type="password" id="setupPin1" placeholder="Enter password" autocomplete="new-password" style="margin-bottom:8px;">
    <label>Confirm password</label>
    <input type="password" id="setupPin2" placeholder="Confirm password" autocomplete="new-password">
    <label style="margin-top:12px;">Grade</label>
    <select id="setupGrade"><option value="FY1">FY1</option><option value="FY2">FY2</option><option value="CT1">CT1</option><option value="CT2">CT2</option><option value="ST3">ST3</option><option value="ST4">ST4</option><option value="ST5">ST5</option><option value="ST6">ST6</option><option value="ST7">ST7</option><option value="ST8">ST8</option><option value="Registrar">Registrar</option><option value="Consultant">Consultant</option><option value="Other">Other</option></select>
    <label>Placement / Firm</label>
    <select id="setupPlacement"><option value="">-- Select --</option><option value="UGI">UGI</option><option value="LGI / Colorectal">LGI / Colorectal</option><option value="Transplant">Transplant</option><option value="Vascular">Vascular</option><option value="Other">Other</option></select>
    <label>Rotation Block</label>
    <select id="setupRotation" onchange="onSetupRotationChange()"><option value="">-- Select --</option><option value="aug_dec">Aug – Dec</option><option value="dec_apr">Dec – Apr</option><option value="apr_aug">Apr – Aug</option></select>
    <input type="hidden" id="setupStart" value="">
    <input type="hidden" id="setupEnd" value="">
    <input type="hidden" id="setupEmail" value="${esc(learner.email)}">
    <div style="margin-top:16px;text-align:center;">
      <button class="btn btn-green" onclick="completeAccountSetup(${learner.id})">Set Up Account</button>
    </div>
  `;
}

function onSetupRotationChange() {
  const block = document.getElementById('setupRotation').value;
  if (!block) return;
  const now = new Date();
  const yr = now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1;
  const blocks = {
    aug_dec: { start: yr + '-08-01', end: yr + '-12-31' },
    dec_apr: { start: yr + '-12-01', end: (yr+1) + '-04-30' },
    apr_aug: { start: (yr+1) + '-04-01', end: (yr+1) + '-08-31' }
  };
  const d = blocks[block];
  if (d) { document.getElementById('setupStart').value = d.start; document.getElementById('setupEnd').value = d.end; }
}

// ── Email ownership check before a first password is set (v3.12.63) ──
// authenticate v12 refuses `setup` without a verification_token from a
// purpose='setup' email code — before that, anyone who typed the email of a
// password-less account could claim it. Sends the code, asks for it in its
// own small modal (stacked above whatever is open), and resolves to the
// token, or null if the person cancels or the code can't be sent.
function askEmailCode(email, type) {
  return new Promise(async (resolve) => {
    try {
      const r = await callAuth({ action: 'request_email_code', type, email, purpose: 'setup' });
      if (r && r.sent === false) { showToast('We could not send the code just now. Please try again in a minute.', 5000); resolve(null); return; }
    } catch (e) {
      logError('setup_code_request', e, { type });
      showToast(e.message || 'Could not send a code. Please try again.', 5000);
      resolve(null); return;
    }
    let ov = document.getElementById('emailCodeModal');
    if (ov) ov.remove();
    ov = document.createElement('div');
    ov.id = 'emailCodeModal';
    ov.className = 'modal-overlay show';
    ov.style.zIndex = '400';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-modal', 'true');
    ov.setAttribute('aria-label', 'Confirm your email');
    ov.innerHTML = `
      <div class="modal" style="max-width:400px;">
        <div class="modal-header"><h3>Confirm your email</h3><button class="modal-close" id="ecClose" aria-label="Close">&times;</button></div>
        <div class="modal-body">
          <p style="font-size:13px;color:var(--nhs-grey);margin-bottom:6px;">We've sent a 6-digit code to <strong>${esc(email)}</strong>. It expires in 15 minutes — check your junk folder too.</p>
          <label for="ecCode">6-digit code</label>
          <input type="text" id="ecCode" inputmode="numeric" maxlength="6" placeholder="000000" autocomplete="one-time-code">
          <div style="margin-top:6px;font-size:12px;"><a href="#" id="ecResend">Send a new code</a></div>
          <div style="margin-top:14px;"><button class="btn btn-green" id="ecVerify" style="width:100%;">Confirm</button></div>
        </div>
      </div>`;
    document.body.appendChild(ov);
    const done = (val) => { ov.remove(); resolve(val); };
    ov.querySelector('#ecClose').onclick = () => done(null);
    ov.querySelector('#ecResend').onclick = async (ev) => {
      ev.preventDefault();
      try { await callAuth({ action: 'request_email_code', type, email, purpose: 'setup' }); showToast('New code sent.'); }
      catch (e) { showToast(e.message || 'Could not resend — please wait a minute and try again.'); }
    };
    const verify = async () => {
      const code = ov.querySelector('#ecCode').value.trim();
      if (!/^\d{6}$/.test(code)) { showToast('Enter the 6-digit code from the email'); return; }
      const btn = ov.querySelector('#ecVerify');
      btn.disabled = true;
      try {
        const res = await callAuth({ action: 'verify_email_code', type, email, code, purpose: 'setup' });
        done(res.verification_token || null);
      } catch (e) {
        showToast(e.message || 'Incorrect or expired code.');
        btn.disabled = false;
      }
    };
    ov.querySelector('#ecVerify').onclick = verify;
    ov.querySelector('#ecCode').addEventListener('keydown', (ev) => { if (ev.key === 'Enter') verify(); });
    setTimeout(() => { const i = ov.querySelector('#ecCode'); if (i) i.focus(); }, 50);
  });
}

async function completeAccountSetup(learnerId) {
  const pin1 = document.getElementById('setupPin1').value.trim();
  const pin2 = document.getElementById('setupPin2').value.trim();
  const grade = document.getElementById('setupGrade').value;
  const placement = document.getElementById('setupPlacement').value;
  const rotation = document.getElementById('setupRotation').value;
  const pStart = document.getElementById('setupStart').value;
  const pEnd = document.getElementById('setupEnd').value;

  if (!pin1 || pin1.length < 4) { showToast('Password must be at least 4 characters'); return; }
  if (pin1 !== pin2) { showToast('PINs do not match'); return; }
  if (!placement) { showToast('Please select a placement'); return; }

  // NOTE: email must come from #setupEmail (a hidden field set when this
  // form was built), not #learnerEmail — showSetupPinForm() replaces the
  // whole #learnerLoginForm innerHTML, which destroys the original
  // #learnerEmail input from the login form. Reading it here always
  // silently returned '' (optional chaining swallowed the missing
  // element), so every pre-created-account setup sent an empty email to
  // the edge function, which correctly rejected it — surfaced to the user
  // as a generic, always-happens "Setup failed. Please try again."
  const setupEmail = document.getElementById('setupEmail')?.value?.trim()?.toLowerCase() || '';
  try {
    // Set password via server-side Edge Function
    const vt = await askEmailCode(setupEmail, 'learner');
    if (!vt) return;
    const authResult = await callAuth({ action: 'setup', type: 'learner', email: setupEmail, password: pin1, verification_token: vt });
    if (authResult.access_token) setAuthToken(authResult.access_token);
    // Update profile fields directly (non-sensitive data)
    const updates = { verified: true, grade, placement, rotation_block: rotation || null };
    if (pStart) updates.placement_start = pStart;
    if (pEnd) updates.placement_end = pEnd;
    await sbUpdate('learners', learnerId, updates);

    currentLearner = { ...authResult.user, ...updates };
    setAuthSession('sst_learner', JSON.stringify(currentLearner));
    setLearnerUI(true);

    // Show success with PIN reminder
    document.getElementById('learnerLoginForm').innerHTML = `
      <div style="text-align:center;padding:20px;">
        <div style="font-size:36px;margin-bottom:8px;">✅</div>
        <h3 style="color:var(--nhs-green);">Account Set Up!</h3>
        <p style="color:var(--nhs-grey);font-size:13px;margin-top:8px;">Your password has been set. Use it with your email to log in next time.</p>
        <button class="btn btn-green" style="margin-top:16px;" onclick="closeModal('learnerLoginModal');if(!redirectAfterAuth())location.reload();">Continue</button>
      </div>`;
  } catch(e) {
    console.error('Account setup error:', e);
    showToast('Setup failed. Please try again.');
  }
}

// ── Forgot password ──
// authenticate v10's reset_password requires a verification_token issued by a
// purpose='reset' email code. Three steps: request code → verify code → set
// password. Sending email + new_password alone always 400s.
let fpVerificationToken = null;

function showForgotPassword() {
  document.getElementById('learnerLoginForm').style.display = 'none';
  document.getElementById('learnerRegisterForm').style.display = 'none';
  document.getElementById('learnerPinDisplay').style.display = 'none';
  document.getElementById('learnerModalTitle').textContent = 'Reset Password';
  fpVerificationToken = null;
  // Create forgot password form
  let fpDiv = document.getElementById('forgotPasswordForm');
  if (!fpDiv) {
    fpDiv = document.createElement('div');
    fpDiv.id = 'forgotPasswordForm';
    document.getElementById('learnerModalBody').appendChild(fpDiv);
  }
  fpDiv.style.display = '';
  fpDiv.innerHTML = `
    <p style="font-size:13px;color:var(--nhs-grey);margin-bottom:16px;">Enter your email and we'll send you a 6-digit reset code.</p>
    <label>Email</label>
    <input type="email" id="fpEmail" placeholder="name@nhs.net or name@nbt.nhs.uk" autocomplete="username">
    <div id="fpCodeFields" style="display:none;margin-top:12px;">
      <label>6-digit code <span style="font-weight:400;color:var(--nhs-grey);">— check your junk folder</span></label>
      <input type="text" id="fpCode" inputmode="numeric" maxlength="6" placeholder="000000" autocomplete="one-time-code">
      <div style="margin-top:6px;font-size:12px;"><a href="#" onclick="fpResendCode();return false;">Send a new code</a></div>
    </div>
    <div id="fpNewFields" style="display:none;margin-top:12px;">
      <label>New Password</label>
      <input type="password" id="fpNewPin1" placeholder="Enter new password" autocomplete="new-password">
      <label>Confirm Password</label>
      <input type="password" id="fpNewPin2" placeholder="Confirm new password" autocomplete="new-password">
    </div>
    <div style="margin-top:14px;text-align:center;">
      <button class="btn btn-green" id="fpSubmitBtn" onclick="handleForgotPassword()" style="width:100%;">Send Code</button>
    </div>
    <div style="margin-top:12px;text-align:center;font-size:13px;color:var(--nhs-grey);">
      <a href="#" onclick="showLearnerLoginForm();document.getElementById('forgotPasswordForm').style.display='none';return false;">Back to login</a>
    </div>`;
}

async function handleForgotPassword() {
  const email = document.getElementById('fpEmail').value.trim().toLowerCase();
  if (!email) { showToast('Please enter your email'); return; }
  const codeFields = document.getElementById('fpCodeFields');
  const newFields = document.getElementById('fpNewFields');
  const btn = document.getElementById('fpSubmitBtn');

  // Step 1: request a reset code by email
  if (codeFields.style.display === 'none') {
    btn.disabled = true;
    try {
      await callAuth({ action: 'request_email_code', type: 'learner', email, purpose: 'reset' });
      codeFields.style.display = '';
      document.getElementById('fpEmail').setAttribute('readonly', true);
      btn.textContent = 'Verify Code';
      // Worded the same whether or not the account exists — never confirm
      // which addresses are registered.
      showToast('If an account exists for that email, a code is on its way.', 5000);
    } catch(e) {
      logError('forgot_password_request_code', e, { email });
      showToast(e.message || 'Could not send a code. Please try again.');
    } finally { btn.disabled = false; }
    return;
  }

  // Step 2: exchange the code for a verification token
  if (newFields.style.display === 'none') {
    const code = document.getElementById('fpCode').value.trim();
    if (!/^\d{6}$/.test(code)) { showToast('Enter the 6-digit code from the email'); return; }
    btn.disabled = true;
    try {
      const result = await callAuth({ action: 'verify_email_code', type: 'learner', email, code, purpose: 'reset' });
      fpVerificationToken = result.verification_token;
      newFields.style.display = '';
      document.getElementById('fpCode').setAttribute('readonly', true);
      btn.textContent = 'Reset Password';
      showToast('Code verified — set your new password.');
    } catch(e) {
      showToast(e.message || 'Incorrect or expired code.');
    } finally { btn.disabled = false; }
    return;
  }

  // Step 3: set the new password
  await doResetPassword(email);
}

async function doResetPassword(email) {
  const p1 = document.getElementById('fpNewPin1').value.trim();
  const p2 = document.getElementById('fpNewPin2').value.trim();
  if (!p1 || p1.length < 4) { showToast('Password must be at least 4 characters'); return; }
  if (p1 !== p2) { showToast('Passwords do not match'); return; }
  if (!fpVerificationToken) { showToast('Please verify your email code first'); return; }
  const btn = document.getElementById('fpSubmitBtn');
  btn.disabled = true;
  try {
    await callAuth({ action: 'reset_password', type: 'learner', email, new_password: p1, verification_token: fpVerificationToken });
    logQI('password_reset', { actor_type: 'learner', actor_email: email, metadata: { who: 'learner', method: 'email_code' } });
    fpVerificationToken = null;
    showToast('Password reset! You can now log in.');
    document.getElementById('forgotPasswordForm').style.display = 'none';
    showLearnerLoginForm();
    document.getElementById('learnerEmail').value = email;
  } catch(e) {
    logError('forgot_password_reset', e, { email });
    showToast(e.message || 'Reset failed. Try again.');
  } finally { btn.disabled = false; }
}

async function fpResendCode() {
  const email = document.getElementById('fpEmail').value.trim().toLowerCase();
  if (!email) { showToast('Please enter your email'); return; }
  try {
    await callAuth({ action: 'request_email_code', type: 'learner', email, purpose: 'reset' });
    showToast('New code sent. It expires in 15 minutes.');
  } catch(e) { showToast(e.message || 'Could not resend — please wait a minute and try again.'); }
}

// ── Admin/Learner View Toggle ──

let adminViewAsLearner = false;

function toggleAdminLearnerView() {
  adminViewAsLearner = !adminViewAsLearner;
  if (adminViewAsLearner) {
    // Switch to learner view
    document.body.classList.remove('is-admin');
    document.body.classList.add('is-learner');
    document.getElementById('adminBadge').textContent = 'Learner View';
    document.getElementById('adminBadge').style.background = 'var(--nhs-green)';
    document.getElementById('viewToggleBtn').textContent = 'Admin View';
    // Hide admin nav tabs
    document.querySelectorAll('.nav-tab[data-view="drafts"], .nav-tab[data-view="all"], .nav-tab[data-view="inbox"], .nav-tab[data-view="approvals"]').forEach(t => t.style.display = 'none');
  } else {
    // Switch back to admin view
    document.body.classList.add('is-admin');
    document.body.classList.remove('is-learner');
    document.getElementById('adminBadge').textContent = 'Admin';
    document.getElementById('adminBadge').style.background = '';
    document.getElementById('viewToggleBtn').textContent = 'Learner View';
    // Show admin nav tabs
    document.querySelectorAll('.nav-tab[data-view="drafts"], .nav-tab[data-view="all"], .nav-tab[data-view="inbox"], .nav-tab[data-view="approvals"]').forEach(t => t.style.display = '');
  }
  switchView('list');
  renderAll();
}

function onRotationBlockChange() {
  const block = document.getElementById('regRotationBlock').value;
  const startField = document.getElementById('regPlacementStart');
  const endField = document.getElementById('regPlacementEnd');
  if (!block) {
    startField.removeAttribute('readonly');
    endField.removeAttribute('readonly');
    return;
  }
  // Determine academic year: if current month >= August, year starts this year; else last year
  const now = new Date();
  const academicYearStart = now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1;
  const blocks = {
    aug_dec: { start: `${academicYearStart}-08-01`, end: `${academicYearStart}-12-31` },
    dec_apr: { start: `${academicYearStart}-12-01`, end: `${academicYearStart + 1}-04-30` },
    apr_aug: { start: `${academicYearStart + 1}-04-01`, end: `${academicYearStart + 1}-08-31` }
  };
  const dates = blocks[block];
  if (dates) {
    startField.value = dates.start;
    endField.value = dates.end;
    startField.setAttribute('readonly', true);
    endField.setAttribute('readonly', true);
  }
}

// ── Verified-access tier ──
// Registration accepts any email domain, so "logged in" no longer proves the
// person works here. RLS (auth_nhs_verified()) is what actually withholds the
// personal-data tables; everything below is signposting so an unverified user
// understands why the app looks empty instead of assuming it's broken.

function isLearnerVerified(l) {
  // Absent property = a session stored before this change, all of which were
  // NHS-only registrations. Treat as verified, matching the SQL helper.
  return !l || l.nhs_verified === undefined || l.nhs_verified === true;
}

function renderPendingNotice(learner) {
  if (isLearnerVerified(learner)) return;
  const host = document.getElementById('learnerPinDisplay');
  if (!host || document.getElementById('pendingApprovalNotice')) return;
  const div = document.createElement('div');
  div.id = 'pendingApprovalNotice';
  div.style.cssText = 'margin-top:16px;padding:14px;border-radius:8px;background:#fff4e5;border:1px solid var(--nhs-warm-yellow,#ffb81c);text-align:left;';
  div.innerHTML = `
    <div style="font-weight:700;color:var(--nhs-dark-blue);font-size:14px;margin-bottom:6px;">⏳ Awaiting approval</div>
    <div style="font-size:13px;color:var(--nhs-grey);line-height:1.6;">
      You registered with a non-NHS email, so your account needs approving by the
      teaching team before it can show contact details, learner lists or feedback.
      You can browse the teaching timetable in the meantime.<br><br>
      To be approved instantly, register again with an <strong>@nhs.net</strong> or
      <strong>@nbt.nhs.uk</strong> address once you have one.
    </div>`;
  host.appendChild(div);
}

// Persistent banner for an unverified learner anywhere in the app.
function refreshPendingBanner() {
  const existing = document.getElementById('pendingBanner');
  if (isLearnerVerified(currentLearner) || !currentLearner) { if (existing) existing.remove(); return; }
  if (existing) return;
  const bar = document.createElement('div');
  bar.id = 'pendingBanner';
  bar.style.cssText = 'background:#fff4e5;border-bottom:1px solid #ffb81c;color:#425563;font-size:13px;padding:10px 16px;text-align:center;';
  bar.innerHTML = '⏳ <strong>Account awaiting approval</strong> — you can see the teaching timetable, but contact details and learner data stay hidden until the teaching team approves you.';
  document.body.insertBefore(bar, document.body.firstChild);
}

// ── Password setup for pre-created accounts ──
// Accounts seeded from the rota are locked with an unusable placeholder
// password; this single-use link is the only way to set a real one. The token
// is checked server-side on both arrival and submission — the check on arrival
// is only so we can greet them by name and pre-fill the address.

async function handleSetupLink() {
  const params = new URLSearchParams(window.location.search);
  const token = (params.get('setup') || '').trim();
  if (!token) return false;
  const setupSrc = (params.get('src') || '').trim().slice(0, 24) || null; // QI: channel that delivered the link (sms/email)
  window._setupSource = setupSrc;

  window.history.replaceState({}, document.title, window.location.pathname);

  let info = null;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/check_setup_token`, {
      method: 'POST', headers, body: JSON.stringify({ p_token: token })
    });
    if (res.ok) info = (await res.json())[0];
  } catch (e) { console.warn('setup token check failed', e); }

  if (!info || !info.valid) {
    const why = {
      already_used: 'That setup link has already been used. Try signing in, or reset your password.',
      expired: 'That setup link has expired.',
      not_found: 'That setup link is not recognised.'
    }[info && info.reason] || 'That setup link is no longer valid.';
    showToast(why + ' Please ask the teaching team for a new one.', 7000);
    logQI('setup_link_rejected', { source: setupSrc, metadata: { reason: (info && info.reason) || 'unknown', src: setupSrc } });
    return false;
  }

  logQI('setup_link_opened', { source: setupSrc, metadata: { src: setupSrc } });
  openLearnerLoginModal();
  document.getElementById('learnerLoginForm').style.display = 'none';
  document.getElementById('learnerRegisterForm').style.display = 'none';
  document.getElementById('learnerPinDisplay').style.display = 'none';
  document.getElementById('learnerModalTitle').textContent = 'Set your password';

  let box = document.getElementById('setupPasswordForm');
  if (!box) {
    box = document.createElement('div');
    box.id = 'setupPasswordForm';
    document.getElementById('learnerModalBody').appendChild(box);
  }
  box.style.display = '';
  const needsProfile = /@setup\.invalid$/i.test(info.email || '');
  let pre = {};
  if (needsProfile) {
    try {
      const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/get_setup_prefill`, {
        method: 'POST', headers, body: JSON.stringify({ p_token: token })
      });
      if (r.ok) pre = (await r.json())[0] || {};
    } catch (e) { console.warn('prefill failed', e); }
  }
  const profileFields = needsProfile ? `
    <p style="font-size:13px;color:var(--nhs-grey);margin-bottom:12px;">Welcome to Southmead 👋 Please confirm your details so we can reach you.</p>
    <label>Full name</label>
    <input type="text" id="suName" value="${esc(pre.name || info.name || '')}" autocomplete="name">
    <label>NHS email (name@nhs.net)</label>
    <input type="email" id="suNhs" placeholder="firstname.surname@nhs.net" autocomplete="username" autocapitalize="none" spellcheck="false">
    <label>Personal email</label>
    <input type="email" id="suPersonal" placeholder="e.g. Gmail" autocomplete="email" autocapitalize="none" spellcheck="false">
    <label>Mobile (please check it is right)</label>
    <input type="tel" id="suPhone" value="${esc(pre.phone || '')}" placeholder="07…" autocomplete="tel" inputmode="tel">` : `
    <p style="font-size:14px;color:var(--nhs-dark-blue);margin-bottom:4px;">Welcome, <strong>${esc(info.name || '')}</strong> 👋</p>
    <p style="font-size:13px;color:var(--nhs-grey);margin-bottom:16px;">Your account is ready — just choose a password to finish setting it up.</p>
    <label>Email</label>
    <input type="email" id="suEmail" value="${esc(info.email || '')}" readonly style="background:var(--nhs-bg);">`;
  box.innerHTML = profileFields + `
    <label>Choose a password</label>
    <input type="password" id="suPin1" placeholder="At least 8 characters" autocomplete="new-password">
    <label>Confirm password</label>
    <input type="password" id="suPin2" placeholder="Type it again" autocomplete="new-password">
    <div style="margin-top:14px;">
      <button class="btn btn-green" id="suBtn" style="width:100%;" onclick="submitSetupPassword('${esc(token)}')">Set password &amp; sign in</button>
    </div>`;
  return true;
}

async function submitSetupPassword(token) {
  const p1 = document.getElementById('suPin1').value;
  const p2 = document.getElementById('suPin2').value;
  const profile = !document.getElementById('suEmail');
  const val = id => (document.getElementById(id)?.value || '').trim();
  const email = profile ? val('suNhs').toLowerCase() : val('suEmail').toLowerCase();
  if (profile) {
    if (!/^[^\s@]+@nhs\.net$/i.test(email) && !/^[^\s@]+@[^\s@]*nhs\.uk$/i.test(email)) { showToast('Please enter your NHS email (ending @nhs.net)'); return; }
    const pe = val('suPersonal');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(pe) || /nhs\.(net|uk)$/i.test(pe)) { showToast('Please enter a personal, non-NHS email'); return; }
    if (!/^(\+44|0044|0)7\d{9}$/.test(val('suPhone').replace(/[\s-]/g, ''))) { showToast('Please enter a UK mobile starting 07'); return; }
    if (val('suName').split(' ').filter(Boolean).length < 2) { showToast('Please enter your full name'); return; }
  }
  if (!p1 || p1.length < 8) { showToast('Password must be at least 8 characters'); return; }
  if (p1 !== p2) { showToast('Passwords do not match'); return; }

  const btn = document.getElementById('suBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Setting up…'; }
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/setup-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + SUPABASE_KEY },
      body: JSON.stringify(profile ? { token, password: p1, nhs_email: email, personal_email: val('suPersonal'), phone: val('suPhone'), name: val('suName') } : { token, password: p1 })
    });
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || 'Setup failed');
    const loginEmail = (data.email || email).toLowerCase();

    logQI('setup_link_completed', { actor_type: 'learner', actor_email: email, source: window._setupSource || null, metadata: { src: window._setupSource || null } });
    showToast('Password set — signing you in…', 3000);
    // Sign in through the normal path so rate limiting and audit apply as usual.
    document.getElementById('setupPasswordForm').style.display = 'none';
    showLearnerLoginForm();
    document.getElementById('learnerEmail').value = loginEmail;
    document.getElementById('learnerPin').value = p1;
    if (typeof doLearnerLogin === 'function') await doLearnerLogin();
  } catch (e) {
    console.error('setup-password failed', e);
    showToast(e.message || 'Could not set your password. Please try again.', 5000);
    if (btn) { btn.disabled = false; btn.textContent = 'Set password & sign in'; }
  }
}

// ── Invite links ──
// A time-limited link that lets someone without an NHS account register as
// verified. It is a bearer credential — whoever holds it gets in — so it is
// bounded three ways server-side (expiry, use cap, revocable) and every account
// it admits is stamped in approved_by for audit. See create_invite/consume_invite.

const INVITE_KEY = 'sst_invite_token';

function getStoredInvite() {
  try { return sessionStorage.getItem(INVITE_KEY) || null; } catch (_) { return null; }
}

async function handleInviteLink() {
  const params = new URLSearchParams(window.location.search);
  const token = (params.get('invite') || '').trim();
  if (!token) return;

  // Strip it from the address bar immediately: a bearer token has no business
  // sitting in browser history, or being copied out of the URL bar and shared
  // further than intended.
  window.history.replaceState({}, document.title, window.location.pathname);

  let info = null;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/check_invite`, {
      method: 'POST', headers, body: JSON.stringify({ p_token: token })
    });
    if (res.ok) { const rows = await res.json(); info = rows && rows[0]; }
  } catch (e) { console.warn('invite check failed', e); }

  if (!info || !info.valid) {
    // `?invite=` is shared with personalised survey invitations. A token this
    // table doesn't know might still be a valid survey invite, so say nothing
    // and let the caller try that before showing an error. Expired/revoked/
    // exhausted ARE account invites, so those still report immediately.
    if (!info || info.reason === 'not_found') return 'not_found';
    const why = { expired: 'This invite link has expired.',
                  revoked: 'This invite link has been withdrawn.',
                  exhausted: 'This invite link has already been used the maximum number of times.' }[info.reason] ||
                'That invite link is no longer valid.';
    showToast(why + ' Please ask the teaching team for a new one.', 6000);
    logQI('invite_link_rejected', { metadata: { reason: info.reason || 'unknown' } });
    return 'rejected';
  }

  try { sessionStorage.setItem(INVITE_KEY, token); } catch (_) {}
  logQI('invite_link_opened', { metadata: { label: info.label || null } });

  // Already signed in but stuck pending? Upgrade in place rather than making
  // them register a second account.
  if (currentLearner && !isLearnerVerified(currentLearner)) {
    await redeemInviteForCurrentLearner(token);
    return;
  }
  if (currentLearner) { showToast('You already have full access — no need for the invite link.', 4000); return; }

  showInviteBanner(info);
  setTimeout(() => { openLearnerLoginModal(); showLearnerRegister(); }, 400);
}

async function redeemInviteForCurrentLearner(token) {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/claim_invite`, {
      method: 'POST', headers,
      body: JSON.stringify({ p_token: token, p_email: currentLearner.email })
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const row = (await res.json())[0] || {};
    if (row.ok) {
      currentLearner.nhs_verified = true;
      setAuthSession('sst_learner', JSON.stringify(currentLearner));
      refreshPendingBanner();
      logQI('invite_link_redeemed', { metadata: { mode: 'upgrade' } });
      showToast('Your account has been approved — you now have full access.', 5000);
      // The JWT still carries nhs_verified:false until it is reissued, and RLS
      // reads the token, not the row. Sign back in to pick up the new claim.
      setTimeout(() => {
        showToast('Please sign in again to finish activating your access.', 6000);
        if (typeof doLearnerLogout === 'function') doLearnerLogout();
      }, 2500);
    } else {
      showToast('That invite link could not be applied to your account.', 5000);
    }
  } catch (e) {
    console.error('claim_invite failed', e);
    showToast('Could not apply the invite link. Please try again.', 4000);
  }
}

function showInviteBanner(info) {
  if (document.getElementById('inviteBanner')) return;
  const bar = document.createElement('div');
  bar.id = 'inviteBanner';
  bar.style.cssText = 'background:#e8f5e9;border-bottom:1px solid var(--nhs-green,#009639);color:#22543d;font-size:13px;padding:10px 16px;text-align:center;';
  const expires = info.expires_at ? new Date(info.expires_at) : null;
  const when = expires ? expires.toLocaleString('en-GB', { weekday:'short', hour:'2-digit', minute:'2-digit', day:'numeric', month:'short' }) : null;
  bar.innerHTML = '✅ <strong>Invite link accepted</strong> — you can register with a personal email and get full access straight away.' +
                  (when ? ' <span style="opacity:.75;">Valid until ' + when + '.</span>' : '');
  document.body.insertBefore(bar, document.body.firstChild);
}

// ── Learner Registration ──

async function doLearnerRegister() {
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim().toLowerCase();
  const personalEmail = document.getElementById('regPersonalEmail').value.trim().toLowerCase();
  const phone = document.getElementById('regPhone').value.trim();
  const grade = document.getElementById('regGrade').value;
  const placement = document.getElementById('regPlacement').value;
  const placementStart = document.getElementById('regPlacementStart').value;
  const placementEnd = document.getElementById('regPlacementEnd').value;
  const rotationBlock = document.getElementById('regRotationBlock').value;

  // Every field is mandatory except two deliberate cases:
  //  - Rotation block: its empty value MEANS "custom dates", and picking a
  //    block just auto-fills the two date fields — so the dates are required
  //    instead, which covers both routes.
  //  - Personal email: only required when the login email is an NHS address.
  //    New starters often have no @nhs.net account on day one, so demanding
  //    one blocked exactly the people we're onboarding. When someone registers
  //    with a personal address the "personal" field is redundant by definition.
  const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  const isNhsEmail = /@(nhs\.net|nbt\.nhs\.uk)$/.test(email);

  if (!name || !email || !phone || !grade || !placement || !placementStart || !placementEnd) {
    showToast('Please fill in all fields'); return;
  }
  if (!EMAIL_RE.test(email)) { showToast('Please enter a valid email address'); return; }
  if (isNhsEmail && !personalEmail) {
    showToast('Please add a personal email as well, so we can still reach you if NHS mail bounces', 4500); return;
  }
  if (personalEmail && !EMAIL_RE.test(personalEmail)) { showToast('Please enter a valid personal email'); return; }
  if (personalEmail && personalEmail === email) { showToast('Your personal email must be different from your main email'); return; }
  if (phone.replace(/\D/g, '').length < 10) { showToast('Please enter a valid mobile number'); return; }
  if (placementEnd < placementStart) { showToast('Placement end date must be after the start date'); return; }

  // Check for existing learner with same email (case-insensitive).
  // anon can't SELECT learners directly (RLS) — use SECURITY DEFINER RPC,
  // otherwise this guard silently passes and the INSERT fails on the unique
  // email constraint with a confusing generic "Registration failed".
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/lookup_feedback_learner`, {
      method: 'POST', headers, body: JSON.stringify({ email_val: email })
    });
    const existing = r.ok ? await r.json() : [];
    if (existing.length > 0) {
      showToast('An account with this email already exists. Please log in instead.', 4000);
      return;
    }
  } catch(_) { /* non-fatal: fall through, the insert still guards via unique constraint */ }

  // Generate 6-digit PIN
  const pin = String(Math.floor(100000 + Math.random() * 900000));

  try {
    // Register without password first, then set password server-side.
    // Uses the register_learner RPC, not a raw sbInsert: anon can INSERT
    // into learners under RLS, but sbInsert always asks for the row back
    // (Prefer: return=representation), which also needs a SELECT policy —
    // anon has none on learners (only authenticated does) — so a direct
    // insert fails with 42501 even though the insert itself is permitted.
    const regRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/register_learner`, {
      method: 'POST', headers,
      body: JSON.stringify({
        p_name: name, p_email: email, p_grade: grade, p_placement: placement,
        p_placement_start: placementStart || null,
        p_placement_end: placementEnd || null,
        p_rotation_block: rotationBlock || null,
        p_phone: phone, p_personal_email: personalEmail,
        // Ignored server-side for an NHS address, and a stale/expired token
        // degrades to an ordinary pending registration rather than an error.
        p_invite_token: getStoredInvite()
      })
    });
    if (!regRes.ok) {
      // The RPC raises readable, user-facing messages (duplicate name, bad
      // phone, personal email same as main). Show those verbatim rather than
      // a raw status + JSON blob.
      const errBody = await regRes.text();
      let msg = '';
      try { msg = (JSON.parse(errBody).message || '').trim(); } catch(_) {}
      throw new Error(msg || `Registration failed: ${regRes.status}${errBody ? ' — ' + errBody : ''}`);
    }
    const result = await regRes.json();
    // Prove the mailbox, then set the password server-side. The code is
    // also what verifies an NHS address now (register_learner no longer
    // trusts the domain on its own). If they back out here the account
    // exists without a password — signing in later offers setup again.
    const vt = await askEmailCode(email, 'learner');
    if (!vt) {
      showToast('Almost done — sign in with this email any time to confirm it and finish setting up.', 6000);
      return;
    }
    const setupRes = await callAuth({ action: 'setup', type: 'learner', email, password: pin, verification_token: vt });
    if (setupRes.access_token) setAuthToken(setupRes.access_token);
    currentLearner = { ...result[0], ...(setupRes.user || {}) };
    setAuthSession('sst_learner', JSON.stringify(currentLearner));
    setLearnerUI(true);
    // Contactability is a QI outcome in its own right: an unreachable learner
    // can't be reminded, chased for feedback, or sent a certificate. Record
    // WHETHER each channel was captured — never the number or address itself,
    // which is personal data and has no business sitting in an event log.
    logQI('learner_register', { metadata: {
      grade, placement, rotation_block: rotationBlock || null,
      has_phone: !!phone,
      has_personal_email: !!personalEmail,
      contact_channels: 1 + (phone ? 1 : 0) + (personalEmail ? 1 : 0)
    } });

    // Every account shows up in the Contacts directory: link to a matching
    // contact by email, or auto-create one, via a SECURITY DEFINER RPC
    // (anon can't INSERT into contacts directly — same return=representation
    // + RLS trap as register_learner; see migration_v3.12.51). F1s/F2s still
    // won't appear in the teacher picker/messaging views — those filter on
    // role text containing Consultant/Registrar/Fellow/ANP, and role here is
    // just the learner's grade, so junior grades fall out for free.
    try {
      const linkRes = await fetch(`${SUPABASE_URL}/rest/v1/rpc/link_or_create_contact_for_learner`, {
        method: 'POST', headers,
        body: JSON.stringify({
          p_learner_id: currentLearner.id, p_name: name, p_email: email,
          p_phone: phone, p_grade: grade, p_specialty: placement
        })
      });
      if (linkRes.ok) {
        const newContactId = await linkRes.json();
        if (newContactId) {
          currentLearner.contact_id = newContactId;
          setAuthSession('sst_learner', JSON.stringify(currentLearner));
        }
      }
    } catch(linkErr) { console.warn('Contact link skipped:', linkErr); }

    // Show PIN
    document.getElementById('learnerLoginForm').style.display = 'none';
    document.getElementById('learnerRegisterForm').style.display = 'none';
    document.getElementById('learnerPinDisplay').style.display = '';
    document.getElementById('generatedPin').textContent = pin;
    document.getElementById('learnerModalTitle').textContent = 'Registration Complete';

    // An account registered with a non-NHS address starts unverified: it can
    // see the timetable but RLS returns nothing from the personal-data tables
    // until an admin approves it. Say so plainly here rather than letting them
    // discover it as a mysteriously empty app.
    renderPendingNotice(currentLearner);
    // Burnt on success — stops a shared device carrying the token into a
    // second, unintended registration.
    if (currentLearner && currentLearner.nhs_verified) {
      try { sessionStorage.removeItem(INVITE_KEY); } catch (_) {}
      logQI('invite_link_redeemed', { metadata: { mode: 'register' } });
    }
  } catch(e) {
    console.error('Registration error:', e);
    logError('learner_register', e, { email });
    const msg = (e && e.message || '').trim();
    if (/learners_email_key|duplicate key/i.test(msg)) {
      // Unique index on email — not the name guard, which raises its own text.
      showToast('An account with this email already exists. Please login.');
    } else if (msg && !/^Registration failed:/.test(msg) && !msg.startsWith('{')) {
      // register_learner's own messages are written for the user; the name
      // guard's in particular tells them which account to use instead.
      showToast(msg, 9000);
    } else {
      showToast('Registration failed. Please try again.');
    }
  }
}

function doLearnerLogout() {
  if (currentLearner) logQI('learner_logout');
  currentLearner = null;
  setAuthToken(null);
  clearAuthSession('sst_learner');
  setLearnerUI(false);
  updateSessionsTabLabel();
  if (currentView === 'dashboard') switchView('list');
  showToast('Learner logged out');
}

function setLearnerUI(loggedIn) {
  document.body.classList.toggle('is-learner', loggedIn);
  updateHeaderButtons();
  // Update sessions tab label
  updateSessionsTabLabel();
  try { refreshPendingBanner(); } catch(_) {}
}

function checkLearnerSession() {
  const stored = getAuthSession('sst_learner');
  if (stored && !authTokenIsLive()) { clearAuthSession('sst_learner'); noticeSessionExpired(); return; }
  if (stored) {
    try {
      currentLearner = JSON.parse(stored);
      setLearnerUI(true);
      updateSessionsTabLabel();
    } catch(e) { clearAuthSession('sst_learner'); }
  }
}

function handleLearnerURLParams() {
  const params = new URLSearchParams(window.location.search);
  const attendId = params.get('attend') || window._pendingAttend;
  const feedbackId = params.get('feedback') || window._pendingFeedback;
  // Clear stored params
  delete window._pendingAttend;
  delete window._pendingFeedback;
  if (attendId && currentLearner) {
    markSelfAttendance(parseInt(attendId));
  }
  if (feedbackId && currentLearner) {
    openFeedbackModal(parseInt(feedbackId));
  }
}

// ── Teacher Auth ──

function openTeacherLoginModal() {
  showTeacherLoginForm();
  openModal('teacherLoginModal');
  initPasskeyUI();
}

function showTeacherLoginForm() {
  document.getElementById('teacherLoginForm').style.display = '';
  document.getElementById('teacherSetupForm').style.display = 'none';
  document.getElementById('teacherModalTitle').textContent = 'Teacher Login';
}

function showTeacherSetup() {
  document.getElementById('teacherLoginForm').style.display = 'none';
  document.getElementById('teacherSetupForm').style.display = '';
  document.getElementById('teacherModalTitle').textContent = 'Set Up Teacher Account';
}

async function doTeacherLogin() {
  const email = document.getElementById('teacherEmail').value.trim().toLowerCase();
  const pin = document.getElementById('teacherPin').value.trim();
  if (!email || !pin) { showToast('Please enter email and password'); return; }
  try {
    const result = await callAuth({ action: 'login', type: 'teacher', email, password: pin });
    if (result.needs_setup) { showToast('Account not set up yet. Please use "Set up your account" first.'); return; }
    if (result.access_token) setAuthToken(result.access_token);
    const teacher = result.user;
    currentTeacher = teacher;
    setAuthSession('sst_teacher', JSON.stringify(teacher));
    closeModal('teacherLoginModal');
    if (redirectAfterAuth()) return;
    logQI('teacher_login', { metadata: { specialty: teacher.specialty || null } });
    await linkTeacherToLearner();
    updateHeaderButtons();
    showToast(`Welcome, ${teacher.name}!`);
    switchView('teacherDash');
    if (!ensureTeacherMobile()) setTimeout(maybeOfferPasskey, 1200);
  } catch(e) { console.error('Teacher login failed:', e); showToast(e.message || 'Login failed'); }
}

async function doTeacherSetup() {
  const email = document.getElementById('teacherSetupEmail').value.trim().toLowerCase();
  const pin = document.getElementById('teacherSetupPin').value.trim();
  const pinConfirm = document.getElementById('teacherSetupPinConfirm').value.trim();
  const mobile = document.getElementById('teacherSetupMobile').value.trim();
  if (!email || !pin || !mobile) { showToast('Please fill all fields'); return; }
  if (!isUkMobile(mobile)) { showToast('Please enter a valid UK mobile number'); return; }
  if (pin !== pinConfirm) { showToast('Passwords do not match'); return; }
  if (pin.length < 4) { showToast('Password must be at least 4 characters'); return; }
  try {
    const vt = await askEmailCode(email, 'teacher');
    if (!vt) return;
    const result = await callAuth({ action: 'setup', type: 'teacher', email, password: pin, verification_token: vt });
    if (result.access_token) setAuthToken(result.access_token);
    const teacher = result.user;
    try { teacher.phone = await rpcSetMyMobile(mobile); }
    catch(e) { logError('teacher_mobile_save', e); }  // login prompt catches it next time
    currentTeacher = teacher;
    setAuthSession('sst_teacher', JSON.stringify(teacher));
    closeModal('teacherLoginModal');
    if (redirectAfterAuth()) return;
    logQI('teacher_setup', { metadata: { specialty: teacher.specialty || null } });
    await linkTeacherToLearner();
    updateHeaderButtons();
    showToast(`Account set up! Welcome, ${teacher.name}!`);
    switchView('teacherDash');
    ensureTeacherMobile();
  } catch(e) { console.error('Teacher setup failed:', e); showToast(e.message || 'Setup failed'); }
}

// ── Teacher mobile (v3.12.62) — mandatory, used for SMS chasing only ──
function isUkMobile(v) {
  const d = (v || '').replace(/\D/g, '');
  return /^(?:07\d{9}|447\d{9}|00447\d{9}|4407\d{9}|7\d{9})$/.test(d);
}

async function rpcSetMyMobile(phone) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/set_my_mobile`, {
    method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_phone: phone })
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error((data && data.message) || 'Could not save mobile');
  return data;
}

// Teacher logins only (admins/learners use other tables). Returns true if it
// had to ask, so callers can hold back other pop-ups.
// Only a real TEACHER login. Every learner also has an auto-created contacts
// row (address book), and linkLearnerToTeacher() puts it in currentTeacher —
// so on reload a learner-only login used to get this un-closable modal, whose
// save then failed (set_my_mobile needs a teacher JWT). Arabella, 14 Oct 2026.
function _jwtLoginType() {
  try {
    const t = getAuthSession('sst_token');
    return JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).login_type || null;
  } catch(e) { return null; }
}

function ensureTeacherMobile() {
  if (isDemoMode || !currentTeacher || isAdmin) return false;
  if (_jwtLoginType() !== 'teacher') return false;
  if ((currentTeacher.phone || '').replace(/\D/g, '').length >= 10) return false;
  document.getElementById('teacherMobileInput').value = '';
  openModal('teacherMobileModal');
  return true;
}

async function saveTeacherMobile() {
  const v = document.getElementById('teacherMobileInput').value.trim();
  if (!isUkMobile(v)) { showToast('Please enter a valid UK mobile number'); return; }
  try {
    currentTeacher.phone = await rpcSetMyMobile(v);
    setAuthSession('sst_teacher', JSON.stringify(currentTeacher));
    closeModal('teacherMobileModal');
    showToast('Mobile saved, thank you');
    logInteraction('teacher_mobile_added');
  } catch(e) {
    logError('teacher_mobile_save', e);
    showToast(e.message || 'Could not save mobile');
  }
}

async function linkTeacherToLearner() {
  if (!currentTeacher) return;
  const email = currentTeacher.email.toLowerCase();
  try {
    const data = await sbGet('learners', `email=ilike.${encodeURIComponent(email)}&select=${LEARNER_FIELDS}`);
    if (data.length > 0) {
      currentLearner = data[0];
      setAuthSession('sst_learner', JSON.stringify(currentLearner));
      document.body.classList.add('is-learner');
    }
  } catch(e) { console.warn('Could not link teacher to learner:', e); }
}

async function linkLearnerToTeacher() {
  if (!currentLearner) return;
  const email = currentLearner.email.toLowerCase();
  try {
    const data = await sbGet('contacts', `email=ilike.${encodeURIComponent(email)}&select=${CONTACT_FIELDS}`);
    if (data.length > 0) {
      currentTeacher = data[0];
      setAuthSession('sst_teacher', JSON.stringify(data[0]));
    }
  } catch(e) { console.warn('Could not link learner to teacher:', e); }
}

function doTeacherLogout() {
  if (currentTeacher) logQI('teacher_logout');
  currentTeacher = null;
  currentLearner = null;
  setAuthToken(null);
  clearAuthSession('sst_teacher');
  clearAuthSession('sst_learner');
  document.body.classList.remove('is-learner');
  updateHeaderButtons();
  if (currentView === 'teacherDash') switchView('list');
  showToast('Logged out');
}

function checkTeacherSession() {
  const stored = getAuthSession('sst_teacher');
  if (stored && !authTokenIsLive()) { clearAuthSession('sst_teacher'); noticeSessionExpired(); return; }
  if (stored) {
    try {
      currentTeacher = JSON.parse(stored);
      updateHeaderButtons();
      setTimeout(ensureTeacherMobile, 800);
    } catch(e) { clearAuthSession('sst_teacher'); }
  }
}

function isManager() {
  if (isAdmin) return true;
  if (currentTeacher && currentTeacher.is_manager) return true;
  if (currentTeacher && MANAGERS.includes(currentTeacher.email.toLowerCase())) return true;
  return false;
}

function isTeacherForSession(sessionId) {
  if (!currentTeacher) return false;
  const ev = events.find(e => e.id === sessionId);
  if (!ev) return false;
  return ev.teacherEmail && ev.teacherEmail.toLowerCase() === currentTeacher.email.toLowerCase();
}

function canMarkAttendance(sessionId) {
  if (isAdmin) return true;
  if (isManager()) return true;
  if (isTeacherForSession(sessionId)) return true;
  return false;
}

// ===================== PASSKEYS — Face ID / Touch ID =====================
// ADDITIVE to password login. Every function here fails soft: if anything
// goes wrong (unsupported browser, cancelled prompt, network, expired
// challenge) we surface a message and the password form is still sitting
// right there. Nothing in here can lock anyone out.
//
// Backend: `passkey` Edge Function. Its auth_verify mints a token with the
// same claims as `authenticate`, so downstream state is identical whether
// you signed in with a password or a face.
//
// RP ID is teachsurgerysmh.github.io. Moving to a custom domain would
// invalidate every enrolled passkey — see database/edge-function-passkey.ts.

const PASSKEY_FN = SUPABASE_URL + '/functions/v1/passkey';

function passkeySupported() {
  return !!(window.PublicKeyCredential && navigator.credentials &&
            navigator.credentials.create && navigator.credentials.get);
}

// True only where there's a built-in biometric authenticator (Face ID,
// Touch ID, Windows Hello). Used to decide whether to show the buttons at
// all, so we never advertise something the device can't do.
async function passkeyPlatformAvailable() {
  try {
    if (!passkeySupported()) return false;
    if (!PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable) return false;
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch (e) { return false; }
}

function _pkB64uToBuf(s) {
  s = String(s).replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
function _pkBufToB64u(buf) {
  const b = new Uint8Array(buf);
  let s = '';
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function _pkDeviceLabel() {
  const ua = navigator.userAgent || '';
  if (/iPhone/.test(ua)) return 'iPhone';
  if (/iPad/.test(ua)) return 'iPad';
  if (/Macintosh/.test(ua)) return 'Mac';
  if (/Android/.test(ua)) return 'Android';
  if (/Windows/.test(ua)) return 'Windows';
  return 'Passkey';
}

function _pkCloseModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('show');
}

async function callPasskey(body, useAuth) {
  const tok = useAuth ? getAuthSession('sst_token') : null;
  const res = await fetch(PASSKEY_FN, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': SUPABASE_KEY,
      'Authorization': 'Bearer ' + (tok || SUPABASE_KEY)
    },
    body: JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Passkey request failed');
  return data;
}

// Mirrors the tail of doLearnerLogin / doTeacherLogin exactly — same state,
// same session keys, same QI events — so the rest of the app can't tell
// which method was used.
async function _applyPasskeySession(result) {
  if (result.access_token) setAuthToken(result.access_token);
  if (result.login_type === 'teacher') {
    currentTeacher = result.user;
    setAuthSession('sst_teacher', JSON.stringify(currentTeacher));
    _pkCloseModal('teacherLoginModal');
    _pkCloseModal('learnerLoginModal');
    if (redirectAfterAuth()) return;
    logQI('teacher_login', { metadata: { specialty: currentTeacher.specialty || null, method: 'passkey' } });
    await linkTeacherToLearner();
    updateHeaderButtons();
    showToast('Welcome, ' + currentTeacher.name + '!');
    switchView('teacherDash');
  } else {
    currentLearner = result.user;
    setAuthSession('sst_learner', JSON.stringify(currentLearner));
    setLearnerUI(true);
    _pkCloseModal('learnerLoginModal');
    _pkCloseModal('teacherLoginModal');
    if (redirectAfterAuth()) return;
    logQI('learner_login', { metadata: { grade: currentLearner.grade, placement: currentLearner.placement, method: 'passkey' } });
    await linkLearnerToTeacher();
    showToast('Welcome, ' + currentLearner.name + '!');
    updateHeaderButtons();
    handleLearnerURLParams();
  }
}

// Only one WebAuthn ceremony can be in flight per page at a time. The
// conditional (autofill) request from initPasskeyUI() runs silently in the
// background and stays pending until the user picks a suggestion — if a
// manual login click or enrolPasskey() then starts a second ceremony, the
// browser throws "A request is already pending." So every entry point calls
// _pkAbortConditional() first to cancel any outstanding background request.
let _pkConditionalAbort = null;
function _pkAbortConditional() {
  if (_pkConditionalAbort) {
    try { _pkConditionalAbort.abort(); } catch (_) {}
    _pkConditionalAbort = null;
  }
}

// email is optional. Omit it and the browser offers whatever passkey it
// holds for this site — no typing at all. mediation 'conditional' drives
// the iOS autofill-style suggestion above the keyboard.
async function doPasskeyLogin(email, mediation) {
  if (mediation !== 'conditional') _pkAbortConditional();
  const options = await callPasskey({ action: 'auth_options', email: email || '' }, false);
  const pk = Object.assign({}, options);
  pk.challenge = _pkB64uToBuf(options.challenge);
  if (options.allowCredentials && options.allowCredentials.length) {
    pk.allowCredentials = options.allowCredentials.map(c => Object.assign({}, c, { id: _pkB64uToBuf(c.id) }));
  } else {
    delete pk.allowCredentials;
  }
  const getOpts = { publicKey: pk };
  if (mediation) {
    getOpts.mediation = mediation;
    _pkConditionalAbort = new AbortController();
    getOpts.signal = _pkConditionalAbort.signal;
  }
  let a;
  try {
    a = await navigator.credentials.get(getOpts);
  } finally {
    if (mediation) _pkConditionalAbort = null;
  }
  if (!a) return false;
  const payload = {
    id: a.id,
    rawId: _pkBufToB64u(a.rawId),
    type: a.type,
    clientExtensionResults: a.getClientExtensionResults ? a.getClientExtensionResults() : {},
    response: {
      clientDataJSON: _pkBufToB64u(a.response.clientDataJSON),
      authenticatorData: _pkBufToB64u(a.response.authenticatorData),
      signature: _pkBufToB64u(a.response.signature),
      userHandle: a.response.userHandle ? _pkBufToB64u(a.response.userHandle) : undefined
    }
  };
  const result = await callPasskey({ action: 'auth_verify', response: payload }, false);
  await _applyPasskeySession(result);
  return true;
}

async function passkeyLoginClick(kind) {
  const emailEl = document.getElementById(kind === 'teacher' ? 'teacherEmail' : 'learnerEmail');
  const email = (emailEl && emailEl.value.trim().toLowerCase()) || '';
  try {
    await doPasskeyLogin(email);
  } catch (e) {
    // NotAllowedError = user dismissed the sheet. Not an error worth shouting about.
    if (e && (e.name === 'NotAllowedError' || e.name === 'AbortError')) return;
    console.error('Passkey login failed:', e);
    showToast(e.message || 'Passkey sign-in failed — use your password');
    try { logError('passkey_login_failed', { message: String(e && e.message || e) }); } catch (_) {}
  }
}

// Enrol the current device. Requires an existing signed-in session — you
// add a passkey to an account you've already proved you own.
async function enrolPasskey(silent) {
  try {
    _pkAbortConditional();
    if (!(await passkeyPlatformAvailable())) {
      if (!silent) showToast('This device does not support Face ID / Touch ID sign-in');
      return false;
    }
    const who = currentTeacher || currentLearner || {};
    const label = _pkDeviceLabel();
    const options = await callPasskey({
      action: 'register_options', display_name: who.name || '', device_label: label
    }, true);
    options.challenge = _pkB64uToBuf(options.challenge);
    options.user.id = _pkB64uToBuf(options.user.id);
    if (options.excludeCredentials && options.excludeCredentials.length) {
      options.excludeCredentials = options.excludeCredentials.map(
        c => Object.assign({}, c, { id: _pkB64uToBuf(c.id) }));
    } else {
      delete options.excludeCredentials;
    }
    const cred = await navigator.credentials.create({ publicKey: options });
    if (!cred) return false;
    const payload = {
      id: cred.id,
      rawId: _pkBufToB64u(cred.rawId),
      type: cred.type,
      clientExtensionResults: cred.getClientExtensionResults ? cred.getClientExtensionResults() : {},
      response: {
        clientDataJSON: _pkBufToB64u(cred.response.clientDataJSON),
        attestationObject: _pkBufToB64u(cred.response.attestationObject),
        transports: cred.response.getTransports ? cred.response.getTransports() : undefined
      }
    };
    await callPasskey({ action: 'register_verify', response: payload, device_label: label }, true);
    showToast('Face ID sign-in is set up on this ' + label + ' 🎉');
    try { logQI('passkey_enrolled', { metadata: { device: label } }); } catch (_) {}
    return true;
  } catch (e) {
    if (e && (e.name === 'NotAllowedError' || e.name === 'AbortError')) return false;
    console.error('Passkey enrol failed:', e);
    if (!silent) showToast(e.message || 'Could not set up Face ID sign-in');
    try { logError('passkey_enrol_failed', { message: String(e && e.message || e) }); } catch (_) {}
    return false;
  }
}

// Adds the "Sign in with Face ID" button to both login modals, and starts
// the iOS autofill-style passkey suggestion if the browser supports it.
async function initPasskeyUI() {
  if (!(await passkeyPlatformAvailable())) return;
  [['learnerPasskeyRow', 'learner'], ['teacherPasskeyRow', 'teacher']].forEach(pair => {
    const row = document.getElementById(pair[0]);
    if (!row || row.dataset.pkReady) return;
    row.dataset.pkReady = '1';
    row.style.display = '';
    row.innerHTML =
      '<button type="button" class="btn btn-outline" style="width:100%;" onclick="passkeyLoginClick(\'' + pair[1] + '\')">' +
      'Sign in with Face ID / Touch ID</button>' +
      '<div style="text-align:center;font-size:12px;color:var(--nhs-grey);margin-top:6px;">' +
      'Set one up after signing in with your password once.</div>';
  });
  // Conditional mediation: the passkey appears as an autofill suggestion on
  // the email field. Silently unsupported on older browsers.
  try {
    if (PublicKeyCredential.isConditionalMediationAvailable &&
        await PublicKeyCredential.isConditionalMediationAvailable()) {
      doPasskeyLogin('', 'conditional').catch(() => {});
    }
  } catch (e) { /* no conditional UI here */ }
}

// Offered once, after a successful password login, when the account has no
// passkey yet. Deliberately a real prompt rather than a toast, because a
// toast can't carry a button.
async function maybeOfferPasskey() {
  try {
    if (!(await passkeyPlatformAvailable())) return;
    if (localStorage.getItem('sst_pk_declined') === '1') return;
    const who = currentTeacher || currentLearner;
    if (!who || !who.email) return;
    const { has } = await callPasskey({ action: 'has_passkeys', email: who.email }, false);
    if (has) return;
    _showPasskeyOffer(_pkDeviceLabel());
  } catch (e) { /* never block login on this */ }
}

function _showPasskeyOffer(label) {
  if (document.getElementById('pkOffer')) return;
  const d = document.createElement('div');
  d.id = 'pkOffer';
  d.style.cssText = 'position:fixed;inset:0;z-index:4000;background:rgba(0,24,60,.55);display:flex;align-items:center;justify-content:center;padding:20px;';
  d.innerHTML =
    '<div style="background:#fff;border-radius:12px;max-width:380px;width:100%;padding:24px;text-align:center;font-family:inherit;">' +
    '<div style="font-size:34px;line-height:1;margin-bottom:10px;">🔐</div>' +
    '<h3 style="margin:0 0 8px;color:var(--nhs-dark-blue);">Skip the password next time?</h3>' +
    '<p style="margin:0 0 18px;font-size:14px;line-height:1.5;color:var(--nhs-grey);">' +
    'Use Face ID or Touch ID on this ' + label + ' to sign in. Your password still works as a backup.</p>' +
    '<button class="btn btn-green" style="width:100%;" id="pkOfferYes">Set up Face ID</button>' +
    '<button class="btn btn-outline" style="width:100%;margin-top:8px;color:var(--nhs-grey);border-color:var(--nhs-pale-grey);" id="pkOfferNo">Not now</button>' +
    '</div>';
  document.body.appendChild(d);
  document.getElementById('pkOfferYes').onclick = async () => {
    d.remove();
    await enrolPasskey(false);
  };
  document.getElementById('pkOfferNo').onclick = () => {
    try { localStorage.setItem('sst_pk_declined', '1'); } catch (e) {}
    d.remove();
  };
}
