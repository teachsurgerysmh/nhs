// Southmead Surgical Teaching — surveys.js
// QI Baseline Survey System: public survey page, email one-click, admin results

// ===================== SURVEY QUESTION DEFINITIONS =====================
const SURVEY_FORMS = {
  staff: {
    title: 'Previous Teaching Programme Organisers',
    subtitle: 'BEFORE the digital teaching platform was introduced (pre-May 2026)',
    icon: '📋',
    timeEstimate: '5–10 minutes',
    respondentFields: [
      { id: 'name', label: 'Your name', type: 'text', placeholder: 'e.g. Dr John Smith' },
      { id: 'grade', label: 'Your grade at the time', type: 'single',
        options: ['F1','F2','CT1','CT2','ST3','ST4','ST5','ST6','ST7','ST8','JCF','SCF','Consultant','ANP','ACP'] },
      { id: 'period', label: 'Period you managed teaching', type: 'text', placeholder: 'e.g. Aug 2024 – Apr 2025' },
    ],
    sections: [
      { id: 'A', title: 'How Sessions Were Organised', questions: [
        { id: 'A1', text: 'How did you schedule teaching sessions?', type: 'multi',
          options: ['Email to individuals','WhatsApp group','Word of mouth / in person','Noticeboard / poster','Fixed rota at start of block','Spreadsheet / shared doc'], other: true },
        { id: 'A2', text: 'How far in advance were sessions typically arranged?', type: 'single',
          options: ['Day of','1–2 days before','3–7 days before','1–2 weeks before','>2 weeks / term planned'] },
        { id: 'A3', text: 'How did you recruit teachers for sessions?', type: 'multi',
          options: ['Asked in person on ward/in theatre','Individual emails to specific people','Group email or WhatsApp asking who\'s available','Fixed teaching rota assigned at start of block','Relied on people volunteering'], other: true },
        { id: 'A4', text: 'When a teacher cancelled or didn\'t show up, what typically happened?', type: 'multi',
          options: ['Session was cancelled','Last-minute replacement found','I (the organiser) taught the session','Another trainee stepped in','Learners turned up and found out on the day','Session was rescheduled'] },
        { id: 'A5', text: 'What proportion of scheduled sessions actually took place as planned?', type: 'single',
          options: ['<25%','25–50%','50–75%','75–90%','>90%','Don\'t know'] },
        { id: 'A6', text: 'How much time per week did you spend on teaching admin?', type: 'single',
          options: ['<15 min','15–30 min','30–60 min','1–2 hours','>2 hours','Don\'t know'] },
        { id: 'A7', text: 'What were the biggest challenges in managing the programme?', type: 'multi',
          options: ['Getting teachers to commit to sessions','Short-notice cancellations by teachers','Low learner attendance','Clinical duties clashing with teaching time','No data on attendance or feedback','Lack of teaching rooms / booking issues','No handover from previous organiser','Fitting admin around my own clinical work'], other: true },
      ]},
      { id: 'B', title: 'Attendance', questions: [
        { id: 'B1', text: 'Was attendance at teaching formally recorded?', type: 'single',
          options: ['Yes, always','Sometimes','Rarely','Never'] },
        { id: 'B2', text: 'If recorded, how? (tick all that apply)', type: 'multi',
          options: ['Paper sign-in sheet','Spreadsheet (Excel/Google Sheets)','Online form','Not recorded'], other: true },
        { id: 'B3', text: 'Was attendance data reported to anyone?', type: 'single',
          options: ['Yes, routinely','Occasionally','Never','Don\'t know'] },
        { id: 'B4', text: 'What was the typical attendance at a session?', type: 'single',
          options: ['<25% of expected learners','25–50%','50–75%','>75%','Varied hugely','Don\'t know'] },
        { id: 'B5', text: 'Were learners ever held accountable for non-attendance?', type: 'single',
          options: ['Yes','No','Don\'t know'] },
      ]},
      { id: 'C', title: 'Feedback & Quality', questions: [
        { id: 'C1', text: 'Was structured feedback collected from learners after sessions? (tick all that apply)', type: 'multi',
          options: ['Yes, centrally for the programme','Individual teachers collected their own','Occasionally','Never'] },
        { id: 'C2', text: 'If collected, what method was used? (tick all that apply)', type: 'multi',
          options: ['Paper forms','Google Forms / online survey','Verbal feedback only','Not collected'], other: true },
        { id: 'C3', text: 'Was feedback shared with session teachers?', type: 'single',
          options: ['Yes, routinely','Sometimes','Never','N/A'] },
        { id: 'C4', text: 'Was feedback ever used to change anything about the programme?', type: 'single',
          options: ['Yes','No','Don\'t know'] },
        { id: 'C4_detail', text: 'If yes, briefly what changed?', type: 'text', placeholder: 'Optional — what changed based on feedback?', optional: true },
      ]},
      { id: 'D', title: 'Documentation & Handover', questions: [
        { id: 'D1', text: 'Were teaching certificates or CPD evidence provided to learners?', type: 'single',
          options: ['Yes, routinely','On request only','Never'] },
        { id: 'D2', text: 'Were teaching certificates provided to consultants for their appraisals?', type: 'single',
          options: ['Yes, routinely','On request only','Never'] },
        { id: 'D3', text: 'Was there a formal handover when you finished managing the programme?', type: 'single',
          options: ['Yes, detailed handover','Brief/informal handover','No handover','N/A (still in role)'] },
        { id: 'D4', text: 'What records existed that could be handed over?', type: 'multi',
          options: ['Session schedule/timetable','Teacher contact list','Attendance records','Feedback data','None'], other: true },
      ]},
      { id: 'E', title: 'Overall', questions: [
        { id: 'E1', text: 'How effective was the surgical teaching programme during your time?', type: 'scale',
          scaleMin: 1, scaleMax: 10, minLabel: 'Very ineffective', maxLabel: 'Very effective' },
        { id: 'E2', text: 'How administratively burdensome was managing the programme?', type: 'scale',
          scaleMin: 1, scaleMax: 10, minLabel: 'Minimal', maxLabel: 'Extremely burdensome' },
        { id: 'E3', text: 'If you could have had one tool or system to help, what would it have done?', type: 'multi',
          options: ['Automated email reminders to learners','One-click teacher confirmation system','Automatic attendance tracking','Structured feedback collection','Certificate generation','A scheduling dashboard'], other: true },
        { id: 'E4', text: 'Anything else you\'d like to share about the programme before the digital platform?', type: 'text', placeholder: 'Optional — any other thoughts', long: true, optional: true },
      ]},
    ]
  },

  teacher: {
    title: 'Session Teachers',
    subtitle: 'Your experience of teaching coordination BEFORE the digital platform (pre-May 2026)',
    icon: '👨‍🏫',
    timeEstimate: 'under 5 minutes',
    respondentFields: [
      { id: 'name', label: 'Your name', type: 'text', placeholder: 'e.g. Mr Arvind / Dr Smith' },
      { id: 'grade', label: 'Your grade', type: 'single',
        options: ['F1','F2','CT1','CT2','ST3','ST4','ST5','ST6','ST7','ST8','JCF','SCF','Consultant','ANP','ACP'] },
      { id: 'specialty', label: 'Specialty', type: 'single',
        options: ['Upper GI','Lower GI','Transplant','Vascular'], other: true },
      { id: 'sessions_taught', label: 'Approx. sessions taught (last 3 yrs)', type: 'single',
        options: ['1–3','4–10','11–20','>20'] },
    ],
    sections: [
      { id: 'A', title: 'How You Were Contacted', questions: [
        { id: 'A1', text: 'How were you typically asked to teach?', type: 'multi',
          options: ['Asked in person on the ward or in theatre','Individual email','Group email asking for volunteers','WhatsApp message','Fixed rota — I was assigned dates'], other: true },
        { id: 'A2', text: 'How much notice were you usually given before a session?', type: 'single',
          options: ['Day of','1–2 days','3–7 days','1–2 weeks','>2 weeks'] },
        { id: 'A3', text: 'How easy was it to confirm or decline a teaching request?', type: 'single',
          options: ['Very easy','Fairly easy','Somewhat difficult','Very difficult'] },
        { id: 'A3_detail', text: 'If difficult, why?', type: 'text', placeholder: 'Optional', optional: true },
      ]},
      { id: 'B', title: 'Barriers to Teaching', questions: [
        { id: 'B1', text: 'What has prevented you from teaching when you wanted to?', type: 'multi',
          options: ['Theatre list / operating commitments','Clinic commitments','On-call duties','Too short notice','Administrative workload','Request lost in emails','Forgot about the session','No suitable room booked','Nothing — I\'ve always been able to teach when asked'], other: true },
        { id: 'B2', text: 'Have you ever cancelled a session at short notice?', type: 'single',
          options: ['Yes','No'] },
        { id: 'B3', text: 'If yes, what were the reasons? (tick all that apply)', type: 'multi',
          options: ['Emergency case / clinical duty','Forgot','Double-booked','Leave','N/A'] },
      ]},
      { id: 'C', title: 'Feedback on Your Teaching', questions: [
        { id: 'C1', text: 'Have you received structured feedback from learners on your teaching sessions?', type: 'single',
          options: ['Yes, routinely','Occasionally','Rarely','Never'] },
        { id: 'C2', text: 'If you received feedback, was it useful for improving your teaching?', type: 'single',
          options: ['Very useful','Somewhat useful','Not useful','N/A — never received'] },
        { id: 'C3', text: 'Would you value receiving regular anonymous feedback from learners?', type: 'single',
          options: ['Yes, very much','Yes, somewhat','Neutral','No'] },
        { id: 'C4', text: 'Have you ever received a certificate or formal record of your teaching contribution?', type: 'single',
          options: ['Yes','No'] },
      ]},
      { id: 'D', title: 'Overall', questions: [
        { id: 'D1', text: 'How would you rate the overall organisation of surgical teaching at Southmead?', type: 'scale',
          scaleMin: 1, scaleMax: 10, minLabel: 'Very disorganised', maxLabel: 'Very well organised' },
        { id: 'D2', text: 'What one thing would most improve the teaching programme from a teacher\'s perspective?', type: 'multi',
          options: ['More notice before sessions','Easier way to confirm/decline (e.g., one-click email)','Regular feedback on my teaching','Teaching certificates for appraisal','Better coordination of topics to avoid repetition','Protected teaching time in job plans'], other: true },
        { id: 'D3', text: 'Any other comments?', type: 'text', placeholder: 'Optional', long: true, optional: true },
      ]},
    ]
  },

  trainee: {
    title: 'Current & Previous Surgical Trainees',
    subtitle: 'Your experience of teaching BEFORE the digital platform (pre-May 2026)',
    icon: '🩺',
    timeEstimate: 'under 5 minutes',
    respondentFields: [
      { id: 'name', label: 'Your name', type: 'text', placeholder: 'e.g. Dr Jane Doe' },
      { id: 'grade', label: 'Grade during placement', type: 'single',
        options: ['F1','F2','CT1','CT2','ST3','ST4','ST5','ST6','ST7','ST8','JCF','SCF','ANP','ACP'] },
      { id: 'placement', label: 'Surgical placement', type: 'single',
        options: ['Upper GI','Lower GI','Transplant','Vascular'], other: true },
      { id: 'period', label: 'When were you at SMH?', type: 'text', placeholder: 'e.g. Aug 2024 – Dec 2024' },
    ],
    sections: [
      { id: 'A', title: 'Awareness of Teaching', questions: [
        { id: 'A1', text: 'How did you find out about upcoming teaching sessions?', type: 'multi',
          options: ['Email from teaching organiser','WhatsApp group','Word of mouth from colleagues','Noticeboard','Rota/timetable','Didn\'t know sessions were happening'], other: true },
        { id: 'A2', text: 'How much notice did you typically get before a session?', type: 'single',
          options: ['Day of','1–2 days','3–7 days','>1 week','Varied'] },
        { id: 'A3', text: 'Did you receive reminders about upcoming sessions?', type: 'single',
          options: ['Yes, regularly','Occasionally','Rarely','Never'] },
        { id: 'A4', text: 'Were sessions ever cancelled without you being told?', type: 'single',
          options: ['Frequently','Sometimes','Rarely','Never'] },
      ]},
      { id: 'B', title: 'Attendance', questions: [
        { id: 'B1', text: 'What proportion of teaching sessions did you attend?', type: 'single',
          options: ['<25%','25–50%','50–75%','>75%','Don\'t know'] },
        { id: 'B2', text: 'Main reasons you missed sessions?', type: 'multi',
          options: ['On-call / bleeped away','Ward too busy to leave','In theatre or clinic','Didn\'t know it was happening','Annual leave','Topic not relevant to me','Forgot'], other: true },
        { id: 'B3', text: 'Was your attendance formally recorded?', type: 'single',
          options: ['Yes, always','Sometimes','Rarely','Never','Don\'t know'] },
        { id: 'B4', text: 'Were you ever asked why you missed a session?', type: 'single',
          options: ['Yes','No'] },
      ]},
      { id: 'C', title: 'Feedback & Quality', questions: [
        { id: 'C1', text: 'Were you asked to give feedback after teaching sessions?', type: 'single',
          options: ['Yes, routinely','Occasionally','Rarely','Never'] },
        { id: 'C2', text: 'If feedback was collected, how? (tick all that apply)', type: 'multi',
          options: ['Paper form','Online form (Google Forms etc.)','Verbal','Not collected'], other: true },
        { id: 'C3', text: 'Did you feel your feedback made any difference?', type: 'single',
          options: ['Yes','Somewhat','No','N/A — never gave feedback'] },
        { id: 'C4', text: 'Overall quality of surgical teaching during your placement?', type: 'scale',
          scaleMin: 1, scaleMax: 10, minLabel: 'Very poor', maxLabel: 'Excellent' },
      ]},
      { id: 'D', title: 'CPD & Portfolio', questions: [
        { id: 'D1', text: 'Did you receive certificates for attending teaching?', type: 'single',
          options: ['Yes, for every session','Summary certificate at end','On request only','Never'] },
        { id: 'D2', text: 'Were you able to use teaching attendance as portfolio evidence?', type: 'single',
          options: ['Yes, easily','Yes, with difficulty','No','Didn\'t try'] },
      ]},
      { id: 'E', title: 'Overall', questions: [
        { id: 'E1', text: 'What were the biggest barriers to engaging with surgical teaching? (tick all that apply)', type: 'multi',
          options: ['Clinical duties clashing','Not knowing when sessions were happening','Sessions being cancelled','Topics not relevant to my training','No incentive to attend (no tracking, no certificates)'], other: true },
        { id: 'E2', text: 'What would have most improved the teaching experience? (tick all that apply)', type: 'multi',
          options: ['Advance notice of session schedule','Automated reminders','Attendance certificates for portfolio','Ability to give feedback easily','Protected time for teaching','Better variety of topics'], other: true },
        { id: 'E3', text: 'Any other comments?', type: 'text', placeholder: 'Optional', long: true, optional: true },
      ]},
    ]
  },

  // ===================== POST-PLATFORM ("AFTER") ARM =====================
  // Question ids are reused from the matching pre-platform form wherever the
  // question is directly comparable, so a pre/post pair is a join on
  // question_id filtered to the two form_types. Anything genuinely new to the
  // platform era is numbered P* so it can never collide with a baseline id.
  // Scale direction and wording are kept identical to the baseline — changing
  // either would make the two arms non-comparable.

  staff_post: {
    title: 'Teaching Programme Organisers',
    subtitle: 'AFTER the digital teaching platform (May 2026 onwards)',
    icon: '📋',
    isPost: true,
    timeEstimate: '5 minutes',
    respondentFields: [
      { id: 'name', label: 'Your name', type: 'text', placeholder: 'e.g. Dr John Smith' },
      { id: 'grade', label: 'Your grade', type: 'single',
        options: ['F1','F2','CT1','CT2','ST3','ST4','ST5','ST6','ST7','ST8','JCF','SCF','Consultant','ANP','ACP'] },
      { id: 'period', label: 'Period you have managed teaching', type: 'text', placeholder: 'e.g. May 2026 – present' },
    ],
    sections: [
      { id: 'A', title: 'Organising Sessions Now', questions: [
        { id: 'A2', text: 'How far in advance are sessions typically arranged now?', type: 'single',
          options: ['Day of','1–2 days before','3–7 days before','1–2 weeks before','>2 weeks / term planned'] },
        { id: 'A4', text: 'When a teacher cancels now, what typically happens?', type: 'multi',
          options: ['Session was cancelled','Last-minute replacement found','I (the organiser) taught the session','Another trainee stepped in','Learners turned up and found out on the day','Session was rescheduled'] },
        { id: 'A5', text: 'What proportion of scheduled sessions now actually take place as planned?', type: 'single',
          options: ['<25%','25–50%','50–75%','75–90%','>90%','Don\'t know'] },
        { id: 'A6', text: 'How much time per week do you now spend on teaching admin?', type: 'single',
          options: ['<15 min','15–30 min','30–60 min','1–2 hours','>2 hours','Don\'t know'] },
        { id: 'A7', text: 'What are the biggest remaining challenges? (tick all that apply)', type: 'multi',
          options: ['Getting teachers to commit to sessions','Short-notice cancellations by teachers','Low learner attendance','Clinical duties clashing with teaching time','No data on attendance or feedback','Lack of teaching rooms / booking issues','No handover from previous organiser','Fitting admin around my own clinical work','None — these are largely solved'], other: true },
      ]},
      { id: 'P', title: 'The Platform Itself', questions: [
        { id: 'P1', text: 'Which parts of the platform do you actually use? (tick all that apply)', type: 'multi',
          options: ['Session scheduling / calendar','One-click teacher invitations','Attendance marking','Feedback dashboard','Certificate generation','Weekly poster','QI dashboard','Induction handbook'], other: true },
        { id: 'P2', text: 'How much admin time do you estimate the platform saves you per week?', type: 'single',
          options: ['None','<15 min','15–30 min','30–60 min','1–2 hours','>2 hours'] },
        { id: 'P3', text: 'How easy is the platform to use?', type: 'scale',
          scaleMin: 1, scaleMax: 10, minLabel: 'Very difficult', maxLabel: 'Very easy' },
        { id: 'P4', text: 'Has anything about the platform made your job harder?', type: 'text',
          placeholder: 'Optional — be blunt, this is the useful bit', long: true, optional: true },
        { id: 'P5', text: 'How confident would you be handing the programme over to the next organiser?', type: 'scale',
          scaleMin: 1, scaleMax: 10, minLabel: 'Not at all confident', maxLabel: 'Completely confident' },
      ]},
      { id: 'E', title: 'Overall', questions: [
        { id: 'E1', text: 'How effective is the surgical teaching programme now?', type: 'scale',
          scaleMin: 1, scaleMax: 10, minLabel: 'Very ineffective', maxLabel: 'Very effective' },
        { id: 'E2', text: 'How administratively burdensome is managing the programme now?', type: 'scale',
          scaleMin: 1, scaleMax: 10, minLabel: 'Minimal', maxLabel: 'Extremely burdensome' },
        { id: 'P6', text: 'If the platform disappeared tomorrow, what would you miss most?', type: 'text',
          placeholder: 'Optional', long: true, optional: true },
        { id: 'E4', text: 'Anything else about the programme since the platform?', type: 'text',
          placeholder: 'Optional — any other thoughts', long: true, optional: true },
      ]},
    ]
  },

  teacher_post: {
    title: 'Session Teachers',
    subtitle: 'Your experience of teaching coordination SINCE the digital platform (May 2026 onwards)',
    icon: '👨‍🏫',
    isPost: true,
    timeEstimate: 'under 5 minutes',
    respondentFields: [
      { id: 'name', label: 'Your name', type: 'text', placeholder: 'e.g. Mr Arvind / Dr Smith' },
      { id: 'grade', label: 'Your grade', type: 'single',
        options: ['F1','F2','CT1','CT2','ST3','ST4','ST5','ST6','ST7','ST8','JCF','SCF','Consultant','ANP','ACP'] },
      { id: 'specialty', label: 'Specialty', type: 'single',
        options: ['Upper GI','Lower GI','Transplant','Vascular'], other: true },
      { id: 'sessions_taught', label: 'Approx. sessions taught since May 2026', type: 'single',
        options: ['0','1–3','4–10','11–20','>20'] },
    ],
    sections: [
      { id: 'A', title: 'Being Asked to Teach', questions: [
        { id: 'A2', text: 'How much notice are you usually given now?', type: 'single',
          options: ['Day of','1–2 days','3–7 days','1–2 weeks','>2 weeks'] },
        { id: 'A3', text: 'How easy is it now to confirm or decline a teaching request?', type: 'single',
          options: ['Very easy','Fairly easy','Somewhat difficult','Very difficult'] },
        { id: 'P1', text: 'Have you used the one-click confirm/decline buttons in the invitation email?', type: 'single',
          options: ['Yes, every time','Yes, sometimes','No — I reply by email instead','No — never noticed them'] },
        { id: 'P2', text: 'Did the one-click buttons work as expected?', type: 'single',
          options: ['Yes, every time','Mostly','Sometimes failed','Never worked','N/A — haven\'t used them'] },
      ]},
      { id: 'B', title: 'Barriers to Teaching', questions: [
        { id: 'B1', text: 'What still prevents you from teaching when you want to? (tick all that apply)', type: 'multi',
          options: ['Theatre list / operating commitments','Clinic commitments','On-call duties','Too short notice','Administrative workload','Request lost in emails','Forgot about the session','No suitable room booked','Nothing — I\'ve always been able to teach when asked'], other: true },
        { id: 'P3', text: 'Have automated reminders reduced the chance of you forgetting a session?', type: 'single',
          options: ['Yes, definitely','Yes, a little','No difference','I don\'t receive reminders'] },
      ]},
      { id: 'C', title: 'Feedback on Your Teaching', questions: [
        { id: 'C1', text: 'Do you now receive structured feedback from learners on your sessions?', type: 'single',
          options: ['Yes, routinely','Occasionally','Rarely','Never'] },
        { id: 'C2', text: 'Is the feedback you receive useful for improving your teaching?', type: 'single',
          options: ['Very useful','Somewhat useful','Not useful','N/A — never received'] },
        { id: 'C4', text: 'Have you received a certificate or formal record of your teaching contribution?', type: 'single',
          options: ['Yes','No'] },
        { id: 'P4', text: 'Have you used a teaching certificate from the platform for your appraisal or portfolio?', type: 'single',
          options: ['Yes','Not yet, but intend to','No','Didn\'t know I could'] },
      ]},
      { id: 'D', title: 'Overall', questions: [
        { id: 'D1', text: 'How would you rate the overall organisation of surgical teaching at Southmead now?', type: 'scale',
          scaleMin: 1, scaleMax: 10, minLabel: 'Very disorganised', maxLabel: 'Very well organised' },
        { id: 'P5', text: 'How likely are you to recommend teaching on this programme to a colleague?', type: 'scale',
          scaleMin: 1, scaleMax: 10, minLabel: 'Not at all likely', maxLabel: 'Extremely likely' },
        { id: 'D3', text: 'What would most improve it from here?', type: 'text', placeholder: 'Optional', long: true, optional: true },
      ]},
    ]
  },

  trainee_post: {
    title: 'Current Surgical Trainees',
    subtitle: 'Your experience of teaching SINCE the digital platform (May 2026 onwards)',
    icon: '🩺',
    isPost: true,
    timeEstimate: 'under 5 minutes',
    respondentFields: [
      { id: 'name', label: 'Your name', type: 'text', placeholder: 'e.g. Dr Jane Doe' },
      { id: 'grade', label: 'Your grade', type: 'single',
        options: ['F1','F2','CT1','CT2','ST3','ST4','ST5','ST6','ST7','ST8','JCF','SCF','ANP','ACP'] },
      { id: 'placement', label: 'Surgical placement', type: 'single',
        options: ['Upper GI','Lower GI','Transplant','Vascular'], other: true },
      { id: 'period', label: 'Your placement dates', type: 'text', placeholder: 'e.g. Aug 2026 – Dec 2026' },
    ],
    sections: [
      { id: 'A', title: 'Knowing About Teaching', questions: [
        { id: 'A1', text: 'How do you find out about upcoming teaching sessions now? (tick all that apply)', type: 'multi',
          options: ['Email from the platform','Automated reminder','The website schedule','Weekly poster','WhatsApp group','Word of mouth from colleagues','Didn\'t know sessions were happening'], other: true },
        { id: 'A2', text: 'How much notice do you typically get before a session?', type: 'single',
          options: ['Day of','1–2 days','3–7 days','>1 week','Varied'] },
        { id: 'A3', text: 'Do you receive reminders about upcoming sessions?', type: 'single',
          options: ['Yes, regularly','Occasionally','Rarely','Never'] },
        { id: 'A4', text: 'Have sessions been cancelled without you being told?', type: 'single',
          options: ['Frequently','Sometimes','Rarely','Never'] },
      ]},
      { id: 'B', title: 'Attendance', questions: [
        { id: 'B1', text: 'What proportion of teaching sessions have you attended?', type: 'single',
          options: ['<25%','25–50%','50–75%','>75%','Don\'t know'] },
        { id: 'B2', text: 'Main reasons you missed sessions? (tick all that apply)', type: 'multi',
          options: ['On-call / bleeped away','Ward too busy to leave','In theatre or clinic','Didn\'t know it was happening','Annual leave','Topic not relevant to me','Forgot','I didn\'t miss any'], other: true },
        { id: 'B3', text: 'Is your attendance formally recorded?', type: 'single',
          options: ['Yes, always','Sometimes','Rarely','Never','Don\'t know'] },
        { id: 'B4', text: 'Have you been asked why you missed a session?', type: 'single',
          options: ['Yes','No'] },
      ]},
      { id: 'C', title: 'Feedback & Quality', questions: [
        { id: 'C1', text: 'Are you asked to give feedback after teaching sessions?', type: 'single',
          options: ['Yes, routinely','Occasionally','Rarely','Never'] },
        { id: 'C2', text: 'If feedback is collected, how? (tick all that apply)', type: 'multi',
          options: ['Paper form','Online form (Google Forms etc.)','Verbal','Not collected'], other: true },
        { id: 'C3', text: 'Do you feel your feedback makes a difference?', type: 'single',
          options: ['Yes','Somewhat','No','N/A — never gave feedback'] },
        { id: 'C4', text: 'Overall quality of surgical teaching during your placement?', type: 'scale',
          scaleMin: 1, scaleMax: 10, minLabel: 'Very poor', maxLabel: 'Excellent' },
        { id: 'P1', text: 'How easy is it to submit feedback?', type: 'scale',
          scaleMin: 1, scaleMax: 10, minLabel: 'Very difficult', maxLabel: 'Very easy', na: 'Never submitted any' },
      ]},
      { id: 'D', title: 'CPD & Portfolio', questions: [
        { id: 'D1', text: 'Have you received certificates for attending teaching?', type: 'single',
          options: ['Yes, for every session','Summary certificate at end','On request only','Never'] },
        { id: 'D2', text: 'Have you been able to use teaching attendance as portfolio evidence?', type: 'single',
          options: ['Yes, easily','Yes, with difficulty','No','Didn\'t try'] },
      ]},
      { id: 'I', title: 'Induction & Handbook', questions: [
        { id: 'P3', text: 'Have you used the General Surgery Induction Handbook?', type: 'single',
          options: ['Yes, regularly','Yes, once or twice','Looked at it briefly','No','Didn\'t know it existed'] },
        { id: 'P4', text: 'How prepared did you feel on your first day?', type: 'scale',
          scaleMin: 1, scaleMax: 10, minLabel: 'Not at all prepared', maxLabel: 'Completely prepared' },
        { id: 'P5', text: 'How much did the handbook contribute to that?', type: 'single',
          options: ['A great deal','Quite a bit','A little','Not at all','Didn\'t use it'] },
      ]},
      { id: 'E', title: 'Overall', questions: [
        { id: 'E1', text: 'What are the biggest remaining barriers to engaging with teaching? (tick all that apply)', type: 'multi',
          options: ['Clinical duties clashing','Not knowing when sessions were happening','Sessions being cancelled','Topics not relevant to my training','No incentive to attend (no tracking, no certificates)','None — no real barriers now'], other: true },
        { id: 'P7', text: 'How likely are you to recommend this teaching programme to a colleague?', type: 'scale',
          scaleMin: 1, scaleMax: 10, minLabel: 'Not at all likely', maxLabel: 'Extremely likely' },
        { id: 'E3', text: 'Any other comments?', type: 'text', placeholder: 'Optional', long: true, optional: true },
      ]},
    ]
  },

  // One-off resource feedback (v3.12.66) — NOT part of the QI pre/post arms.
  // Sent to residents who didn't attend the 7 Oct 2026 lap-instruments session.
  // The session feedback link can't be used for them: it marks attendance + CPD.
  lap_guide: {
    title: 'Laparoscopic Instruments: A Quick Guide',
    icon: '🔧',
    timeEstimate: '30 seconds',
    headerTitle: 'Rate this guide',
    headerBadge: '30 seconds · tells us what to teach next',
    intro: 'Thanks for having a look at the laparoscopic instruments quick guide. Three quick questions.',
    completeText: 'Thanks. Your feedback helps us plan the next laparoscopic teaching sessions.',
    qiEvent: 'guide_survey_started',
    respondentFields: [
      { id: 'grade', label: 'Your grade', type: 'single', options: ['FY1','FY2','CT1','CT2','Other'] },
    ],
    sections: [
      { id: 'G', title: 'The guide', questions: [
        { id: 'G1', text: 'How useful was the guide?', type: 'scale', scaleMin: 1, scaleMax: 10, minLabel: 'Not useful', maxLabel: 'Very useful' },
        { id: 'G2', text: 'Would you come to a hands-on laparoscopic instruments session in theatre?', type: 'single',
          options: ['Yes','Maybe','No'] },
        { id: 'G3', text: 'What would you add or change? (optional)', type: 'text', long: true, optional: true,
          placeholder: 'e.g. more on staplers, port placement, camera driving…' },
      ]},
    ],
  },

  // Induction Handbook QIP (v3.12.82). Georgia's Microsoft Form (13 rating
  // questions + 4 free text) rebuilt in the app so answers land with the rest of
  // our data, plus a short teaching-programme section she didn't cover.
  // Public link, fully anonymous, no invite tokens — NOT part of the QI pre/post arms.
  handbook_qip: {
    title: 'General Surgery Induction Handbook QIP: Resident Doctor Survey',
    icon: '📖',
    timeEstimate: '5–7 minutes',
    headerTitle: 'Induction & Handbook Survey',
    headerBadge: '5–7 minutes · helps the next starters',
    intro: 'This survey aims to identify where resident doctors feel least prepared when starting a General Surgery rotation, and how the online handbook was used during your rotation. The findings will be used to improve departmental induction. All responses are anonymous. Please rate each item from <strong>1 (very poor)</strong> to <strong>5 (excellent)</strong>.',
    completeText: 'Thank you. Your answers will shape the next induction and handbook. All responses are anonymised and analysed as part of a QIP.',
    qiEvent: 'handbook_survey_started',
    qiDoneEvent: 'handbook_survey_completed',
    respondentFields: [
      { id: 'grade', label: 'What is your current grade?', type: 'single', options: ['F1','F2','SHO','Core Trainee'] },
    ],
    sections: [
      { id: 'A', title: 'How you felt after your General Surgery induction', questions: [
        { id: 'A1',  text: 'Overall confidence and ability to work independently in your role', type: 'scale', scaleMin: 1, scaleMax: 5, minLabel: 'Very poor', maxLabel: 'Excellent' },
        { id: 'A2',  text: 'Overall preparedness for working in the General Surgery department', type: 'scale', scaleMin: 1, scaleMax: 5, minLabel: 'Very poor', maxLabel: 'Excellent' },
        { id: 'A3',  text: 'Understanding of day-to-day ward responsibilities', type: 'scale', scaleMin: 1, scaleMax: 5, minLabel: 'Very poor', maxLabel: 'Excellent' },
        { id: 'A4',  text: 'Understanding of on-call roles and responsibilities, and what to prioritise when presented with competing clinical tasks', type: 'scale', scaleMin: 1, scaleMax: 5, minLabel: 'Very poor', maxLabel: 'Excellent' },
        { id: 'A5',  text: 'Ability to manage common ward and on-call tasks efficiently', type: 'scale', scaleMin: 1, scaleMax: 5, minLabel: 'Very poor', maxLabel: 'Excellent' },
        { id: 'A6',  text: 'Knowledge of how to request and organise investigations appropriately', type: 'scale', scaleMin: 1, scaleMax: 5, minLabel: 'Very poor', maxLabel: 'Excellent' },
        { id: 'A7',  text: 'Effective use and management of SDEC', type: 'scale', scaleMin: 1, scaleMax: 5, minLabel: 'Very poor', maxLabel: 'Excellent' },
        { id: 'A8',  text: 'Understanding of referral pathways (e.g. specialty referrals, MDT referrals, theatre listing)', type: 'scale', scaleMin: 1, scaleMax: 5, minLabel: 'Very poor', maxLabel: 'Excellent' },
        { id: 'A9',  text: 'Knowledge of who to contact or escalate to when problems arise', type: 'scale', scaleMin: 1, scaleMax: 5, minLabel: 'Very poor', maxLabel: 'Excellent' },
        { id: 'A10', text: 'Efficiency in handover and communication processes', type: 'scale', scaleMin: 1, scaleMax: 5, minLabel: 'Very poor', maxLabel: 'Excellent' },
      ]},
      { id: 'B', title: 'The induction and the handbook', questions: [
        { id: 'B1', text: 'How useful do you feel the current departmental induction is?', type: 'scale', scaleMin: 1, scaleMax: 5, minLabel: 'Not useful', maxLabel: 'Very useful' },
        { id: 'B2', text: 'How useful have you found the handbook?', type: 'scale', scaleMin: 1, scaleMax: 5, minLabel: 'Not useful', maxLabel: 'Very useful', na: 'Didn\'t use it' },
        { id: 'B3', text: 'What content have you found most useful in the handbook?', type: 'multi',
          options: ['Getting Started','Shifts','The Daily Job','Theatre and Operating','Referrals & Patient Flow','Clinical Knowledge & Guidelines','Admin & Wellbeing','Master Cheat Sheet','I didn\'t use the handbook'] },
        { id: 'B4', text: 'Is there any content you would like to see added to the handbook?', type: 'text', long: true, optional: true, placeholder: 'Optional' },
        { id: 'B5', text: 'Did you download the handbook for offline use, and if you did, why?', type: 'text', long: true, optional: true, placeholder: 'Optional' },
        { id: 'B6', text: 'If you didn\'t use the handbook, please let us know why.', type: 'text', long: true, optional: true, placeholder: 'Optional' },
        { id: 'B7', text: 'Any other comments, suggestions, or reflections regarding induction within General Surgery?', type: 'text', long: true, optional: true, placeholder: 'Optional' },
      ]},
      { id: 'C', title: 'Teaching and the website', questions: [
        { id: 'C1', text: 'How useful was the weekly teaching programme overall?', type: 'scale', scaleMin: 1, scaleMax: 5, minLabel: 'Not useful', maxLabel: 'Very useful' },
        { id: 'C2', text: 'What got in the way of attending teaching?', type: 'multi', other: true,
          options: ['Clinical duties or on call','Time of the sessions','Topics not relevant to me','Didn\'t know when sessions were','Rota, leave or nights','Nothing, I attended what I could'] },
        { id: 'C3', text: 'Which parts of the teaching website did you use?', type: 'multi',
          options: ['Induction handbook','Teaching timetable','Session feedback and CPD certificates','Request a session or suggest a topic','Face ID / passkey sign-in','Instagram or links page','None of these'] },
        { id: 'C4', text: 'How easy was the website to use?', type: 'scale', scaleMin: 1, scaleMax: 5, minLabel: 'Very hard', maxLabel: 'Very easy', na: 'Didn\'t use it' },
        { id: 'C5', text: 'Overall, how supported did you feel during this rotation?', type: 'scale', scaleMin: 1, scaleMax: 5, minLabel: 'Not supported', maxLabel: 'Very supported' },
        { id: 'C6', text: 'What do you wish you had known on day one?', type: 'text', long: true, optional: true, placeholder: 'This is the question that most improves the handbook' },
        { id: 'C7', text: 'What was the best thing about the rotation, and what one thing would you change for the next starters?', type: 'text', long: true, optional: true, placeholder: 'Optional' },
      ]},
    ],
  }
};

