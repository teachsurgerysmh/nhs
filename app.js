// Southmead Surgical Teaching — app.js
// Demo system, keyboard shortcuts, init & push notifications

// ===================== DEMO FETCH INTERCEPTOR =====================
const _originalFetch = window.fetch;
window.fetch = function(url, options) {
  if (isDemoMode && typeof url === 'string' && url.includes('/functions/v1/')) {
    const fn = url.split('/functions/v1/')[1];
    showDemoToast(`API call to "${fn}"`);
    return Promise.resolve(new Response(JSON.stringify({ ok: true, demo: true, message: 'Simulated in demo mode' }), {
      status: 200, headers: { 'Content-Type': 'application/json' }
    }));
  }
  return _originalFetch.apply(this, arguments);
};

// ===================== DEMO TOUR =====================
let demoTourCurrentStep = 0;
const demoTourSteps = [
  {
    title: 'Welcome to Demo Mode!',
    text: 'This guided tour will walk you through every feature of the admin panel. All actions are simulated — nothing will change your real data. Let\'s explore!',
    target: null
  },
  {
    title: 'Admin Dashboard',
    text: 'This is your command centre. The Action Cards show items needing attention — pending requests, sessions without teachers, unreviewed approvals. Click any card to jump straight to that view.',
    target: '.action-centre'
  },
  {
    title: 'Quick Actions',
    text: 'One-click access to your most common tasks: add sessions, send reminders, export data. Everything you need without navigating through tabs.',
    target: '.quick-actions'
  },
  {
    title: 'Navigation Tabs',
    text: 'The main tabs give you quick access to Sessions, Calendar, Drafts, and Contacts. Click "More" to find additional views like Feedback, Approvals, Requests, and Attendance.',
    target: '.nav-bar'
  },
  {
    title: 'Session Cards',
    text: 'Each card shows a teaching session with its date, topic, teacher, room, and status. The coloured left border indicates status: blue = upcoming, green = completed, orange = TBD, red = cancelled. Click any card to see full details.',
    target: '.event-card'
  },
  {
    title: 'Create a New Session',
    text: 'Click the "+ Add Session" button to create a new teaching session. You can set the date, topic, teacher, room, and more. In demo mode, the session won\'t actually be saved.',
    target: '#addSessionBtn',
    action: null
  },
  {
    title: 'Search & Filters',
    text: 'Use the search box to find sessions by topic or teacher name. The filter chips let you quickly show only Upcoming, Completed, TBD, or Cancelled sessions. The month dropdown narrows results by date.',
    target: '.filters-bar'
  },
  {
    title: 'Export CSV',
    text: 'Click "Export CSV" to download all session data as a spreadsheet. Useful for reports and record-keeping. In demo mode this still works — try it!',
    target: null,
    findButton: 'Export CSV'
  },
  {
    title: 'Bulk Remind',
    text: 'Send email reminders to all teachers with upcoming sessions in one click. The system composes personalised emails with session details and confirm/decline links.',
    target: null,
    findButton: 'Bulk Remind'
  },
  {
    title: 'WhatsApp Messaging',
    text: 'Send WhatsApp messages to teachers via wa.me links. Click the green "WhatsApp" button to open the bulk messaging panel, or use the WhatsApp button inside any session detail.',
    target: null,
    findButton: 'WhatsApp'
  },
  {
    title: 'Calendar View',
    text: 'Switch to Calendar view to see sessions laid out by month. Click any date to see its sessions. Great for spotting gaps in the schedule!',
    target: '.nav-tab[data-view="calendar"]',
    action: () => switchView('calendar')
  },
  {
    title: 'Drafts & Planning',
    text: 'The Drafts tab shows sessions that aren\'t published yet. Use this to plan ahead — draft sessions are invisible to learners until you publish them.',
    target: '.nav-tab[data-view="drafts"]',
    action: () => switchView('drafts')
  },
  {
    title: 'Topic Ideas Bank',
    text: 'Collect and manage teaching topic suggestions here. Great for planning future sessions based on learner interests and curriculum needs.',
    target: '.nav-tab[data-view="ideas"]',
    action: () => switchView('ideas')
  },
  {
    title: 'Session Requests',
    text: 'Learners and staff can request specific teaching sessions using the public form. Requests appear here for you to review and convert into actual sessions.',
    target: '.nav-tab[data-view="requests"]',
    action: () => switchView('requests')
  },
  {
    title: 'Contacts Directory',
    text: 'Manage your teacher contacts here — add emails, phone numbers, and specialties. These are used for email reminders, WhatsApp messages, and the teacher picker when creating sessions.',
    target: '.nav-tab[data-view="contacts"]',
    action: () => switchView('contacts')
  },
  {
    title: 'Feedback Collection',
    text: 'View feedback submitted by learners after sessions. Each response includes ratings and free-text comments. Use this to track teaching quality and identify areas for improvement.',
    target: '.nav-tab[data-view="feedback"]',
    action: () => switchView('feedback')
  },
  {
    title: 'Approvals Queue',
    text: 'When teachers confirm or decline via email links, their responses show up here. You can quickly approve or reassign sessions from this view.',
    target: '.nav-tab[data-view="approvals"]',
    action: () => switchView('approvals')
  },
  {
    title: 'Attendance Chart',
    text: 'Visual analytics showing attendance trends over time. See which sessions are most popular and track learner engagement across the rotation.',
    target: '.nav-tab[data-view="attendanceChart"]',
    action: () => switchView('attendanceChart')
  },
  {
    title: 'Learner View Toggle',
    text: 'Click "Learner View" to see exactly what learners see — the public-facing version with no admin controls. Useful for checking how things look before publishing.',
    target: '#viewToggleBtn'
  },
  {
    title: 'Tour Complete!',
    text: 'You\'ve seen all the main features! Remember: in demo mode, you can click anything and try every feature without affecting real data. Explore at your own pace. Click "Exit Demo" in the orange banner when you\'re done.',
    target: null,
    action: () => switchView('list')
  }
];

