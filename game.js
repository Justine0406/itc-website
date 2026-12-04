(function () {
  var BEST_SCORE_KEY = 'ctrlfreak-highscore';
  var BEST_RANK_KEY = 'ctrlfreak-bestrank';
  var ROUNDS_PER_RUN = 8;
  var MAX_SHIELDS = 3;

  var SCENARIOS = [
    {
      channel: 'School Email',
      sender: 'Scholarship Office <stipend-release@batstateu-claim-form.net>',
      subject: 'URGENT: Unclaimed Semester Allowance (Expires in 2 Hours)',
      body: 'Your CHED/University allowance of PHP 5,000 is pending release. Confirm your GCash MPIN and Student Portal password immediately or your slot will be forfeited today.',
      link: 'http://batstateu-claim-form.net/verify-mpin',
      clue: 'Reply-To domain is "batstateu-claim-form.net" (unaffiliated external domain, HTTP without TLS) and asks for your secret MPIN + password.',
      isPhish: true,
      concept: 'Phishing & Urgent Social Engineering',
      explanation: 'Trap! Official university offices never ask for your GCash MPIN or portal password, and they do not use random ".net" domains with 2-hour forfeiture threats.'
    },
    {
      channel: 'School Email',
      sender: 'Alangilan Library <library.alangilan@g.batstate-u.edu.ph>',
      subject: 'Courtesy Reminder: Borrowed Book Due This Friday',
      body: 'Good day! This is a friendly reminder that "Introduction to Computing (3rd Ed.)" is due for return at the CICS Library counter this Friday by 5:00 PM. No online action is required.',
      link: 'No external links attached',
      clue: 'Verified "@g.batstate-u.edu.ph" university domain, calm tone, no suspicious links, and asks for zero login credentials.',
      isPhish: false,
      concept: 'Verify Information',
      explanation: 'Legit! It comes from the official university domain, makes no urgent threats, and does not ask you to click an unfamiliar login link.'
    },
    {
      channel: 'Campus Chat DM',
      sender: 'Messenger — Classmate Account',
      subject: 'Direct Message in Group Chat',
      body: 'bro omg is this you in the viral CICS hallway video?? 😭 log in with your FB account to watch before admin deletes it!',
      link: 'https://campus-reels-watch.xyz/fb-login',
      clue: 'Redirects to "campus-reels-watch.xyz/fb-login" — a fake Facebook login page used by hijacked accounts to steal credentials.',
      isPhish: true,
      concept: 'Phishing & Account Takeover',
      explanation: 'Trap! Even when a message comes from a friend\'s account, "is this you in this video" links asking you to log in on a ".xyz" site are classic account-hijacking traps.'
    },
    {
      channel: 'Portal Notice',
      sender: 'ICT Services <ict.support@g.batstate-u.edu.ph>',
      subject: 'Scheduled Student Portal Maintenance — Sunday 12:00 AM–3:00 AM',
      body: 'Please be advised that the Student Portal will undergo routine database backup and server maintenance this Sunday from 12:00 AM to 3:00 AM. Save your coursework ahead of time.',
      link: 'Official announcement banner (no login prompt)',
      clue: 'Signed by official ICT Services domain; informs students ahead of planned downtime without requesting any personal data.',
      isPhish: false,
      concept: 'CIA Triad — Availability',
      explanation: 'Legit! Planned maintenance and backups keep school platforms reliable (Availability) and never ask you to type credentials into an email link.'
    },
    {
      channel: 'School Email',
      sender: 'Anon Senior <leaked-reviewers@proton-drop.org>',
      subject: 'FWD: CS 1101 Final_Exam_AnswerKey_2026.pdf.exe',
      body: 'Hey freshies, someone leaked tomorrow\'s CC 100 departmental exam! Download and run the attached file on your laptop to view the unlocked PDF.',
      link: 'Attachment: Final_Exam_AnswerKey_2026.pdf.exe (4.8 MB executable)',
      clue: 'Double file extension ending in ".exe" (Windows executable program, not a PDF) sent from an anonymous external address.',
      isPhish: true,
      concept: 'Malware & Digital Ethics',
      explanation: 'Trap! Attackers hide malware/trojans behind ".pdf.exe" double extensions and academic-cheating bait to infect student laptops.'
    },
    {
      channel: 'Security Alert',
      sender: 'Google <no-reply@accounts.google.com>',
      subject: 'Security alert: New sign-in on Windows Lab PC',
      body: 'Your Google Workspace account was just signed in on a Windows computer. If this was you in the computer lab, you can safely ignore this email. Remember to log out after class!',
      link: 'No action link required',
      clue: 'Standard automated alert triggered right after signing in; does not demand your password or force you onto an external website.',
      isPhish: false,
      concept: 'Data Protection & Access Control',
      explanation: 'Legit! Real sign-in notifications tell you no action is needed if you recognize the login—just remember to sign out of shared lab PCs.'
    },
    {
      channel: 'Wi-Fi Popup',
      sender: 'Open Network: "FREE_BSU_ULTRAFAST_5G"',
      subject: 'Captive Portal — Sign In Required',
      body: 'To unlock free unlimited high-speed internet, enter your personal Gmail address AND your Gmail password below to verify your student identity.',
      link: 'http://192.168.4.1/gmail-password-check.html',
      clue: 'Unsecured open hotspot asking for your actual Gmail password over unencrypted HTTP.',
      isPhish: true,
      concept: 'CIA Triad — Confidentiality',
      explanation: 'Trap! Rogue "Evil Twin" Wi-Fi hotspots impersonate campus Wi-Fi to harvest email passwords. Never type your real email password into an unknown Wi-Fi popup.'
    },
    {
      channel: 'Campus Chat DM',
      sender: 'CS 1101 Class Mayor (Official Section GC)',
      subject: 'Lab Activity Reminder',
      body: 'Hi everyone! Sir uploaded Lab Exercise 5 on our official Google Classroom. Please open your Google Classroom app directly and check the Classwork tab before Friday 5 PM.',
      link: 'No external link — directs you to open the official app yourself',
      clue: 'Matches in-class announcement and instructs students to open their own bookmarked/official app directly rather than clicking a strange link.',
      isPhish: false,
      concept: 'Responsible Digital Citizenship',
      explanation: 'Legit! Telling classmates to open the official Google Classroom app directly (instead of clicking shortened links) is a safe best practice.'
    },
    {
      channel: 'SMS Alert',
      sender: '+63 994 019 8821 (Unknown Number)',
      subject: 'Text Message',
      body: '[REGISTRAR-URGENT] Your 1st Sem enrollment record has a billing error and will be DROPPED at 5PM. Pay PHP 199 re-validation fee now: http://bsu-enroll-fix.top',
      link: 'http://bsu-enroll-fix.top',
      clue: 'Sent from a random prepaid mobile number using a disposable ".top" domain and demanding an instant fee.',
      isPhish: true,
      concept: 'Smishing (SMS Phishing)',
      explanation: 'Trap! University registrars do not text from random personal numbers demanding instant fees on ".top" websites.'
    },
    {
      channel: '2FA Prompt',
      sender: 'Portal Authenticator (Triggered by You)',
      subject: 'One-Time Verification Code',
      body: 'Your Student Portal verification code is 618-402. You just requested this code on your browser. Never share this code with anyone, including IT staff.',
      link: 'Code expires in 5 minutes',
      clue: 'Matches the exact login attempt you initiated seconds ago and explicitly warns you never to share the code.',
      isPhish: false,
      concept: 'Multi-Factor Authentication (MFA)',
      explanation: 'Legit! An MFA code that arrives right when YOU log in protects your account—it only becomes dangerous if someone calls/messages asking you to send them the code.'
    },
    {
      channel: 'School Email',
      sender: 'IT Helpdesk <admin-reset@mail-security-check.com>',
      subject: 'Password Expiration Notice — Reply Required',
      body: 'We are upgrading our student database tonight. Please REPLY to this email with your SR-Code and current password so our technicians can migrate your account.',
      link: 'Reply-To: collect-pass@mail-security-check.com',
      clue: 'External domain "mail-security-check.com" asking you to send your plaintext password via email reply.',
      isPhish: true,
      concept: 'CIA Triad — Confidentiality & Integrity',
      explanation: 'Trap! Real IT administrators never need your password to migrate systems and will NEVER ask you to email a password in plain text.'
    },
    {
      channel: 'School Email',
      sender: 'CICS Student Council <cics.sc@g.batstate-u.edu.ph>',
      subject: 'Cybersecurity Awareness Week — Open Seminar Schedule',
      body: 'Join us this Wednesday at 1:00 PM at the CICS Amphitheater for a student talk on Data Privacy & Digital Ethics. Bring your physical school ID for attendance.',
      link: 'In-person campus event notice',
      clue: 'Official "@g.batstate-u.edu.ph" student organization email announcing an on-campus seminar with zero data/login requests.',
      isPhish: false,
      concept: 'Digital Citizenship & Campus Awareness',
      explanation: 'Legit! Verified campus organization address, clear on-campus details, and zero suspicious attachments or credential forms.'
    }
  ];

  var elStart = document.getElementById('game-start');
  var elArena = document.getElementById('game-arena');
  var elOver = document.getElementById('game-over');

  var elBestScore = document.getElementById('bestScoreVal');
  var elBestRank = document.getElementById('bestRankVal');

  var elHudRound = document.getElementById('hudRound');
  var elHudScore = document.getElementById('hudScore');
  var elHudStreak = document.getElementById('hudStreak');
  var elHudShields = document.getElementById('hudShields');
  var elProgress = document.getElementById('gameProgressFill');

  var elChannel = document.getElementById('scChannel');
  var elSender = document.getElementById('scSender');
  var elSubject = document.getElementById('scSubject');
  var elBody = document.getElementById('scBody');
  var elLink = document.getElementById('scLink');
  var elClueBtn = document.getElementById('inspectClueBtn');
  var elClueDrawer = document.getElementById('clueDrawer');
  var elClueText = document.getElementById('scClue');

  var btnLegit = document.getElementById('btnLegit');
  var btnPhish = document.getElementById('btnPhish');
  var elFeedback = document.getElementById('roundFeedback');
  var elVerdict = document.getElementById('feedbackVerdict');
  var elConcept = document.getElementById('feedbackConcept');
  var elExplain = document.getElementById('feedbackExplain');
  var btnNext = document.getElementById('btnNextRound');

  var elOverTitle = document.getElementById('overTitle');
  var elOverSub = document.getElementById('overSub');
  var elFinalRank = document.getElementById('finalRankBadge');
  var elNewRecord = document.getElementById('newRecordBadge');
  var elFinalScore = document.getElementById('finalScore');
  var elFinalAcc = document.getElementById('finalAccuracy');
  var elFinalStreak = document.getElementById('finalStreak');
  var elFinalBest = document.getElementById('finalBest');

  var deck = [];
  var roundIdx = 0;
  var score = 0;
  var streak = 0;
  var maxStreak = 0;
  var correctCount = 0;
  var shields = MAX_SHIELDS;
  var answered = false;

  function shuffle(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function buildBalancedDeck() {
    var phishPool = shuffle(SCENARIOS.filter(function (s) { return s.isPhish; })).slice(0, 4);
    var legitPool = shuffle(SCENARIOS.filter(function (s) { return !s.isPhish; })).slice(0, 4);
    return shuffle(phishPool.concat(legitPool));
  }

  function getSavedBestScore() {
    try {
      return parseInt(localStorage.getItem(BEST_SCORE_KEY) || '0', 10) || 0;
    } catch (e) {
      return 0;
    }
  }

  function getSavedBestRank() {
    try {
      return localStorage.getItem(BEST_RANK_KEY) || 'Unranked';
    } catch (e) {
      return 'Unranked';
    }
  }

  function computeRank(finalScore, shieldsLeft, accuracyPct) {
    if (shieldsLeft > 0 && accuracyPct >= 88 && finalScore >= 850) {
      return 'Ctrl Freak Defender';
    }
    if (shieldsLeft > 0 && accuracyPct >= 75) {
      return 'Blue-Team Analyst';
    }
    if (accuracyPct >= 50) {
      return 'Campus Watcher';
    }
    return 'Rookie Clicker';
  }

  function showScreen(target) {
    elStart.classList.toggle('is-active', target === 'start');
    elArena.classList.toggle('is-active', target === 'arena');
    elOver.classList.toggle('is-active', target === 'over');
  }

  function renderShields(count) {
    var out = '';
    for (var i = 0; i < MAX_SHIELDS; i++) {
      out += i < count ? '🛡️' : '🖤';
    }
    return out;
  }

  function refreshStartStats() {
    elBestScore.textContent = String(getSavedBestScore());
    elBestRank.textContent = getSavedBestRank();
  }

  function updateHud() {
    elHudRound.textContent = (roundIdx + 1) + ' / ' + ROUNDS_PER_RUN;
    elHudScore.textContent = String(score);
    elHudStreak.textContent = '🔥 ' + streak;
    elHudShields.textContent = renderShields(shields);
    var pct = ((roundIdx + 1) / ROUNDS_PER_RUN) * 100;
    elProgress.style.width = pct + '%';
  }

  function renderRound() {
    answered = false;
    var item = deck[roundIdx];
    updateHud();

    elChannel.textContent = item.channel;
    elSender.textContent = item.sender;
    elSubject.textContent = item.subject;
    elBody.textContent = item.body;
    elLink.textContent = item.link;
    elClueText.textContent = item.clue;

    elClueDrawer.classList.remove('is-open');
    elClueBtn.classList.remove('is-open');
    elClueBtn.textContent = '🔍 Inspect Clue';

    btnLegit.disabled = false;
    btnPhish.disabled = false;

    elFeedback.className = 'feedback-box';
  }

  function handleDecision(playerChosePhish) {
    if (answered) return;
    answered = true;

    var item = deck[roundIdx];
    var isCorrect = playerChosePhish === item.isPhish;

    btnLegit.disabled = true;
    btnPhish.disabled = true;

    elClueDrawer.classList.add('is-open');
    elClueBtn.classList.add('is-open');
    elClueBtn.textContent = '🔍 Clue Revealed';

    if (isCorrect) {
      streak += 1;
      if (streak > maxStreak) maxStreak = streak;
      correctCount += 1;
      var gained = 100 + (streak - 1) * 25;
      score += gained;
      elVerdict.textContent = '✓ Spot On! +' + gained + ' pts';
      elFeedback.className = 'feedback-box is-visible is-correct';
    } else {
      streak = 0;
      shields -= 1;
      elVerdict.textContent = item.isPhish
        ? '✗ Careful! That was a Phish (-1 Shield)'
        : '✗ False Alarm! That message was Legit (-1 Shield)';
      elFeedback.className = 'feedback-box is-visible is-wrong';
    }

    updateHud();
    elConcept.textContent = item.concept;
    elExplain.textContent = item.explanation;

    var isLast = roundIdx >= ROUNDS_PER_RUN - 1 || shields <= 0;
    btnNext.textContent = shields <= 0
      ? 'View Debrief (Shields Breached) →'
      : isLast
        ? 'See Final Rank →'
        : 'Next Message →';
  }

  function endGame() {
    var roundsPlayed = roundIdx + 1;
    var accPct = Math.round((correctCount / roundsPlayed) * 100);
    var rank = computeRank(score, shields, accPct);
    var prevBest = getSavedBestScore();
    var isNewRecord = score > prevBest;

    if (isNewRecord) {
      try {
        localStorage.setItem(BEST_SCORE_KEY, String(score));
        localStorage.setItem(BEST_RANK_KEY, rank);
      } catch (e) {}
    }

    elOverTitle.textContent = shields <= 0
      ? 'Shields Depleted — System Breached!'
      : 'Challenge Complete!';
    elOverSub.textContent = shields <= 0
      ? 'Three threats slipped past your defenses, but every round sharpens your eye.'
      : 'Great inspection work! Staying skeptical keeps your digital world safe.';

    elFinalRank.textContent = 'Rank: ' + rank;
    elNewRecord.classList.toggle('is-shown', isNewRecord);

    elFinalScore.textContent = String(score);
    elFinalAcc.textContent = correctCount + ' / ' + roundsPlayed + ' (' + accPct + '%)';
    elFinalStreak.textContent = '🔥 ' + maxStreak;
    elFinalBest.textContent = String(isNewRecord ? score : prevBest);

    refreshStartStats();
    showScreen('over');
  }

  function startNewRun() {
    deck = buildBalancedDeck();
    roundIdx = 0;
    score = 0;
    streak = 0;
    maxStreak = 0;
    correctCount = 0;
    shields = MAX_SHIELDS;
    showScreen('arena');
    renderRound();
  }

  document.getElementById('btnStartGame').addEventListener('click', startNewRun);
  document.getElementById('btnPlayAgain').addEventListener('click', startNewRun);

  elClueBtn.addEventListener('click', function () {
    var open = elClueDrawer.classList.toggle('is-open');
    elClueBtn.classList.toggle('is-open', open);
    elClueBtn.textContent = open ? '🔍 Hide Clue' : '🔍 Inspect Clue';
  });

  btnLegit.addEventListener('click', function () { handleDecision(false); });
  btnPhish.addEventListener('click', function () { handleDecision(true); });

  btnNext.addEventListener('click', function () {
    if (shields <= 0 || roundIdx >= ROUNDS_PER_RUN - 1) {
      endGame();
    } else {
      roundIdx += 1;
      renderRound();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (!elArena.classList.contains('is-active')) return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;

    var key = e.key.toLowerCase();
    if (!answered) {
      if (key === 'l') handleDecision(false);
      if (key === 'p') handleDecision(true);
    } else if (key === 'enter' || key === ' ') {
      e.preventDefault();
      btnNext.click();
    }
  });

  refreshStartStats();
})();