// Pre/post arms are paired by key so the card, the results view and the CSV
// export all stay in step when an arm is added.
const SURVEY_PRE_FORMS  = ['staff', 'teacher', 'trainee'];
const SURVEY_POST_FORMS = ['staff_post', 'teacher_post', 'trainee_post'];
const SURVEY_ALL_FORMS  = [...SURVEY_PRE_FORMS, ...SURVEY_POST_FORMS];
function isPostForm(formType) { return !!(SURVEY_FORMS[formType] || {}).isPost; }

// ===================== SURVEY STATE =====================
let surveyState = {
  formType: null,
  token: null,
  currentSection: -1, // -1 = respondent info, 0+ = sections
  answers: {},         // { questionId: answer }
  saving: false,
};

// ===================== SURVEY TOKEN =====================
function generateSurveyToken() {
  return 'sv_' + Date.now().toString(36) + '_' + Math.random().toString(36).substr(2, 6);
}

// ===================== SURVEY INVITES =====================
// An invite token says WHO WAS ASKED. It is never sent to save_survey_answer
// and never stored beside an answer — survey_responses keeps the random
// 'sv_...' respondent token above. All this buys us is the ability to stop
// emailing people who have already replied.
let _surveyInvite = null;

async function surveyInviteRpc(fn, body) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST', headers, body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(`${fn} failed: ${res.status}`);
  const rows = await res.json();
  return Array.isArray(rows) ? rows[0] : rows;
}