function startDemoTour() {
  demoTourCurrentStep = 0;
  document.getElementById('resumeTourBtn').style.display = 'none';
  showDemoTourStep();
}

function resumeDemoTour() {
  // Resume from where user left off
  document.getElementById('resumeTourBtn').style.display = 'none';
  showDemoTourStep();
}

function showDemoTourStep() {
  const overlay = document.getElementById('demoTourOverlay');
  const spotlight = document.getElementById('demoTourSpotlight');
  const card = document.getElementById('demoTourCard');
  const stepNum = document.getElementById('demoTourStep');
  const title = document.getElementById('demoTourTitle');
  const text = document.getElementById('demoTourText');
  const dotsContainer = document.getElementById('demoTourDots');
  const nextBtn = document.getElementById('demoTourNext');

  const step = demoTourSteps[demoTourCurrentStep];
  overlay.style.display = 'block';
  stepNum.textContent = demoTourCurrentStep + 1;
  title.textContent = step.title;
  text.textContent = step.text;

  // Update dots — show groups of 5 around current step for compactness
  const total = demoTourSteps.length;
  dotsContainer.innerHTML = `<span style="font-size:11px;color:#768692;">${demoTourCurrentStep + 1} / ${total}</span>`;

  // Last step button text
  nextBtn.textContent = demoTourCurrentStep === demoTourSteps.length - 1 ? 'Finish' : 'Next →';

  // Find target element
  let targetEl = null;
  if (step.target) {
    targetEl = document.querySelector(step.target);
  } else if (step.findButton) {
    document.querySelectorAll('.btn, button').forEach(btn => {
      if (btn.textContent.trim() === step.findButton || btn.textContent.trim().includes(step.findButton)) {
        targetEl = btn;
      }
    });
  }

  // Position spotlight and card — use getBoundingClientRect which is viewport-relative
  if (targetEl) {
    const rect = targetEl.getBoundingClientRect();
    const pad = 8;
    spotlight.style.display = 'block';
    // Use fixed positioning (overlay is fixed), so use viewport coords directly
    spotlight.style.left = (rect.left - pad) + 'px';
    spotlight.style.top = (rect.top - pad) + 'px';
    spotlight.style.width = (rect.width + pad * 2) + 'px';
    spotlight.style.height = (rect.height + pad * 2) + 'px';

    // Position card below or above the target
    const cardWidth = 380;
    let cardLeft = Math.min(rect.left, window.innerWidth - cardWidth - 20);
    cardLeft = Math.max(10, cardLeft);
    let cardTop = rect.bottom + pad + 12;
    if (rect.bottom + 250 > window.innerHeight) {
      cardTop = rect.top - 250;
    }
    card.style.left = cardLeft + 'px';
    card.style.top = cardTop + 'px';
    card.style.transform = 'none';
  } else {
    // Center the card, hide spotlight
    spotlight.style.display = 'none';
    card.style.left = '50%';
    card.style.top = '50%';
    card.style.transform = 'translate(-50%, -50%)';
  }
}

function nextDemoTourStep() {
  const step = demoTourSteps[demoTourCurrentStep];
  // Execute action if any
  if (step.action) {
    try { step.action(); } catch(e) { console.warn('Tour action error:', e); }
  }

  demoTourCurrentStep++;
  if (demoTourCurrentStep >= demoTourSteps.length) {
    endDemoTour(true);
    return;
  }

  // Small delay if there's a view switch to let it render
  const nextStep = demoTourSteps[demoTourCurrentStep];
  if (nextStep.action || step.action) {
    setTimeout(showDemoTourStep, 300);
  } else {
    showDemoTourStep();
  }
}