async function openSurveyFromInvite(inviteToken) {
  let info = null;
  try {
    info = await surveyInviteRpc('check_survey_invite', { p_token: inviteToken });
  } catch (e) {
    logError('survey_invite_check', e, {});
  }

  // Not a survey invite at all. Return false so the caller can decide — the
  // ?invite= parameter is shared with the account-invite flow, and only the
  // caller knows whether both lookups have now missed.
  if (!info || !info.valid) return false;

  if (info.already_completed) {
    _surveyInvite = null;
    switchView('survey');
    document.getElementById('surveyView').innerHTML = `
      <div style="max-width:520px;margin:60px auto;text-align:center;padding:30px;">
        <div style="font-size:48px;margin-bottom:12px;">👍</div>
        <h2 style="color:var(--nhs-dark-blue);margin-bottom:12px;">Already done — thank you</h2>
        <p style="font-size:15px;color:var(--nhs-grey);">
          Our records show this survey has been completed${info.first_name ? ', ' + info.first_name : ''}.
          There's nothing else you need to do.</p>
        <p style="font-size:12px;color:var(--nhs-grey);margin-top:18px;">
          We can see that you replied, but not what you said — answers are stored
          separately from invitations.</p>
      </div>`;
    return true;
  }

  _surveyInvite = inviteToken;
  openSurvey(info.form_type);
  // Recorded here, not in check_survey_invite — the sender calls that one on
  // every invite before mailing, which would mark them all opened before
  // anybody had seen them.
  surveyInviteRpc('mark_survey_invite_opened', { p_token: inviteToken })
    .catch(e => logError('survey_invite_open', e, {}));
  return true;
}