function endDemoTour(completed) {
  document.getElementById('demoTourOverlay').style.display = 'none';
  if (completed) {
    demoTourCurrentStep = 0;
    document.getElementById('resumeTourBtn').style.display = 'none';
    switchView('list');
    showToast('Tour complete! Explore freely — all changes are simulated.', 4000);
  } else {
    // Skipped mid-tour — show resume button
    document.getElementById('resumeTourBtn').style.display = 'inline-block';
    showToast('Tour paused. Click "Resume Tour" to continue.', 3000);
  }
}

// ===================== KEYBOARD =====================
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') document.querySelectorAll('.modal-overlay.show:not(#teacherMobileModal)').forEach(m => m.classList.remove('show'));
  if (e.key === 'Enter' && document.getElementById('loginModal').classList.contains('show')) doLogin();
});

// ===================== INIT =====================
async function init() {
  // Dynamically set nav-bar sticky position based on header height
  function updateNavBarPosition() {
    const header = document.querySelector('.header');
    const navBar = document.querySelector('.nav-bar');
    if (header && navBar) {
      navBar.style.top = header.offsetHeight + 'px';
    }
  }
  updateNavBarPosition();
  window.addEventListener('resize', updateNavBarPosition);

  checkSession();
  checkLearnerSession();
  checkTeacherSession();

  // Sign-in handoff from a gated static page (e.g. induction.html):
  // ?openLogin=learner|teacher&return=<page> — open the right login modal,
  // then redirect back once login succeeds (see doLearnerLogin/doTeacherLogin etc.)
  const RETURNABLE_PAGES = ['induction.html'];
  const handoffParams = new URLSearchParams(window.location.search);
  const openLoginType = handoffParams.get('openLogin');
  const returnTo = handoffParams.get('return');
  if (openLoginType && returnTo && RETURNABLE_PAGES.includes(returnTo)) {
    window.history.replaceState({}, document.title, window.location.pathname);
    if ((openLoginType === 'learner' && currentLearner) || (openLoginType === 'teacher' && currentTeacher)) {
      window.location.replace(returnTo);
      return;
    }
    sessionStorage.setItem('sst_return_to', returnTo);
    sessionStorage.setItem('sst_return_to_ts', String(Date.now()));
    setTimeout(() => { openLoginType === 'teacher' ? openTeacherLoginModal() : openLearnerLoginModal(); }, 300);
  }

  // ?setup=<token> — pre-created account setting its first password. Checked
  // before ?invite because someone who already has an account has no use for
  // an invite link, and both could in principle be present.
  const inSetup = await handleSetupLink();

  // ?invite= is used by TWO different flows: account invites (below) and
  // personalised survey invitations. handleInviteLink() strips the parameter
  // from the URL before we get a chance to read it again, so grab it first.
  const rawInvite = new URLSearchParams(window.location.search).get('invite');

  // ?invite=<token> — time-limited link letting someone without an NHS account
  // register as verified. Handled before the main render so the banner is up
  // by the time the page is interactive.
  let inviteOutcome = null;
  if (!inSetup) inviteOutcome = await handleInviteLink();

  await Promise.all([loadEvents(), fetchBankHolidays()]);
  renderAll();
  updateSessionsTabLabel();
  setupRegEmailAutopopulate();
  // Render survey homepage card
  const surveyCardContainer = document.getElementById('surveyCardContainer');
  if (surveyCardContainer) surveyCardContainer.innerHTML = renderSurveyCard();
  // Handle survey URL params (public survey or email one-click)
  const params = new URLSearchParams(window.location.search);

  // ?report=bug|grievance|feature|feedback — opens the report form directly.
  // This is what the QR codes on the ward posters point at. It deliberately
  // does NOT require a login: the single most likely reason someone scans that
  // poster is that they cannot get in, and a form that demands the thing you
  // are stuck on is no use. Anon INSERT on site_feedback is already allowed.
  const reportType = params.get('report');
  if (reportType) {
    window.history.replaceState({}, document.title, window.location.pathname);
    setTimeout(() => {
      const allowed = ['bug', 'grievance', 'feature', 'feedback'];
      const t = allowed.includes(reportType) ? reportType : 'bug';
      openSiteFeedbackModal();
      const sel = document.getElementById('siteFbType');
      if (sel) { sel.value = t; updateSiteFbPlaceholder(); }
      logQI('page_view', { metadata: { view: 'report_' + t, source: 'poster_qr' } });
    }, 400);
  }
  // Email one-click survey answer: ?survey_answer=1&form=X&q=Y&a=Z&token=T
  const hasSurveyEmail = await handleSurveyEmailClick();
  if (hasSurveyEmail) {
    window.history.replaceState({}, document.title, window.location.pathname);
    return;
  }
  // Personalised survey invite: ?invite=X
  // The invite token identifies who was ASKED, never what they answered — the
  // respondent token written to survey_responses stays random and unlinked.
  // It exists so reminders can skip people who have already replied.
  //
  // Reached only when the account-invite lookup above did not recognise the
  // token ('not_found'), because the two flows share the parameter. If this
  // lookup misses too, THEN we report the failure — that is the point at which
  // we know it is neither kind of invite.
  const surveyInvite = params.get('invite') || (inviteOutcome === 'not_found' ? rawInvite : null);
  if (surveyInvite) {
    window.history.replaceState({}, document.title, window.location.pathname);
    const handled = await openSurveyFromInvite(surveyInvite);
    if (handled) return;
    if (inviteOutcome === 'not_found') {
      showToast('That invite link is not recognised. Please ask the teaching team for a new one.', 6000);
      logQI('invite_link_rejected', { metadata: { reason: 'not_found' } });
    }
  }
  // Direct survey link: ?view=survey&type=X
  if (params.get('view') === 'survey' && params.get('type')) {
    const surveyToken = params.get('token') || null;
    window.history.replaceState({}, document.title, window.location.pathname);
    openSurvey(params.get('type'), surveyToken);
    return;
  }
  // Direct link to the LEARNER dashboard — feedback buttons AND the Generate
  // Certificate button both live there. The feedback/certificate QRs use this
  // so a scan always lands on the learner view, not a teacher/admin's default
  // dashboard. If they're not signed in as a learner, prompt learner login and
  // return here afterwards.
  // Direct link to REGISTRATION (WhatsApp group etc.): ?view=register[&src=whatsapp]
  if (params.get('view') === 'register') {
    window.history.replaceState({}, document.title, window.location.pathname);
    if (currentLearner) {
      showToast('You already have an account and are signed in.', 4000);
    } else {
      setTimeout(() => {
        if (typeof openLearnerLoginModal === 'function') openLearnerLoginModal();
        if (typeof showLearnerRegister === 'function') showLearnerRegister();
      }, 400);
    }
    return;
  }
  if (params.get('view') === 'dashboard') {
    window.history.replaceState({}, document.title, window.location.pathname);
    if (currentLearner) {
      switchView('dashboard');
      if (typeof loadDashboard === 'function') loadDashboard();
    } else {
      sessionStorage.setItem('sst_return_to', location.origin + location.pathname + '?view=dashboard');
      sessionStorage.setItem('sst_return_to_ts', String(Date.now()));
      showToast('Log in as a learner to leave feedback and get your certificate', 4500);
      if (typeof openLearnerLoginModal === 'function') openLearnerLoginModal();
    }
    return;
  }
  // Handle action URL params (confirm/decline/reschedule from email links)
  const hasAction = await handleActionParams();
  if (hasAction) {
    // Clean URL without reloading
    window.history.replaceState({}, document.title, window.location.pathname);
    return; // Don't switch to default view
  }
  // Handle absence reason URL params (one-click from email)
  const hasAbsence = await handleAbsenceURLParams();
  if (hasAbsence) return;
  // "I didn't attend" from the feedback digest email (two-step confirm)
  const hasNotAttended = await handleNotAttendedURLParams();
  if (hasNotAttended) return;
  // Direct link to the "Request a Teaching Session" modal (e.g. from cancellation email)
  if (params.get('request') === '1') {
    window.history.replaceState({}, document.title, window.location.pathname);
    try { if (!events.length) await loadEvents(); } catch(e) {}
    const reqView = isAdmin ? 'adminDash' : (currentTeacher ? 'teacherDash' : 'list');
    switchView(reqView);
    history.replaceState({ view: reqView }, '', `?view=${encodeURIComponent(reqView)}`);
    setTimeout(() => { try { showRequestSessionModal(); } catch(e) { console.warn('Request modal open failed:', e); } }, 300);
    return;
  }
  // Handle learner URL params
  const pendingAttend = params.get('attend');
  const pendingFeedback = params.get('feedback');
  const pendingFeedbackToken = params.get('feedback') ? params.get('token') : null;
  if (pendingAttend || pendingFeedback) {
    // Store params so they survive URL cleanup
    if (pendingAttend) window._pendingAttend = pendingAttend;
    if (pendingFeedback) window._pendingFeedback = pendingFeedback;
    if (pendingFeedbackToken) window._pendingFeedbackToken = pendingFeedbackToken;
    if (params.get('src')) window._feedbackSource = params.get('src'); // QI: which intervention prompted this feedback
    // Clean URL without reloading
    window.history.replaceState({}, document.title, window.location.pathname);
    // Magic-link path: token resolves to a learner identity — no login modal.
    if (pendingFeedback && pendingFeedbackToken) {
      try {
        const ok = await resolveFeedbackToken(pendingFeedback, pendingFeedbackToken);
        if (ok) {
          const initialView = isAdmin ? 'adminDash' : (currentTeacher ? 'teacherDash' : 'list');
          switchView(initialView);
          history.replaceState({ view: initialView }, '', `?view=${encodeURIComponent(initialView)}`);
          return;
        }
      } catch(e) { console.warn('Feedback token resolve failed:', e); }
      // Fall through to login flow if token invalid/used.
    }
    if (currentLearner) {
      handleLearnerURLParams();
    } else if (pendingFeedback) {
      // No token (or token invalid): use the lightweight email-only path.
      // Make sure events are loaded so the modal can show session details.
      try { if (!events.length) await loadEvents(); } catch(e) {}
      openQuickFeedbackModal(pendingFeedback);
    } else {
      openLearnerLoginModal();
    }
  }
  // Restore view from ?view= if present, otherwise default
  const initialView = params.get('view') || (isAdmin ? 'adminDash' : (currentTeacher ? 'teacherDash' : 'list'));
  switchView(initialView);
  // Seed history with the initial view so back-swipe has something to pop
  history.replaceState({ view: initialView }, '', `?view=${encodeURIComponent(initialView)}`);
  // Register push notifications for admins
  if (isAdmin) {
    registerPushNotifications();
    setTimeout(checkTodayReminder, 3000);
  }
  // Feedback nudge for learners
  if (currentLearner) {
    setTimeout(checkFeedbackNudge, 2000);
  }
}