// Called once the survey is finished. Sends ONLY the invite token — no
// respondent token, no answers — so the two can never be joined up.
async function markSurveyInviteComplete() {
  if (!_surveyInvite) return;
  const tok = _surveyInvite;
  _surveyInvite = null;
  try {
    await surveyInviteRpc('complete_survey_invite', { p_token: tok });
  } catch (e) {
    // Worst case they get one more reminder; never block the thank-you screen.
    logError('survey_invite_complete', e, {});
  }
}

// ===================== LAUNCH SURVEY =====================
function openSurvey(formType, token) {
  const form = SURVEY_FORMS[formType];
  if (!form) { showToast('Unknown survey type'); return; }
  surveyState = {
    formType,
    token: token || generateSurveyToken(),
    currentSection: -1,
    answers: {},
    saving: false,
  };
  logQI(form.qiEvent || (isPostForm(formType) ? 'post_survey_started' : 'baseline_survey_started'),
        { metadata: { form: formType, token: surveyState.token } });
  renderSurvey();
  switchView('survey');
  document.querySelector('.nav-bar').style.display = 'none';
}

// ===================== RENDER SURVEY =====================
function renderSurvey() {
  const form = SURVEY_FORMS[surveyState.formType];
  const container = document.getElementById('surveyView');
  const totalSections = form.sections.length + 1; // +1 for respondent info
  const currentIdx = surveyState.currentSection + 1; // -1 becomes 0
  const progress = Math.round((currentIdx / totalSections) * 100);

  // Both arms render through this one template, so the heading and the
  // before/after badge have to follow the form — they were hardcoded to the
  // pre-platform wording, so a post survey collected the right answers under a
  // header that said the opposite.
  const isPost = isPostForm(surveyState.formType);
  const armTitle = form.headerTitle || (isPost ? 'Post-Platform Follow-Up Survey' : 'Pre-Platform Baseline Survey');
  const armBadge = form.headerBadge || (isPost
    ? '⏩ About your experience SINCE the teaching website'
    : '⏪ About your experience BEFORE the teaching website');

  let html = `
    <div class="survey-container">
      <div class="survey-header">
        <div style="font-size:32px;margin-bottom:6px;">${form.icon}</div>
        <h2>${armTitle}</h2>
        <p>${form.title}</p>
        <p style="opacity:0.9;font-size:12px;margin-top:4px;background:rgba(255,255,255,0.15);display:inline-block;padding:3px 12px;border-radius:12px;">${armBadge}</p>
        <div class="survey-progress">
          <div class="survey-progress-bar" style="width:${progress}%"></div>
        </div>
        <div class="survey-progress-label">${currentIdx} of ${totalSections} sections completed</div>
      </div>
      <div class="survey-body">`;

  if (surveyState.currentSection === -1) {
    // Respondent info section
    html += renderRespondentSection(form);
  } else if (surveyState.currentSection < form.sections.length) {
    // Question sections
    html += renderQuestionSection(form.sections[surveyState.currentSection]);
  } else {
    // Complete
    html += renderSurveyComplete(form);
  }

  html += `</div></div>`;
  container.innerHTML = html;
}

function renderRespondentSection(form) {
  let html = `
    <div class="survey-section">
      <div class="survey-section-header">Your Details</div>
      ${form.intro ? `<p style="font-size:14px;color:var(--nhs-dark-blue);margin-bottom:16px;">${form.intro}</p>` : `<div style="font-size:13px;color:var(--nhs-dark-blue);margin-bottom:12px;padding:10px 14px;background:#e0f5fa;border-radius:var(--radius);">
        <strong>Important:</strong> This survey asks about your experience <strong>before</strong> the Southmead Surgical Teaching website was introduced in May 2026. Please answer based on how things worked before the platform.
      </div>
      <p style="font-size:13px;color:var(--nhs-grey);margin-bottom:16px;">All responses are anonymised. This data will be used in a QI project report.</p>`}`;

  form.respondentFields.forEach(field => {
    const req = !field.optional ? ' <span class="survey-required">*</span>' : '';
    html += `<div class="survey-question" data-field-id="_${field.id}">
      <label class="survey-q-label">${field.label}${req}</label>`;

    if (field.type === 'single' && field.options) {
      html += `<div class="survey-options">`;
      field.options.forEach(opt => {
        const sel = surveyState.answers['_' + field.id] === opt ? 'selected' : '';
        html += `<button class="survey-opt-btn ${sel}" onclick="selectSurveyAnswer('_${field.id}', '${esc(opt)}', 'single', this)">${esc(opt)}</button>`;
      });
      if (field.other) {
        html += `<div class="survey-other-wrap">
          <button class="survey-opt-btn ${(surveyState.answers['_' + field.id] || '').startsWith('Other:') ? 'selected' : ''}" onclick="toggleSurveyOther('_${field.id}', this)">Other</button>
          <input type="text" class="survey-other-input" id="other__${field.id}" placeholder="Please specify..."
            value="${((surveyState.answers['_' + field.id] || '').startsWith('Other:') ? surveyState.answers['_' + field.id].substring(7) : '')}"
            oninput="updateSurveyOther('_${field.id}', this.value)"
            style="display:${(surveyState.answers['_' + field.id] || '').startsWith('Other:') ? 'block' : 'none'}">
        </div>`;
      }
      html += `</div>`;
    } else if (field.type === 'text') {
      html += `<input type="text" class="survey-text-input" placeholder="${esc(field.placeholder || '')}"
        value="${esc(surveyState.answers['_' + field.id] || '')}"
        oninput="surveyState.answers['_${field.id}']=this.value;clearSurveyError('_${field.id}')">`;
    }

    html += `</div>`;
  });

  html += `<div class="survey-nav">
    <div></div>
    <button class="btn btn-green survey-next-btn" onclick="surveyNextSection()">Next Section →</button>
  </div></div>`;
  return html;
}

function renderQuestionSection(section) {
  let html = `
    <div class="survey-section">
      <div class="survey-section-header">Section ${section.id}: ${section.title}</div>`;

  section.questions.forEach(q => {
    const req = !q.optional ? ' <span class="survey-required">*</span>' : '';
    html += `<div class="survey-question" data-q-id="${q.id}">
      <label class="survey-q-label">${q.id}. ${esc(q.text)}${req}</label>`;

    if (q.type === 'single') {
      html += `<div class="survey-options">`;
      q.options.forEach(opt => {
        const sel = surveyState.answers[q.id] === opt ? 'selected' : '';
        html += `<button class="survey-opt-btn ${sel}" data-val="${esc(opt)}" onclick="selectSurveyAnswer('${q.id}', this.dataset.val, 'single', this)">${esc(opt)}</button>`;
      });
      if (q.other) {
        html += renderOtherInput(q.id);
      }
      html += `</div>`;
    } else if (q.type === 'multi') {
      html += `<div class="survey-options">
        <div style="font-size:11px;color:var(--nhs-grey);margin-bottom:6px;">Tick all that apply</div>`;
      q.options.forEach(opt => {
        const answers = surveyState.answers[q.id] ? surveyState.answers[q.id].split('||') : [];
        const sel = answers.includes(opt) ? 'selected' : '';
        html += `<button class="survey-opt-btn ${sel}" data-val="${esc(opt)}" onclick="selectSurveyAnswer('${q.id}', this.dataset.val, 'multi', this)">${esc(opt)}</button>`;
      });
      if (q.other) {
        html += renderOtherInput(q.id);
      }
      html += `</div>`;
    } else if (q.type === 'scale') {
      html += `<div class="survey-scale">
        <span class="survey-scale-label">${q.minLabel}</span>
        <div class="survey-scale-btns">`;
      for (let i = q.scaleMin; i <= q.scaleMax; i++) {
        const sel = surveyState.answers[q.id] === String(i) ? 'selected' : '';
        const _r = (i - q.scaleMin) / (q.scaleMax - q.scaleMin);
        const colorClass = _r < 0.3 ? 'low' : (_r < 0.65 ? 'mid' : 'high');
        html += `<button class="scale-btn ${sel} ${sel ? colorClass : ''}" onclick="selectSurveyAnswer('${q.id}', '${i}', 'single', this)">${i}</button>`;
      }
      if (q.na) {
        html += `<button class="survey-opt-btn ${surveyState.answers[q.id] === q.na ? 'selected' : ''}" data-val="${esc(q.na)}" onclick="selectSurveyAnswer('${q.id}', this.dataset.val, 'single', this)">${esc(q.na)}</button>`;
      }
      html += `</div>
        <span class="survey-scale-label">${q.maxLabel}</span>
      </div>`;
    } else if (q.type === 'text') {
      if (q.long) {
        html += `<textarea class="survey-text-area" rows="3" placeholder="${esc(q.placeholder || '')}"
          oninput="surveyState.answers['${q.id}']=this.value;clearSurveyError('${q.id}')">${esc(surveyState.answers[q.id] || '')}</textarea>`;
      } else {
        html += `<input type="text" class="survey-text-input" placeholder="${esc(q.placeholder || '')}"
          value="${esc(surveyState.answers[q.id] || '')}"
          oninput="surveyState.answers['${q.id}']=this.value;clearSurveyError('${q.id}')">`;
      }
    }

    html += `</div>`;
  });

  const form = SURVEY_FORMS[surveyState.formType];
  const isLast = surveyState.currentSection === form.sections.length - 1;

  html += `<div class="survey-nav">
    <button class="btn btn-outline survey-back-btn" style="color:var(--nhs-grey);border-color:var(--nhs-pale-grey);" onclick="surveyPrevSection()">← Back</button>
    <button class="btn ${isLast ? 'btn-green' : 'btn-green'} survey-next-btn" onclick="${isLast ? 'submitSurvey()' : 'surveyNextSection()'}">
      ${isLast ? 'Submit Survey ✓' : 'Next Section →'}
    </button>
  </div></div>`;
  return html;
}

function renderOtherInput(qId) {
  const currentVal = surveyState.answers[qId] || '';
  const multiVals = currentVal.split('||');
  const hasOther = multiVals.some(v => v.startsWith('Other:'));
  const otherText = hasOther ? multiVals.find(v => v.startsWith('Other:')).substring(7) : '';

  return `<div class="survey-other-wrap">
    <button class="survey-opt-btn ${hasOther ? 'selected' : ''}" onclick="toggleSurveyOther('${qId}', this)">Other</button>
    <input type="text" class="survey-other-input" id="other_${qId}" placeholder="Please specify..."
      value="${esc(otherText)}"
      oninput="updateSurveyOther('${qId}', this.value)"
      style="display:${hasOther ? 'block' : 'none'}">
  </div>`;
}

function renderSurveyComplete(form) {
  return `
    <div class="survey-complete">
      <div style="font-size:48px;margin-bottom:12px;">✅</div>
      <h3>Thank You!</h3>
      <p>${form.completeText || 'Your responses have been recorded. All data will be anonymised in any publications or presentations.'}</p>
      <p style="font-size:13px;color:var(--nhs-grey);margin-top:12px;">Project Lead: Dr Suketu Batra — supervised by Mr Nitin Arvind, Surgical Tutor</p>
      <button class="btn btn-green" style="margin-top:20px;padding:12px 32px;" onclick="closeSurvey()">Close</button>
    </div>`;
}

// ===================== ANSWER HANDLING =====================
function selectSurveyAnswer(qId, value, type, btn) {
  clearSurveyError(qId);
  if (type === 'single') {
    surveyState.answers[qId] = value;
    // Visual: deselect siblings (covers both option buttons and scale buttons), then select this
    btn.parentElement.querySelectorAll('.survey-opt-btn, .scale-btn').forEach(b => {
      b.classList.remove('selected', 'low', 'mid', 'high');
    });
    btn.classList.add('selected');
    // For scales, add color class
    if (btn.classList.contains('scale-btn')) {
      const sibs = Array.from(btn.parentElement.querySelectorAll('.scale-btn'));
      const r = sibs.length > 1 ? sibs.indexOf(btn) / (sibs.length - 1) : 1;
      btn.classList.add(r < 0.3 ? 'low' : (r < 0.65 ? 'mid' : 'high'));
    }
  } else if (type === 'multi') {
    let current = surveyState.answers[qId] ? surveyState.answers[qId].split('||') : [];
    if (current.includes(value)) {
      current = current.filter(v => v !== value);
      btn.classList.remove('selected');
    } else {
      current.push(value);
      btn.classList.add('selected');
    }
    surveyState.answers[qId] = current.filter(v => v).join('||');
  }
  // Auto-save this answer
  saveSurveyAnswer(qId);
}

function toggleSurveyOther(qId, btn) {
  const input = document.getElementById('other_' + qId) || document.getElementById('other_' + qId.substring(1));
  if (!input) return;
  const isSelected = btn.classList.contains('selected');

  if (isSelected) {
    btn.classList.remove('selected');
    input.style.display = 'none';
    // Remove Other from answer
    let current = (surveyState.answers[qId] || '').split('||');
    current = current.filter(v => !v.startsWith('Other:'));
    surveyState.answers[qId] = current.filter(v => v).join('||');
    saveSurveyAnswer(qId);
  } else {
    btn.classList.add('selected');
    input.style.display = 'block';
    input.focus();
  }
}

function updateSurveyOther(qId, text) {
  let current = (surveyState.answers[qId] || '').split('||');
  current = current.filter(v => !v.startsWith('Other:'));
  if (text.trim()) current.push('Other: ' + text.trim());
  surveyState.answers[qId] = current.filter(v => v).join('||');
  // Debounce save
  clearTimeout(window._surveyOtherTimer);
  window._surveyOtherTimer = setTimeout(() => saveSurveyAnswer(qId), 500);
}