// ===================== BROWSER HISTORY / SWIPE-BACK =====================
// Make iOS swipe-from-left-edge (and Android back button) navigate between
// in-app views instead of leaving the site. Wraps switchView to push history;
// popstate restores the view. Also handles modal & drawer back-closing.
(function installHistoryNav() {
  const NO_PUSH_VIEWS = new Set(['actionLanding','absenceLanding','survey']);
  const _origSwitchView = window.switchView;
  let _navFromPop = false;

  window.switchView = function (view) {
    _origSwitchView(view);
    if (_navFromPop) return;
    if (NO_PUSH_VIEWS.has(view)) return;
    const currentURLView = (new URLSearchParams(location.search)).get('view');
    if (currentURLView === view) return; // avoid duplicate entries
    try {
      history.pushState({ view }, '', `?view=${encodeURIComponent(view)}`);
    } catch (e) { /* ignore (Safari private-mode etc.) */ }
  };

  window.addEventListener('popstate', function (e) {
    // 1. If mobile drawer is open, close it first and consume the back gesture
    const actions = document.getElementById('headerActions');
    if (actions && actions.classList.contains('drawer-open')) {
      toggleMobileMenu(false);
      // Re-push so the next back still works
      try { history.pushState(e.state || {}, '', location.href); } catch (e2) {}
      return;
    }
    // 2. If any modal is open, close it first and consume the back gesture
    const openModal = document.querySelector('.modal-overlay.show');
    if (openModal) {
      openModal.classList.remove('show');
      try { history.pushState(e.state || {}, '', location.href); } catch (e2) {}
      return;
    }
    // 3. Otherwise switch to whatever view the popped state names
    const view = (e.state && e.state.view) ||
                 (new URLSearchParams(location.search)).get('view') ||
                 (isAdmin ? 'adminDash' : (currentTeacher ? 'teacherDash' : 'list'));
    _navFromPop = true;
    try { _origSwitchView(view); } finally { _navFromPop = false; }
  });

  // Push a history entry whenever a modal is opened, so back-swipe closes it
  const _origOpenModal = window.openModal;
  window.openModal = function (id) {
    _origOpenModal(id);
    try { history.pushState({ modal: id, view: currentView }, '', location.href); } catch (e) {}
  };
  // Push a history entry when the mobile drawer opens so back-swipe closes it
  const _origToggleMobileMenu = window.toggleMobileMenu;
  if (typeof _origToggleMobileMenu === 'function') {
    window.toggleMobileMenu = function (open) {
      const wasOpen = document.getElementById('headerActions')?.classList.contains('drawer-open');
      _origToggleMobileMenu(open);
      const isOpenNow = document.getElementById('headerActions')?.classList.contains('drawer-open');
      if (!wasOpen && isOpenNow) {
        try { history.pushState({ drawer: true, view: currentView }, '', location.href); } catch (e) {}
      }
    };
  }
})();