// ===================== SAVE INDIVIDUAL ANSWER =====================
async function saveSurveyAnswer(qId) {
  if (isDemoMode) { showDemoToast('Save survey answer'); return; }
  const answer = surveyState.answers[qId];
  if (!answer) return;

  // Determine grade and placement from respondent fields
  const grade = surveyState.answers['_grade'] || '';
  const placement = surveyState.answers['_placement'] || surveyState.answers['_specialty'] || '';

  try {
    // Saved via SECURITY DEFINER RPC (not a direct REST upsert). PostgREST's
    // ON CONFLICT upsert requires anon SELECT+UPDATE RLS on survey_responses,
    // which would expose all responses to the public anon key. The RPC keeps the
    // table write-only for the public and performs the upsert server-side.
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/save_survey_answer`, {
      method: 'POST',
      headers: {
        ...headers,
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        p_form_type: surveyState.formType,
        p_respondent_token: surveyState.token,
        p_question_id: qId,
        p_answer: answer,
        p_grade: grade,
        p_placement: placement,
        p_source: 'web',
      })
    });
    if (!res.ok) {
      console.warn('Survey save warning:', res.status);
      // Surface save failures immediately (was silent until v3.9.3) so an outage is visible in the Error Log.
      try { logError('survey_save', `Survey answer save failed: HTTP ${res.status}`, { form: surveyState.formType, token: surveyState.token, question_id: qId, status: res.status, source: 'web' }); } catch(_) {}
    } else {
      logQI(isPostForm(surveyState.formType) ? 'post_survey_question_answered' : 'baseline_survey_question_answered',
            { metadata: { form: surveyState.formType, q: qId, grade, placement } });
    }
  } catch(e) {
    console.error('Survey save error:', e);
    try { logError('survey_save', e, { form: surveyState.formType, token: surveyState.token, question_id: qId, source: 'web' }); } catch(_) {}
  }
}

// ===================== VALIDATION =====================
function validateCurrentSection() {
  const form = SURVEY_FORMS[surveyState.formType];
  const missing = [];

  if (surveyState.currentSection === -1) {
    // Validate respondent fields
    form.respondentFields.forEach(field => {
      if (field.optional) return;
      const val = surveyState.answers['_' + field.id];
      if (!val || !val.trim()) missing.push('_' + field.id);
    });
  } else if (surveyState.currentSection < form.sections.length) {
    // Validate question section
    const section = form.sections[surveyState.currentSection];
    section.questions.forEach(q => {
      if (q.optional) return;
      const val = surveyState.answers[q.id];
      if (!val || !val.trim()) missing.push(q.id);
    });
  }

  return missing;
}

function showValidationErrors(missingIds) {
  // Clear previous errors
  document.querySelectorAll('.survey-question.error').forEach(el => el.classList.remove('error'));

  // Add error class to missing questions
  missingIds.forEach(id => {
    const el = document.querySelector(`[data-field-id="${id}"], [data-q-id="${id}"]`);
    if (el) el.classList.add('error');
  });

  // Scroll to first error
  const firstError = document.querySelector('.survey-question.error');
  if (firstError) {
    firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  showToast('Please answer all required questions');
}

function clearSurveyError(qId) {
  const el = document.querySelector(`[data-field-id="${qId}"], [data-q-id="${qId}"]`);
  if (el) el.classList.remove('error');
}

// ===================== NAVIGATION =====================
function surveyNextSection() {
  const form = SURVEY_FORMS[surveyState.formType];

  // Validate current section before advancing
  const missing = validateCurrentSection();
  if (missing.length) {
    showValidationErrors(missing);
    return;
  }

  if (surveyState.currentSection < form.sections.length) {
    // Save all respondent fields if leaving respondent section
    if (surveyState.currentSection === -1) {
      form.respondentFields.forEach(f => {
        if (surveyState.answers['_' + f.id]) saveSurveyAnswer('_' + f.id);
      });
    }
    saveSectionTexts(form, surveyState.currentSection);
    surveyState.currentSection++;
    renderSurvey();
    window.scrollTo(0, 0);
  }
}

// Free-text answers only change on typing, so nothing saved them until the final
// section — text questions in any earlier section were silently dropped.
function saveSectionTexts(form, idx) {
  const sec = form.sections[idx];
  if (!sec) return;
  sec.questions.forEach(q => {
    if (q.type === 'text' && surveyState.answers[q.id]) saveSurveyAnswer(q.id);
  });
}

function surveyPrevSection() {
  if (surveyState.currentSection > -1) {
    saveSectionTexts(SURVEY_FORMS[surveyState.formType], surveyState.currentSection);
    surveyState.currentSection--;
    renderSurvey();
    window.scrollTo(0, 0);
  }
}

async function submitSurvey() {
  const form = SURVEY_FORMS[surveyState.formType];

  // Validate last section before submitting
  const missing = validateCurrentSection();
  if (missing.length) {
    showValidationErrors(missing);
    return;
  }

  // Save any remaining text fields
  const lastSection = form.sections[form.sections.length - 1];
  lastSection.questions.forEach(q => {
    if ((q.type === 'text') && surveyState.answers[q.id]) {
      saveSurveyAnswer(q.id);
    }
  });

  // Mark completion
  surveyState.currentSection = form.sections.length;
  logQI(form.qiDoneEvent || (isPostForm(surveyState.formType) ? 'post_survey_completed' : 'baseline_survey_completed'),
        { metadata: { form: surveyState.formType, token: surveyState.token, answer_count: Object.keys(surveyState.answers).length } });
  markSurveyInviteComplete();
  renderSurvey();
  window.scrollTo(0, 0);
}

function closeSurvey() {
  document.querySelector('.nav-bar').style.display = '';
  switchView(isAdmin ? 'adminDash' : 'list');
}

// ===================== EMAIL ONE-CLICK HANDLER =====================
async function handleSurveyEmailClick() {
  const params = new URLSearchParams(window.location.search);
  if (!params.get('survey_answer')) return false;

  const formType = params.get('form');
  const qId = params.get('q');
  const answer = params.get('a');
  const token = params.get('token');

  if (!formType || !qId || !answer || !token) {
    showActionLanding('Invalid Survey Link', 'This link appears to be invalid. Please use the full survey form instead.', 'error');
    return true;
  }

  // Save this single answer via SECURITY DEFINER RPC (keeps table write-only for anon)
  if (!isDemoMode) {
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/save_survey_answer`, {
        method: 'POST',
        headers: {
          ...headers,
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify({
          p_form_type: formType,
          p_respondent_token: token,
          p_question_id: qId,
          p_answer: decodeURIComponent(answer),
          p_source: 'email',
        })
      });
      if (!res.ok) {
        try { logError('survey_save', `Survey answer save failed: HTTP ${res.status}`, { form: formType, token, question_id: qId, status: res.status, source: 'email' }); } catch(_) {}
      }
    } catch(e) {
      console.error('Email survey save error:', e);
      try { logError('survey_save', e, { form: formType, token, question_id: qId, source: 'email' }); } catch(_) {}
    }
  }

  // Show confirmation and link to full survey
  const form = SURVEY_FORMS[formType];
  const formTitle = form ? form.title : formType;
  showActionLanding(
    'Answer Recorded!',
    `<p>Thank you — your response has been saved.</p>
     <p style="font-size:13px;color:var(--nhs-grey);margin-top:8px;">Question: <strong>${esc(qId)}</strong><br>Your answer: <strong>${esc(decodeURIComponent(answer))}</strong></p>
     <div style="margin-top:20px;padding:16px;background:var(--nhs-bg);border-radius:8px;text-align:center;">
       <p style="font-size:14px;font-weight:600;color:var(--nhs-dark-blue);margin-bottom:10px;">Want to complete the full survey?</p>
       <p style="font-size:13px;color:var(--nhs-grey);margin-bottom:12px;">It takes ${form ? form.timeEstimate : 'a few minutes'} — mostly tick-box questions.</p>
       <button class="btn btn-green" style="padding:10px 28px;" onclick="document.querySelector('.nav-bar').style.display='none';openSurvey('${formType}','${esc(token)}')">Complete Full Survey</button>
     </div>`,
    'success'
  );
  return true;
}

// ===================== HOMEPAGE CARD =====================
// Two arms of the same QI study, as a pair of compact pills. They were two
// full-width cards with six buttons showing on every page; that is a lot of
// permanent furniture for something most people fill in once. Tapping a pill
// reveals its three role choices inline and collapses the other.
function renderSurveyCard() {
  // Sizing lives in .survey-pill (styles.css) so the mobile media query can
  // shrink them onto one row; only the per-arm colour stays inline.
  const pill = (id, colorVar, icon, label) =>
    `<button id="surveyPill_${id}" class="survey-pill" onclick="toggleSurveyPill('${id}')"
       style="border:1px solid var(--${colorVar});color:var(--${colorVar});">
       <span class="survey-pill-icon" style="font-size:14px;">${icon}</span>${label}</button>`;

  return `
    <div style="max-width:1100px;margin:14px auto 0;padding:0 16px;text-align:center;">
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
        ${pill('pre', 'nhs-blue', '📊', 'Pre-platform survey')}
        ${pill('post', 'nhs-green', '📈', 'Post-platform survey')}
      </div>
      <div id="surveyPillExpand" style="display:none;margin-top:10px;"></div>
    </div>`;
}

const SURVEY_PILL_ARMS = {
  pre:  { colorVar: 'nhs-blue',  blurb: 'How did teaching work <strong>before</strong> this website? Under 5 minutes.',
          forms: [['staff','Staff / Organiser'], ['teacher','Session Teacher'], ['trainee','Trainee']] },
  post: { colorVar: 'nhs-green', blurb: 'How is teaching working <strong>now</strong>? Same questions, so we can measure the difference.',
          forms: [['staff_post','Staff / Organiser'], ['teacher_post','Session Teacher'], ['trainee_post','Trainee']] }
};
let _openSurveyPill = null;

function toggleSurveyPill(which) {
  const host = document.getElementById('surveyPillExpand');
  if (!host) return;

  // Second tap on the open pill closes it.
  if (_openSurveyPill === which) {
    host.style.display = 'none';
    _openSurveyPill = null;
    paintSurveyPills();
    return;
  }

  const arm = SURVEY_PILL_ARMS[which];
  if (!arm) return;
  _openSurveyPill = which;
  host.style.display = '';
  host.innerHTML = `
    <div style="display:inline-block;background:var(--nhs-bg);border:1px solid var(--nhs-pale-grey);
                border-radius:12px;padding:12px 16px;max-width:520px;">
      <p style="font-size:12px;color:var(--nhs-grey);margin:0 0 9px;">${arm.blurb}</p>
      <div style="display:flex;gap:7px;justify-content:center;flex-wrap:wrap;">
        ${arm.forms.map(([ft, label]) =>
          `<button class="btn btn-outline" style="font-size:11.5px;padding:5px 12px;color:var(--${arm.colorVar});border-color:var(--${arm.colorVar});"
             onclick="openSurvey('${ft}')">${label}</button>`).join('')}
      </div>
    </div>`;
  paintSurveyPills();
}

// Fill the active pill so it reads as selected rather than just adjacent.
function paintSurveyPills() {
  Object.keys(SURVEY_PILL_ARMS).forEach(k => {
    const el = document.getElementById('surveyPill_' + k);
    if (!el) return;
    const on = _openSurveyPill === k;
    const c = SURVEY_PILL_ARMS[k].colorVar;
    el.style.background = on ? `var(--${c})` : 'transparent';
    el.style.color = on ? '#fff' : `var(--${c})`;
  });
}

// ===================== PRE/POST COMPARISON =====================
// The headline QI output: for every scale question that exists with the SAME
// id in both arms of a role, the mean before vs after and the change. Scale
// questions only — a mean is meaningful there, whereas averaging a multi-select
// isn't. Matching on id is why the post forms deliberately reuse baseline ids.
function renderPrePostComparison(byForm) {
  const mean = (vals) => {
    const nums = vals.map(v => parseFloat(v)).filter(n => !isNaN(n));
    return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null;
  };
  const answersById = (rows) => {
    const m = {};
    rows.forEach(r => { (m[r.question_id] = m[r.question_id] || []).push(r.answer); });
    return m;
  };

  let rows = '';
  SURVEY_PRE_FORMS.forEach((preFt, i) => {
    const postFt = SURVEY_POST_FORMS[i];
    const preForm = SURVEY_FORMS[preFt], postForm = SURVEY_FORMS[postFt];
    const preA = answersById(byForm[preFt] || []), postA = answersById(byForm[postFt] || []);

    const postScaleQs = {};
    postForm.sections.forEach(s => s.questions.forEach(q => { if (q.type === 'scale') postScaleQs[q.id] = q; }));

    preForm.sections.forEach(section => section.questions.forEach(q => {
      if (q.type !== 'scale' || !postScaleQs[q.id]) return;   // matched pairs only
      const mPre = mean(preA[q.id] || []), mPost = mean(postA[q.id] || []);
      if (mPre === null && mPost === null) return;
      const delta = (mPre !== null && mPost !== null) ? mPost - mPre : null;
      const fmt = (v, n) => v === null ? '<span style="color:var(--nhs-grey);">—</span>' : `${v.toFixed(1)} <span style="color:var(--nhs-grey);font-size:11px;">(n=${n})</span>`;
      // Most scales are "higher is better", but admin burden is inverted —
      // a rise there is a worse result, so colour by intent not by sign.
      const lowerIsBetter = /burdensome|difficult|disorganised/i.test(q.minLabel + ' ' + q.maxLabel) && /burdensome/i.test(q.maxLabel || '');
      let deltaCell = '<span style="color:var(--nhs-grey);">—</span>';
      if (delta !== null) {
        const good = lowerIsBetter ? delta < 0 : delta > 0;
        const color = Math.abs(delta) < 0.05 ? 'var(--nhs-grey)' : (good ? 'var(--nhs-green)' : 'var(--nhs-red)');
        deltaCell = `<strong style="color:${color};">${delta > 0 ? '+' : ''}${delta.toFixed(1)}</strong>`;
      }
      rows += `<tr>
        <td style="padding:8px;border-bottom:1px solid var(--nhs-mid-grey);font-size:12px;">
          <span style="color:var(--nhs-grey);">${preForm.icon}</span> ${q.text}
          ${lowerIsBetter ? '<span style="font-size:10px;color:var(--nhs-grey);"> (lower is better)</span>' : ''}
        </td>
        <td style="padding:8px;border-bottom:1px solid var(--nhs-mid-grey);text-align:center;font-size:12px;">${fmt(mPre, (preA[q.id] || []).length)}</td>
        <td style="padding:8px;border-bottom:1px solid var(--nhs-mid-grey);text-align:center;font-size:12px;">${fmt(mPost, (postA[q.id] || []).length)}</td>
        <td style="padding:8px;border-bottom:1px solid var(--nhs-mid-grey);text-align:center;font-size:13px;">${deltaCell}</td>
      </tr>`;
    }));
  });

  if (!rows) return '';
  return `
    <div class="survey-results-form" style="margin-bottom:24px;">
      <h4 style="color:var(--nhs-dark-blue);margin-bottom:4px;">📈 Pre vs Post — matched questions</h4>
      <p style="font-size:12px;color:var(--nhs-grey);margin:0 0 12px;">Mean score on questions asked identically in both arms. Blank where that arm has no responses yet.</p>
      <div style="overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;min-width:520px;">
          <thead><tr style="text-align:left;">
            <th style="padding:8px;font-size:11px;color:var(--nhs-grey);text-transform:uppercase;">Question</th>
            <th style="padding:8px;font-size:11px;color:var(--nhs-grey);text-transform:uppercase;text-align:center;">Before</th>
            <th style="padding:8px;font-size:11px;color:var(--nhs-grey);text-transform:uppercase;text-align:center;">After</th>
            <th style="padding:8px;font-size:11px;color:var(--nhs-grey);text-transform:uppercase;text-align:center;">Change</th>
          </tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>`;
}

// ===================== ADMIN RESULTS VIEW =====================
async function renderSurveyResults() {
  const container = document.getElementById('surveyResultsView');
  if (!container) return;

  container.innerHTML = '<div style="text-align:center;padding:40px;color:var(--nhs-grey);">Loading survey results...</div>';

  let responses = [];
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/survey_responses?select=*&order=submitted_at.desc`, {
      headers // global headers carry the admin JWT after login; survey_responses is authenticated-read only (anon key returns 0 rows under RLS)
    });
    responses = await res.json();
  } catch(e) {
    container.innerHTML = '<div style="text-align:center;padding:40px;color:var(--nhs-red);">Failed to load results.</div>';
    return;
  }

  if (!responses.length) {
    container.innerHTML = `
      <div style="text-align:center;padding:40px;">
        <div style="font-size:36px;margin-bottom:12px;">📊</div>
        <h3 style="color:var(--nhs-dark-blue);">No Survey Responses Yet</h3>
        <p style="color:var(--nhs-grey);font-size:13px;">Share the survey links with staff, teachers, and trainees to start collecting baseline data.</p>
        <div style="margin-top:16px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
          <button class="btn btn-outline" style="font-size:12px;color:var(--nhs-blue);border-color:var(--nhs-blue);" onclick="copySurveyLink('staff')">Copy Staff Link</button>
          <button class="btn btn-outline" style="font-size:12px;color:var(--nhs-blue);border-color:var(--nhs-blue);" onclick="copySurveyLink('teacher')">Copy Teacher Link</button>
          <button class="btn btn-outline" style="font-size:12px;color:var(--nhs-blue);border-color:var(--nhs-blue);" onclick="copySurveyLink('trainee')">Copy Trainee Link</button>
        </div>
        <button class="btn btn-green" style="font-size:13px;margin-top:16px;padding:10px 24px;" onclick="openSurveyEmailGenerator()">📧 Generate Survey Email</button>
      </div>`;
    return;
  }

  // Group by form type — built from SURVEY_ALL_FORMS so a new arm can't be
  // silently dropped on the floor here (post responses were invisible before).
  const byForm = {};
  SURVEY_ALL_FORMS.forEach(ft => { byForm[ft] = []; });
  responses.forEach(r => { if (byForm[r.form_type]) byForm[r.form_type].push(r); });

  // Count unique respondents
  const uniqueRespondents = (arr) => new Set(arr.map(r => r.respondent_token)).size;

  let html = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;flex-wrap:wrap;gap:12px;">
      <h3 style="color:var(--nhs-dark-blue);margin:0;">QI Survey Results — Pre &amp; Post Platform</h3>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-outline" style="font-size:12px;color:var(--nhs-blue);border-color:var(--nhs-blue);" onclick="copySurveyLink('staff')">Pre: Staff</button>
        <button class="btn btn-outline" style="font-size:12px;color:var(--nhs-blue);border-color:var(--nhs-blue);" onclick="copySurveyLink('teacher')">Pre: Teacher</button>
        <button class="btn btn-outline" style="font-size:12px;color:var(--nhs-blue);border-color:var(--nhs-blue);" onclick="copySurveyLink('trainee')">Pre: Trainee</button>
        <button class="btn btn-outline" style="font-size:12px;color:var(--nhs-green);border-color:var(--nhs-green);" onclick="copySurveyLink('staff_post')">Post: Staff</button>
        <button class="btn btn-outline" style="font-size:12px;color:var(--nhs-green);border-color:var(--nhs-green);" onclick="copySurveyLink('teacher_post')">Post: Teacher</button>
        <button class="btn btn-outline" style="font-size:12px;color:var(--nhs-green);border-color:var(--nhs-green);" onclick="copySurveyLink('trainee_post')">Post: Trainee</button>
        <button class="btn btn-green" style="font-size:12px;" onclick="openSurveyEmailGenerator()">📧 Generate Email</button>
        <button class="btn btn-green" style="font-size:12px;" onclick="exportSurveyCSV()">Export CSV</button>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:24px;">
      <div class="stat-card" style="text-align:center;padding:16px;">
        <div class="stat-num">${responses.length}</div>
        <div class="stat-label">Total Answers</div>
      </div>
      <div class="stat-card" style="text-align:center;padding:16px;">
        <div class="stat-num">${uniqueRespondents(responses)}</div>
        <div class="stat-label">Unique Respondents</div>
      </div>
      <div class="stat-card" style="text-align:center;padding:16px;">
        <div class="stat-num">${SURVEY_PRE_FORMS.reduce((n, ft) => n + uniqueRespondents(byForm[ft]), 0)}</div>
        <div class="stat-label">Pre-Platform Respondents</div>
      </div>
      <div class="stat-card" style="text-align:center;padding:16px;">
        <div class="stat-num">${SURVEY_POST_FORMS.reduce((n, ft) => n + uniqueRespondents(byForm[ft]), 0)}</div>
        <div class="stat-label">Post-Platform Respondents</div>
      </div>
    </div>
    ${renderPrePostComparison(byForm)}`;

  // Show per-question breakdown for each form
  SURVEY_ALL_FORMS.forEach(ft => {
    const form = SURVEY_FORMS[ft];
    const data = byForm[ft];
    if (!data.length) return;

    html += `<div class="survey-results-form">
      <h4 style="color:var(--nhs-dark-blue);margin-bottom:12px;">${form.icon} ${form.title} (${uniqueRespondents(data)} respondents)</h4>`;

    // Group answers by question_id
    const byQ = {};
    data.forEach(r => {
      if (!byQ[r.question_id]) byQ[r.question_id] = [];
      byQ[r.question_id].push(r.answer);
    });

    form.sections.forEach(section => {
      html += `<div style="margin-bottom:16px;">
        <div style="font-weight:600;font-size:13px;color:var(--nhs-blue);margin-bottom:8px;">Section ${section.id}: ${section.title}</div>`;
      section.questions.forEach(q => {
        const answers = byQ[q.id] || [];
        if (!answers.length) return;

        html += `<div style="margin-bottom:12px;padding:10px 14px;background:white;border-radius:var(--radius);border:1px solid var(--nhs-pale-grey);">
          <div style="font-size:13px;font-weight:600;margin-bottom:6px;">${q.id}. ${esc(q.text)}</div>`;

        if (q.type === 'scale') {
          const nums = answers.map(Number).filter(n => !isNaN(n));
          const avg = nums.length ? (nums.reduce((a,b) => a+b, 0) / nums.length).toFixed(1) : '—';
          const med = nums.length ? nums.sort((a,b) => a-b)[Math.floor(nums.length/2)] : '—';
          html += `<div style="font-size:13px;color:var(--nhs-grey);">n=${nums.length} · Mean: <strong>${avg}</strong> · Median: <strong>${med}</strong></div>`;
        } else if (q.type === 'single' || q.type === 'multi') {
          // Tally
          const tally = {};
          answers.forEach(a => {
            const parts = a.split('||');
            parts.forEach(p => { tally[p] = (tally[p] || 0) + 1; });
          });
          const sorted = Object.entries(tally).sort((a,b) => b[1] - a[1]);
          html += `<div style="font-size:12px;">`;
          sorted.forEach(([val, count]) => {
            const pct = answers.length ? Math.round((count / answers.length) * 100) : 0;
            html += `<div style="display:flex;align-items:center;gap:8px;margin-bottom:3px;">
              <div style="width:120px;height:8px;background:var(--nhs-pale-grey);border-radius:4px;overflow:hidden;">
                <div style="width:${pct}%;height:100%;background:var(--nhs-blue);border-radius:4px;"></div>
              </div>
              <span style="min-width:30px;text-align:right;">${pct}%</span>
              <span>${esc(val)} (${count})</span>
            </div>`;
          });
          html += `</div>`;
        } else {
          // Text answers
          html += `<div style="font-size:12px;color:var(--nhs-grey);">${answers.length} response(s)</div>`;
          answers.slice(0, 5).forEach(a => {
            html += `<div style="font-size:12px;padding:4px 8px;background:var(--nhs-bg);border-radius:4px;margin-top:4px;">"${esc(a)}"</div>`;
          });
          if (answers.length > 5) html += `<div style="font-size:11px;color:var(--nhs-grey);margin-top:4px;">...and ${answers.length - 5} more</div>`;
        }

        html += `</div>`;
      });
      html += `</div>`;
    });

    html += `</div>`;
  });

  container.innerHTML = html;
}