// ===================== PWA NOTIFICATIONS =====================
async function registerPushNotifications() {
  if (!('serviceWorker' in navigator) || !('Notification' in window)) return;
  if (Notification.permission === 'default') {
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') return;
  }
  if (Notification.permission !== 'granted') return;
  // Check for new items periodically (every 5 min)
  setInterval(checkForNotifications, 5 * 60 * 1000);
}

async function checkForNotifications() {
  if (!isAdmin || isDemoMode) return;
  try {
    const lastCheck = sessionStorage.getItem('sst_last_notify') || new Date(Date.now() - 300000).toISOString();
    // Check new session requests
    try {
      const newReqs = await sbGet('requests', `created_at=gte.${lastCheck}&status=eq.pending&select=id,topic,name`);
      newReqs.forEach(r => {
        new Notification('New Session Request', { body: `${r.name || 'Someone'} requested: ${r.topic || 'a session'}`, icon: 'logo_transparent.png', tag: 'req-' + r.id });
      });
    } catch(e) {}
    // Check new feedback
    try {
      const newFb = await sbGet('feedback', `submitted_at=gte.${lastCheck}&select=id,session_id,rating_overall`);
      newFb.forEach(f => {
        new Notification('New Feedback', { body: `Feedback received for session #${f.session_id}${f.rating_overall ? ' (' + f.rating_overall + '/10)' : ''}`, icon: 'logo_transparent.png', tag: 'fb-' + f.id });
      });
    } catch(e) {}
    // Check new bug reports / site feedback
    try {
      const newSfb = await sbGet('site_feedback', `created_at=gte.${lastCheck}&status=eq.new&select=id,type,subject,submitted_by`);
      const sfbTitles = { feature: 'New feature request', bug: 'New bug report', feedback: 'New site feedback', grievance: 'New grievance' };
      newSfb.forEach(s => {
        new Notification(sfbTitles[s.type] || 'New site feedback', { body: `${s.submitted_by || 'Someone'}: ${s.subject || '(no subject)'}`, icon: 'logo_transparent.png', tag: 'sfb-' + s.id });
      });
    } catch(e) {}
    sessionStorage.setItem('sst_last_notify', new Date().toISOString());
  } catch(e) { console.warn('Notification check failed:', e); }
}