// ===================== UTILITIES =====================
function copySurveyLink(formType) {
  const url = SITE_URL + '?view=survey&type=' + formType;
  navigator.clipboard.writeText(url).then(() => showToast('Survey link copied!'));
}

// ===================== EMAIL GENERATOR =====================
const SURVEY_EMAIL_QUESTIONS = {
  teacher: { id: 'A2', text: 'How much notice were you usually given before a session?',
    options: ['Day of','1–2 days','3–7 days','1–2 weeks','>2 weeks'] },
  trainee: { id: 'B1', text: 'What proportion of teaching sessions did you attend?',
    options: ['<25%','25–50%','50–75%','>75%','Don\'t know'] },
  staff:   { id: 'A5', text: 'What proportion of scheduled sessions actually took place as planned?',
    options: ['<25%','25–50%','50–75%','75–90%','>90%','Don\'t know'] },
};

const SURVEY_CROSS_LINKS = {
  teacher: { text: 'Were you also on a surgical placement as a trainee?', link: 'trainee', label: 'Trainee Survey' },
  trainee: { text: 'Did you also teach any sessions during your time here?', link: 'teacher', label: 'Teacher Survey' },
  staff:   null, // organisers get both links manually
};

function openSurveyEmailGenerator() {
  const modal = document.getElementById('detailModal');
  let html = `
    <div style="max-width:540px;margin:0 auto;">
      <h3 style="color:var(--nhs-dark-blue);margin-bottom:16px;">Generate Survey Email</h3>
      <div style="display:flex;gap:12px;margin-bottom:16px;flex-wrap:wrap;">
        <div style="flex:1;min-width:200px;">
          <label style="font-size:13px;font-weight:600;display:block;margin-bottom:4px;">Recipient name</label>
          <input type="text" id="surveyEmailName" class="text-input" placeholder="e.g. Mr Arvind" style="width:100%;">
        </div>
        <div style="flex:1;min-width:160px;">
          <label style="font-size:13px;font-weight:600;display:block;margin-bottom:4px;">Survey type</label>
          <select id="surveyEmailType" class="text-input" style="width:100%;" onchange="previewSurveyEmail()">
            <option value="teacher">Teacher</option>
            <option value="trainee">Trainee</option>
            <option value="staff">Staff / Organiser</option>
          </select>
        </div>
      </div>
      <button class="btn btn-green" style="margin-bottom:16px;" onclick="previewSurveyEmail()">Generate Preview</button>
      <div id="surveyEmailPreview" style="border:1px solid var(--nhs-pale-grey);border-radius:var(--radius);padding:16px;background:white;margin-bottom:12px;font-size:13px;line-height:1.6;display:none;"></div>
      <div id="surveyEmailActions" style="display:none;gap:8px;">
        <button class="btn btn-green" onclick="copySurveyEmailHTML()">Copy HTML</button>
        <button class="btn btn-outline" style="color:var(--nhs-blue);border-color:var(--nhs-blue);" onclick="copySurveyEmailPlain()">Copy Plain Text</button>
      </div>
    </div>`;
  document.getElementById('detailBody').innerHTML = html;
  modal.querySelector('.modal-header h3').textContent = '📧 Survey Email Generator';
  document.getElementById('detailFooter').innerHTML = '';
  openModal('detailModal');
}

function previewSurveyEmail() {
  const name = document.getElementById('surveyEmailName').value.trim() || '[Name]';
  const formType = document.getElementById('surveyEmailType').value;
  const token = generateSurveyToken();
  const form = SURVEY_FORMS[formType];
  const eq = SURVEY_EMAIL_QUESTIONS[formType];
  const cross = SURVEY_CROSS_LINKS[formType];

  // Store token for copy
  window._surveyEmailToken = token;
  window._surveyEmailFormType = formType;
  window._surveyEmailName = name;

  const fullLink = `${SITE_URL}?view=survey&type=${formType}&token=${token}`;

  // Build inline question buttons
  let optionsHtml = eq.options.map(opt => {
    const url = `${SITE_URL}?survey_answer=1&form=${formType}&q=${eq.id}&a=${encodeURIComponent(opt)}&token=${token}`;
    return `<a href="${url}" style="display:inline-block;padding:8px 16px;margin:4px;background:#005eb8;color:white;text-decoration:none;border-radius:20px;font-size:13px;">${opt}</a>`;
  }).join('\n          ');

  let crossHtml = '';
  if (cross) {
    const crossLink = `${SITE_URL}?view=survey&type=${cross.link}`;
    crossHtml = `<p style="font-size:12px;color:#768692;margin-top:16px;padding-top:12px;border-top:1px solid #e8edee;">
      ${cross.text} If so, please also fill the <a href="${crossLink}" style="color:#005eb8;">${cross.label}</a> — it covers a separate set of questions.</p>`;
  } else {
    // Staff get both links
    crossHtml = `<p style="font-size:12px;color:#768692;margin-top:16px;padding-top:12px;border-top:1px solid #e8edee;">
      If you also taught sessions or were on placement as a trainee, please fill those forms too:<br>
      <a href="${SITE_URL}?view=survey&type=teacher" style="color:#005eb8;">Teacher Survey</a> ·
      <a href="${SITE_URL}?view=survey&type=trainee" style="color:#005eb8;">Trainee Survey</a></p>`;
  }

  const emailHtml = `<div style="font-family:Arial,sans-serif;max-width:520px;color:#231f20;line-height:1.6;">
    <p>Hi ${esc(name)},</p>
    <p>As part of a QI project on surgical teaching at Southmead, I'm collecting baseline data on how things worked <strong>before</strong> the teaching website was introduced.</p>
    <p>Quick question to start — <strong>${esc(eq.text)}</strong></p>
    <div style="text-align:center;margin:16px 0;">
      ${optionsHtml}
    </div>
    <p style="font-size:12px;color:#768692;text-align:center;">Just tap one — your answer is saved instantly.</p>
    <div style="margin:20px 0;padding:16px;background:#f0f4f5;border-radius:8px;text-align:center;">
      <p style="font-size:14px;font-weight:600;color:#003087;margin-bottom:8px;">Complete the full survey</p>
      <p style="font-size:12px;color:#768692;margin-bottom:12px;">Mostly tick-box, takes ${form.timeEstimate}.</p>
      <a href="${fullLink}" style="display:inline-block;padding:10px 28px;background:#009639;color:white;text-decoration:none;border-radius:6px;font-weight:600;">Open Full Survey →</a>
    </div>
    <p style="font-size:12px;color:#768692;">All responses are anonymised. This data will be used in a QI project report supervised by Mr Nitin Arvind.</p>
    ${crossHtml}
    <p style="margin-top:16px;">Thanks,<br>Suketu</p>
  </div>`;

  document.getElementById('surveyEmailPreview').innerHTML = emailHtml;
  document.getElementById('surveyEmailPreview').style.display = 'block';
  document.getElementById('surveyEmailActions').style.display = 'flex';
}

function copySurveyEmailHTML() {
  const preview = document.getElementById('surveyEmailPreview');
  const range = document.createRange();
  range.selectNodeContents(preview);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
  document.execCommand('copy');
  sel.removeAllRanges();
  showToast('Email copied — paste into Gmail compose');
}

function copySurveyEmailPlain() {
  const formType = window._surveyEmailFormType;
  const name = window._surveyEmailName || '[Name]';
  const token = window._surveyEmailToken;
  const form = SURVEY_FORMS[formType];
  const eq = SURVEY_EMAIL_QUESTIONS[formType];
  const cross = SURVEY_CROSS_LINKS[formType];
  const fullLink = `${SITE_URL}?view=survey&type=${formType}&token=${token}`;

  let text = `Hi ${name},\n\nAs part of a QI project on surgical teaching at Southmead, I'm collecting baseline data on how things worked before the teaching website was introduced.\n\n`;
  text += `Quick question: ${eq.text}\n\n`;
  eq.options.forEach(opt => {
    text += `→ ${opt}: ${SITE_URL}?survey_answer=1&form=${formType}&q=${eq.id}&a=${encodeURIComponent(opt)}&token=${token}\n`;
  });
  text += `\nFull survey (${form.timeEstimate}, mostly tick-box):\n${fullLink}\n\n`;
  text += `All responses are anonymised. QI report supervised by Mr Nitin Arvind.\n\n`;
  if (cross) {
    text += `${cross.text} If so, also fill: ${SITE_URL}?view=survey&type=${cross.link}\n\n`;
  } else {
    text += `If you also taught sessions or were on placement:\nTeacher: ${SITE_URL}?view=survey&type=teacher\nTrainee: ${SITE_URL}?view=survey&type=trainee\n\n`;
  }
  text += `Thanks,\nSuketu`;

  navigator.clipboard.writeText(text).then(() => showToast('Plain text email copied'));
}

async function exportSurveyCSV() {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/survey_responses?select=*&order=submitted_at.asc`, {
      headers // global headers carry the admin JWT after login; survey_responses is authenticated-read only (anon key returns 0 rows under RLS)
    });
    const data = await res.json();
    if (!data.length) { showToast('No data to export'); return; }

    const csvHeaders = ['form_type','respondent_token','question_id','answer','grade','placement','source','submitted_at'];
    let csv = csvHeaders.join(',') + '\n';
    data.forEach(r => {
      csv += csvHeaders.map(h => {
        let val = (r[h] || '').toString().replace(/"/g, '""');
        return `"${val}"`;
      }).join(',') + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `qi_survey_responses_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('CSV exported');
  } catch(e) {
    showToast('Export failed');
    console.error(e);
  }
}