// Check for today's sessions on load
async function checkTodayReminder() {
  if (!isAdmin || isDemoMode) return;
  if (!('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;
  const shown = sessionStorage.getItem('sst_today_reminded');
  if (shown === new Date().toDateString()) return;
  const today = new Date(); today.setHours(0,0,0,0);
  const todaySessions = events.filter(e => {
    const d = eventToDate(e); return d && d.toDateString() === today.toDateString() && e.published;
  });
  if (todaySessions.length > 0) {
    const tbd = todaySessions.filter(e => e.status === 'tbd' || !e.teacher);
    let body = `${todaySessions.length} session${todaySessions.length > 1 ? 's' : ''} today`;
    if (tbd.length > 0) body += ` (${tbd.length} still need a teacher!)`;
    new Notification('Today\'s Sessions', { body, icon: 'logo_transparent.png', tag: 'today-reminder' });
  }
  sessionStorage.setItem('sst_today_reminded', today.toDateString());
}

init();

// ===================== SHEETS: SPRINGS + DRAG TO DISMISS (v3.12.70) =====================
// Phone only. Bottom-sheet modals and the top menu panel open on a spring, follow
// the finger 1:1 when dragged, and on release project the flick's momentum to
// decide dismiss vs. snap back, handing the finger's velocity to the spring.
// A sheet still moving can be grabbed again: motion restarts from where it is.
(function installSheetPhysics() {
  const phone = window.matchMedia('(max-width: 768px)');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const live = () => phone.matches && !still.matches;

  // Critically damped by default; damping < 1 only after a gesture carried momentum.
  function spring(from, to, v0, opts, onUpdate, onDone) {
    const response = opts.response || 0.35, damping = opts.damping == null ? 1 : opts.damping;
    const k = Math.pow(2 * Math.PI / response, 2), c = 4 * Math.PI * damping / response;
    let x = from, v = v0 || 0, last = performance.now(), id = 0, done = false;
    // rAF doesn't run in a hidden tab; never leave a sheet parked off-screen.
    const finish = () => { if (done) return; cancelAnimationFrame(id); x = to; done = true; onUpdate(x); if (onDone) onDone(); };
    if (document.hidden) { setTimeout(finish, 0); return { stop() { done = true; }, get value() { return x; }, get done() { return done; } }; }
    const watchdog = setTimeout(finish, 1500);
    const step = now => {
      const dt = Math.min(0.064, (now - last) / 1000); last = now;
      const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
      for (let i = 0; i < n; i++) { v += (-k * (x - to) - c * v) * h; x += v * h; }
      if (Math.abs(v) < 20 && Math.abs(x - to) < 0.5) { clearTimeout(watchdog); x = to; onUpdate(x); done = true; if (onDone) onDone(); return; }
      onUpdate(x); id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return { stop() { done = true; clearTimeout(watchdog); cancelAnimationFrame(id); }, get value() { return x; }, get done() { return done; } };
  }
  // Where a flick would come to rest (Apple's deceleration projection).
  const project = (v, d = 0.998) => (v / 1000) * d / (1 - d);
  // Past the edge the sheet resists progressively instead of hard-stopping.
  const rubber = (over, dim, c = 0.55) => (over * dim * c) / (dim + c * Math.abs(over));
  // Release velocity from the last ~100ms of samples (px/s).
  function velocity(samples) {
    const now = samples[samples.length - 1]; if (!now) return 0;
    let i = samples.length - 1; while (i > 0 && now.t - samples[i - 1].t < 100) i--;
    const old = samples[i], dt = (now.t - old.t) / 1000;
    return dt > 0 ? (now.y - old.y) / dt : 0;
  }

  // ---- Bottom-sheet modals ----
  const sheets = new WeakMap(); // overlay -> { y, anim }
  function sheetState(ov) { let s = sheets.get(ov); if (!s) { s = { y: 0, anim: null }; sheets.set(ov, s); } return s; }
  function paintSheet(ov, y) {
    const m = ov.querySelector('.modal'); if (!m) return;
    const h = m.offsetHeight || 1;
    m.style.transform = `translateY(${y}px)`;
    ov.style.backgroundColor = `rgba(0,0,0,${(0.5 * (1 - Math.min(1, Math.max(0, y / h)))).toFixed(3)})`;
    sheetState(ov).y = y;
  }
  function clearSheet(ov) {
    const s = sheetState(ov); if (s.anim) s.anim.stop(); s.anim = null; s.y = 0;
    const m = ov.querySelector('.modal'); if (m) m.style.transform = '';
    ov.style.backgroundColor = '';
  }
  const dismissable = ov => ov.id !== 'teacherMobileModal' && !!ov.querySelector('.modal-close');

  // Open on a spring; reset when closed by any route (×, Escape, back-swipe, code).
  const watch = new MutationObserver(muts => muts.forEach(mu => {
    const ov = mu.target, open = ov.classList.contains('show'), was = (mu.oldValue || '').split(' ').includes('show');
    if (open === was) return;
    if (!open || !live()) { clearSheet(ov); return; }
    const m = ov.querySelector('.modal'); if (!m) return;
    const s = sheetState(ov), h = m.offsetHeight;
    paintSheet(ov, h);
    s.anim = spring(h, 0, 0, { damping: 1, response: 0.35 }, y => paintSheet(ov, y), () => clearSheet(ov));
  }));
  document.querySelectorAll('.modal-overlay').forEach(ov => watch.observe(ov, { attributes: true, attributeFilter: ['class'], attributeOldValue: true }));

  document.addEventListener('pointerdown', e => {
    if (!live() || e.button > 0) return;
    const header = e.target.closest('.modal-overlay.show .modal-header');
    if (!header || e.target.closest('button, a, input, select, textarea')) return;
    const ov = header.closest('.modal-overlay'), m = header.closest('.modal');
    if (!dismissable(ov)) return;
    const s = sheetState(ov);
    if (s.anim) { s.anim.stop(); s.anim = null; }           // grab it mid-flight
    const h = m.offsetHeight, startY = e.clientY, base = s.y;
    const samples = [{ t: e.timeStamp, y: base }];
    header.setPointerCapture(e.pointerId);
    const move = ev => {
      const raw = base + ev.clientY - startY;
      const y = raw >= 0 ? raw : -rubber(-raw, h);
      paintSheet(ov, y);
      samples.push({ t: ev.timeStamp, y }); if (samples.length > 12) samples.shift();
    };
    const up = () => {
      header.removeEventListener('pointermove', move);
      header.removeEventListener('pointerup', up);
      header.removeEventListener('pointercancel', up);
      const v = velocity(samples), y = s.y, rest = y + project(v);
      const dismiss = v > 300 || (v > -100 && rest > h * 0.4);   // direction of travel wins
      if (dismiss) {
        s.anim = spring(y, h, v, { damping: 1, response: 0.3 }, yy => paintSheet(ov, yy), () => {
          const close = ov.querySelector('.modal-close'); if (close) close.click();
          clearSheet(ov);
        });
      } else {
        s.anim = spring(y, 0, v, { damping: 0.8, response: 0.3 }, yy => paintSheet(ov, yy), () => clearSheet(ov));
      }
    };
    header.addEventListener('pointermove', move);
    header.addEventListener('pointerup', up);
    header.addEventListener('pointercancel', up);
  });

  // ---- Top menu panel (#headerActions) ----
  const panel = document.getElementById('headerActions');
  if (!panel) return;
  let pAnim = null, pY = 0, pVel = 0;
  const paintPanel = y => { pY = y; panel.style.transition = 'none'; panel.style.transform = `translateY(${y}px)`; };
  const clearPanel = () => {
    if (pAnim) pAnim.stop(); pAnim = null;
    panel.style.transform = '';
    requestAnimationFrame(() => { panel.style.transition = ''; });
  };
  const isOpen = () => panel.classList.contains('drawer-open');

  const _toggle = window.toggleMobileMenu;
  if (typeof _toggle === 'function') {
    window.toggleMobileMenu = function (open) {
      const was = isOpen();
      _toggle(open);
      const now = isOpen();
      if (was === now || !live()) { pVel = 0; return; }
      const h = panel.offsetHeight;
      const from = pAnim ? pY : (now ? -h : pY);           // start from where it is on screen
      if (pAnim) pAnim.stop();
      paintPanel(from);
      pAnim = spring(from, now ? 0 : -h, pVel, { damping: 1, response: 0.35 }, paintPanel, clearPanel);
      pVel = 0;
    };
  }

  panel.addEventListener('pointerdown', e => {
    if (!live() || !isOpen() || e.button > 0) return;
    if (e.target.closest('.drawer-close-btn')) return;
    if (pAnim) { pAnim.stop(); pAnim = null; }
    const h = panel.offsetHeight, startY = e.clientY, base = pY;
    const samples = [{ t: e.timeStamp, y: base }];
    let dragging = false;
    const move = ev => {
      const dy = ev.clientY - startY;
      if (!dragging) {
        if (Math.abs(dy) < 10) return;                    // hysteresis: tap vs drag
        dragging = true; panel.setPointerCapture(ev.pointerId);
        // the button under the finger must not fire once this became a drag
        panel.addEventListener('click', ce => { ce.preventDefault(); ce.stopPropagation(); }, { capture: true, once: true });
      }
      const raw = base + dy;
      const y = raw <= 0 ? raw : rubber(raw, h);
      paintPanel(y);
      samples.push({ t: ev.timeStamp, y }); if (samples.length > 12) samples.shift();
    };
    const up = () => {
      panel.removeEventListener('pointermove', move);
      panel.removeEventListener('pointerup', up);
      panel.removeEventListener('pointercancel', up);
      if (!dragging) return;
      const v = velocity(samples), rest = pY + project(v);
      const dismiss = v < -300 || (v < 100 && rest < -h * 0.4);
      if (dismiss) { pVel = v; pAnim = { stop() {} }; toggleMobileMenu(false); }
      else pAnim = spring(pY, 0, v, { damping: 0.8, response: 0.3 }, paintPanel, clearPanel);
    };
    panel.addEventListener('pointermove', move);
    panel.addEventListener('pointerup', up);
    panel.addEventListener('pointercancel', up);
  });
})();

// ===================== KEYBOARD ACCESS FOR CLICKABLE CARDS (v3.12.70) =====================
// Cards, tabs and tiles are <div onclick>, which a keyboard can't reach.
// Give them a tab stop and button role, and let Enter / Space activate them.
(function installKeyboardActivation() {
  const CLICKABLE = '.event-card, .action-card, .qa-tile, .week-session, .nav-tab, .nav-dropdown-item, .cal-event, .cal-empty-slot, .inbox-thread-item';
  const enhanceEl = el => {
    if (el.matches('button, a, input, select, textarea') || el.hasAttribute('tabindex')) return;
    el.tabIndex = 0;
    if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
  };
  const enhance = root => {
    if (root.nodeType !== 1) return;
    if (root.matches(CLICKABLE)) enhanceEl(root);
    root.querySelectorAll(CLICKABLE).forEach(enhanceEl);
  };
  enhance(document.body);
  new MutationObserver(muts => muts.forEach(m => m.addedNodes.forEach(enhance)))
    .observe(document.body, { childList: true, subtree: true });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const t = e.target;
    if (!t.matches || !t.matches(CLICKABLE) || t.matches('button, a')) return;
    e.preventDefault(); t.click();
  });
})();

// ===================== GLIDE: TILT + SHEEN TOWARD THE POINTER (v3.12.72) =====================
// Mouse/trackpad only. The hovered card leans a few degrees toward the pointer and a
// soft highlight follows it (CSS vars read by styles.css). Springs live in the CSS easing.
(function installGlide() {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const CARDS = '.event-card, .action-card, .qa-tile';
  const BASE = 3; // degrees, for a ~360px tile
  let current = null, raf = 0, px = 0, py = 0;
  const paint = () => {
    raf = 0; if (!current) return;
    const r = current.getBoundingClientRect();
    const MAX = BASE * Math.min(1, 360 / r.width);       // wide cards tilt less
    const nx = Math.min(1, Math.max(0, (px - r.left) / r.width)), ny = Math.min(1, Math.max(0, (py - r.top) / r.height));
    current.style.setProperty('--ry', ((nx - 0.5) * 2 * MAX).toFixed(2) + 'deg');
    current.style.setProperty('--rx', ((0.5 - ny) * 2 * MAX).toFixed(2) + 'deg');
    current.style.setProperty('--mx', (nx * 100).toFixed(1) + '%');
    current.style.setProperty('--my', (ny * 100).toFixed(1) + '%');
  };
  const release = el => { ['--rx', '--ry'].forEach(p => el.style.removeProperty(p)); };
  document.addEventListener('pointermove', e => {
    if (!fine.matches || still.matches || e.pointerType !== 'mouse') return;
    const el = e.target.closest ? e.target.closest(CARDS) : null;
    if (el !== current) { if (current) release(current); current = el; }
    if (!current) return;
    px = e.clientX; py = e.clientY;
    if (!raf) raf = requestAnimationFrame(paint);
  }, { passive: true });
  document.addEventListener('pointerleave', () => { if (current) release(current); current = null; });
})();
