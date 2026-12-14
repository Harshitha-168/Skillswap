(function () {
  window.SkillSwap = window.SkillSwap || {};

  function renderLandingPage() {
    var ui = window.SkillSwap.ui;
    var ic = window.SkillSwap.icons;
    var sd = window.SkillSwap.sampleData;
    var state = window.SkillSwap.appState;

    var popularCards = [
      { name: "Programming", count: "Java, React, Git, TypeScript", icon: ic.code(22) },
      { name: "Design", count: "UI/UX Design, Figma Systems", icon: ic.palette(22) },
      { name: "Languages", count: "Spanish, Pronunciation, Writing", icon: ic.globe(22) },
      { name: "Music", count: "Acoustic Guitar, Audio Mixing", icon: ic.music(22) },
      { name: "Data & AI", count: "Python Automation, SQL Modeling", icon: ic.sparkles(22) },
      { name: "Business", count: "Copywriting & Growth Strategy", icon: ic.award(22) }
    ];

    var featuredMembers = state.users.slice(0, 3);

    return (
      ui.renderPublicNavbar("landing") +
      '<section class="hero-section">' +
      '  <div class="container hero-grid">' +
      '    <div>' +
      '      <div class="hero-pill">' + ic.sparkles(15) + ' Peer-to-Peer Skill Exchange • 100% Free</div>' +
      '      <h1 class="hero-title">Learn One. Teach One. <span>Grow Together.</span></h1>' +
      '      <p class="hero-desc">Exchange real-world knowledge without spending money. Teach a skill you already know, get paired through Smart Mutual Matching, and learn asynchronously via text, voice notes, documents, or recorded videos.</p>' +
      '      <div class="flex flex-wrap gap-3">' +
      '        <button type="button" class="btn btn-primary btn-lg" data-nav="register">Get Started Free ' + ic.arrowRight(18) + "</button>" +
      '        <button type="button" class="btn btn-outline btn-lg" data-nav="explore">' + ic.compass(18) + " Explore Skills</button>" +
      '        <button type="button" class="btn btn-secondary btn-lg" id="landing-demo-btn">Try Instant Demo</button>' +
      "      </div>" +
      '      <div class="hero-metrics">' +
      '        <div class="hero-metric"><strong>$0</strong><span>Always money-free</span></div>' +
      '        <div class="hero-metric"><strong>4 Formats</strong><span>Text, Voice, Docs & Video</span></div>' +
      '        <div class="hero-metric"><strong>100% Offline</strong><span>Works in browser locally</span></div>' +
      "      </div>" +
      "    </div>" +
      '    <div class="hero-visual">' +
      '      <img src="assets/hero-illustration.svg" alt="SkillSwap mutual matching illustration" style="width:100%;border-radius:28px;box-shadow:var(--shadow-lg);">' +
      "    </div>" +
      "  </div>" +
      "</section>" +

      '<section id="how-it-works" class="section section-alt">' +
      '  <div class="container">' +
      '    <div class="section-header">' +
      '      <span class="section-eyebrow">How It Works</span>' +
      '      <h2 class="section-title">Four Simple Steps to Trade Knowledge</h2>' +
      '      <p class="text-muted">No awkward pricing or mandatory video calls. Share what you love and learn on your own schedule.</p>' +
      "    </div>" +
      '    <div class="grid-4">' +
      '      <div class="card card-hover"><div class="step-number">1</div><h3 class="card-title">List Your Skills</h3><p class="text-sm text-muted mt-2">Add skills you can teach and skills you want to learn with your level and preferred format.</p></div>' +
      '      <div class="card card-hover"><div class="step-number">2</div><h3 class="card-title">Smart Mutual Match</h3><p class="text-sm text-muted mt-2">Our matching engine finds peers who want what you teach and teach what you want.</p></div>' +
      '      <div class="card card-hover"><div class="step-number">3</div><h3 class="card-title">Exchange & Schedule</h3><p class="text-sm text-muted mt-2">Send a swap request, chat with voice notes or PDFs, and book async learning sessions.</p></div>' +
      '      <div class="card card-hover"><div class="step-number">4</div><h3 class="card-title">Earn Badges & Streaks</h3><p class="text-sm text-muted mt-2">Complete sessions, exchange ratings, earn Learning Points, and unlock Skill Badges.</p></div>' +
      "    </div>" +
      "  </div>" +
      "</section>" +

      '<section id="popular-skills" class="section">' +
      '  <div class="container">' +
      '    <div class="section-header">' +
      '      <span class="section-eyebrow">Popular Categories</span>' +
      '      <h2 class="section-title">Skills Being Exchanged Right Now</h2>' +
      '      <p class="text-muted">Click any category to browse active community mentors ready to swap skills.</p>' +
      "    </div>" +
      '    <div class="grid-3">' +
      popularCards.map(function (c) {
        return (
          '<div class="card card-hover skill-cat-card" data-explore-cat="' + ui.esc(c.name) + '">' +
          '  <div class="skill-cat-icon">' + c.icon + "</div>" +
          '  <h3 class="card-title">' + ui.esc(c.name) + "</h3>" +
          '  <p class="text-sm text-muted" style="margin:0;">' + ui.esc(c.count) + "</p>" +
          '  <span class="text-xs font-bold" style="color:var(--primary);margin-top:4px;">Browse ' + ui.esc(c.name) + " →</span>" +
          "</div>"
        );
      }).join("") +
      "    </div>" +
      "  </div>" +
      "</section>" +

      '<section class="section section-alt">' +
      '  <div class="container">' +
      '    <div class="section-header">' +
      '      <span class="section-eyebrow">Community Members</span>' +
      '      <h2 class="section-title">Meet Featured Skill Swappers</h2>' +
      '      <p class="text-muted">Real sample profiles showing how designers, engineers, and coaches trade skills.</p>' +
      "    </div>" +
      '    <div class="grid-3">' +
      featuredMembers.map(function (m) {
        var teach = (m.teachSkills[0] && m.teachSkills[0].name) || "Skill";
        var learn = (m.learnSkills[0] && m.learnSkills[0].name) || "Skill";
        return (
          '<div class="card card-hover">' +
          '  <div class="flex items-center gap-3 mb-4">' +
          ui.avatarHtml(m) +
          '    <div><div class="font-bold">' + ui.esc(m.fullName) + '</div><div class="text-xs text-muted">' + ui.esc(m.location) + " • ★ " + m.rating + "</div></div>" +
          "  </div>" +
          '  <p class="text-sm text-muted">' + ui.esc(m.bio) + "</p>" +
          '  <div class="flex flex-col gap-2 mt-4">' +
          '    <div class="flex items-center justify-between text-xs"><span class="text-muted font-semibold">Teaches</span><span class="badge badge-purple">' + ui.esc(teach) + "</span></div>" +
          '    <div class="flex items-center justify-between text-xs"><span class="text-muted font-semibold">Learns</span><span class="badge badge-blue">' + ui.esc(learn) + "</span></div>" +
          "  </div>" +
          '  <button type="button" class="btn btn-outline btn-sm w-full mt-4" data-view-profile="' + ui.esc(m.id) + '">View Member Profile</button>' +
          "</div>"
        );
      }).join("") +
      "    </div>" +
      "  </div>" +
      "</section>" +

      '<section class="section">' +
      '  <div class="container">' +
      '    <div class="grid-2">' +
      '      <div>' +
      '        <span class="section-eyebrow">Why SkillSwap</span>' +
      '        <h2 class="section-title">Built for Focused, Pressure-Free Learning</h2>' +
      '        <p class="text-muted">We designed SkillSwap around real learners who want authentic peer feedback without subscriptions or live call anxiety.</p>' +
      '        <div class="flex flex-col gap-3 mt-4">' +
      '          <div class="card"><strong class="text-sm">Zero-Money Reciprocity</strong><p class="text-xs text-muted mt-1" style="margin-bottom:0;">Every member is both a teacher and a learner. Value comes from mutual curiosity.</p></div>' +
      '          <div class="card"><strong class="text-sm">Async-First Learning Methods</strong><p class="text-xs text-muted mt-1" style="margin-bottom:0;">Exchange voice clips, annotated PDFs, written walkthroughs, or short recorded videos.</p></div>' +
      '          <div class="card"><strong class="text-sm">Built-In Safety & Privacy Controls</strong><p class="text-xs text-muted mt-1" style="margin-bottom:0;">Profile visibility options, safe file validation, user blocking, and reporting tools.</p></div>' +
      "        </div>" +
      "      </div>" +
      '      <div class="flex flex-col gap-3">' +
      '        <span class="section-eyebrow">Community Stories</span>' +
      sd.TESTIMONIALS.map(function (t) {
        return (
          '<div class="card">' +
          '  <p class="text-sm" style="margin-top:0;font-style:italic;">"' + ui.esc(t.quote) + '"</p>' +
          '  <div class="flex items-center justify-between">' +
          '    <strong class="text-xs">' + ui.esc(t.name) + '</strong>' +
          '    <span class="text-xs text-muted">' + ui.esc(t.role) + "</span>" +
          "  </div>" +
          "</div>"
        );
      }).join("") +
      "      </div>" +
      "    </div>" +
      '    <div class="cta-banner mt-6">' +
      '      <div>' +
      '        <h2 style="margin:0 0 8px;font-size:1.75rem;">Ready to swap your first skill?</h2>' +
      '        <p style="margin:0;color:#DFD7FF;max-width:520px;">Create a free offline demo profile or jump straight in with Alex Rivera\'s sample account to test matching, chat, and sessions.</p>' +
      "      </div>" +
      '      <div class="flex flex-wrap gap-3">' +
      '        <button type="button" class="btn btn-lg" style="background:#FFFFFF;color:var(--dark-purple);" data-nav="register">Create Free Account</button>' +
      '        <button type="button" class="btn btn-lg" style="background:rgba(255,255,255,0.16);color:#FFFFFF;border-color:rgba(255,255,255,0.3);" id="cta-demo-btn">Launch Demo Account</button>' +
      "      </div>" +
      "    </div>" +
      "  </div>" +
      "</section>" +
      ui.renderFooter()
    );
  }

  function renderLoginPage() {
    var ui = window.SkillSwap.ui;
    var ic = window.SkillSwap.icons;
    return (
      '<div class="auth-shell">' +
      '  <div class="auth-aside">' +
      '    <div>' +
      '      <a href="#landing" class="brand-mark" style="color:#FFFFFF;" data-nav="landing">' +
      '        <img src="assets/logo.svg" alt="SkillSwap">' +
      '        <div>SkillSwap<span class="brand-sub" style="color:#C9BBFF;">Learn One. Teach One.</span></div>' +
      "      </a>" +
      '      <h1 style="margin-top:46px;font-size:2.2rem;line-height:1.18;">Welcome back to your learning circle.</h1>' +
      '      <p style="color:#D8D0FF;max-width:400px;">Log in to review mutual skill matches, answer exchange requests, and continue your weekly streak.</p>' +
      "    </div>" +
      '    <div class="card" style="background:rgba(255,255,255,0.1);border-color:rgba(255,255,255,0.2);color:#FFFFFF;">' +
      '      <div class="text-xs font-bold" style="color:#C9BBFF;">OFFLINE DEMO CREDENTIALS</div>' +
      '      <div class="text-sm mt-2">Email: <strong>alex@skillswap.demo</strong></div>' +
      '      <div class="text-sm">Password: <strong>SkillSwap123!</strong></div>' +
      '      <div class="text-xs mt-2" style="color:#E2DCFF;">Note: Offline demo authentication uses local browser storage and is not secure production authentication.</div>' +
      "    </div>" +
      "  </div>" +
      '  <div class="auth-main">' +
      '    <div class="auth-card">' +
      '      <div class="flex justify-between items-center mb-4">' +
      '        <button type="button" class="btn btn-ghost btn-sm" data-nav="landing">← Back to Home</button>' +
      '        <span class="badge badge-purple">Offline Demo</span>' +
      "      </div>" +
      '      <h2 style="margin:0 0 6px;font-size:1.55rem;font-weight:800;">Log in to SkillSwap</h2>' +
      '      <p class="text-sm text-muted" style="margin-top:0;">Enter your demo credentials or use the one-click sample account.</p>' +
      '      <div class="alert alert-info mb-4">' + ic.shield(18) + '<div><strong>Demo Mode Notice:</strong> User data is stored locally in your browser\'s <code>localStorage</code> for offline preview only (not production security).</div></div>' +
      '      <form id="login-form" novalidate>' +
      '        <div class="form-group">' +
      '          <label class="form-label" for="login-email">Email Address</label>' +
      '          <input class="form-control" type="email" id="login-email" placeholder="alex@skillswap.demo" required>' +
      "        </div>" +
      '        <div class="form-group">' +
      '          <label class="form-label" for="login-password">Password</label>' +
      '          <div class="input-with-icon">' +
      '            <input class="form-control" type="password" id="login-password" placeholder="Enter your password" required>' +
      '            <button type="button" class="password-toggle" data-toggle-pw="login-password" aria-label="Toggle password visibility">' + ic.eye(17) + "</button>" +
      "          </div>" +
      "        </div>" +
      '        <div id="login-error" class="form-error mb-2 hidden"></div>' +
      '        <button type="submit" class="btn btn-primary w-full btn-lg">Log In</button>' +
      "      </form>" +
      '      <button type="button" class="btn btn-secondary w-full mt-3" id="fill-demo-login">' + ic.sparkles(16) + " One-Click Demo Login (Alex Rivera)</button>" +
      '      <p class="text-sm text-muted mt-4" style="text-align:center;">New to SkillSwap? <button type="button" class="nav-link" style="color:var(--primary);padding:0;" data-nav="register">Create a free account</button></p>' +
      "    </div>" +
      "  </div>" +
      "</div>"
    );
  }

  function renderRegisterPage() {
    var ui = window.SkillSwap.ui;
    var ic = window.SkillSwap.icons;
    return (
      '<div class="auth-shell">' +
      '  <div class="auth-aside">' +
      '    <div>' +
      '      <a href="#landing" class="brand-mark" style="color:#FFFFFF;" data-nav="landing">' +
      '        <img src="assets/logo.svg" alt="SkillSwap">' +
      '        <div>SkillSwap<span class="brand-sub" style="color:#C9BBFF;">Learn One. Teach One.</span></div>' +
      "      </a>" +
      '      <h1 style="margin-top:46px;font-size:2.2rem;line-height:1.18;">Teach what you know. Learn what you love.</h1>' +
      '      <p style="color:#D8D0FF;max-width:400px;">Set up your skill profile in under a minute and instantly discover mutual matches in the offline community.</p>' +
      "    </div>" +
      '    <div class="card" style="background:rgba(255,255,255,0.1);border-color:rgba(255,255,255,0.2);color:#FFFFFF;">' +
      '      <div class="text-sm font-bold">Included in your free profile:</div>' +
      '      <ul class="text-xs" style="padding-left:18px;margin:8px 0 0;color:#E2DCFF;">' +
      '        <li>Smart Mutual Skill Matching</li>' +
      '        <li>Async Chat with Voice, PDF & Video attachments</li>' +
      '        <li>Learning Sessions, Streaks & Badges</li>' +
      "      </ul>" +
      "    </div>" +
      "  </div>" +
      '  <div class="auth-main">' +
      '    <div class="auth-card">' +
      '      <div class="flex justify-between items-center mb-4">' +
      '        <button type="button" class="btn btn-ghost btn-sm" data-nav="landing">← Back to Home</button>' +
      '        <span class="badge badge-purple">Offline Demo</span>' +
      "      </div>" +
      '      <h2 style="margin:0 0 6px;font-size:1.55rem;font-weight:800;">Create your SkillSwap account</h2>' +
      '      <p class="text-sm text-muted" style="margin-top:0;">Demo accounts save locally in your browser\'s localStorage.</p>' +
      '      <form id="register-form" novalidate>' +
      '        <div class="form-group">' +
      '          <label class="form-label" for="reg-name">Full Name *</label>' +
      '          <input class="form-control" type="text" id="reg-name" placeholder="e.g. Jordan Taylor" required>' +
      "        </div>" +
      '        <div class="grid-2" style="gap:12px;">' +
      '          <div class="form-group">' +
      '            <label class="form-label" for="reg-email">Email *</label>' +
      '            <input class="form-control" type="email" id="reg-email" placeholder="you@example.com" required>' +
      "          </div>" +
      '          <div class="form-group">' +
      '            <label class="form-label" for="reg-location">Location *</label>' +
      '            <input class="form-control" type="text" id="reg-location" placeholder="City, Country" required>' +
      "          </div>" +
      "        </div>" +
      '        <div class="grid-2" style="gap:12px;">' +
      '          <div class="form-group">' +
      '            <label class="form-label" for="reg-pw">Password *</label>' +
      '            <div class="input-with-icon">' +
      '              <input class="form-control" type="password" id="reg-pw" placeholder="Min 6 characters" required>' +
      '              <button type="button" class="password-toggle" data-toggle-pw="reg-pw" aria-label="Toggle password">' + ic.eye(16) + "</button>" +
      "            </div>" +
      "          </div>" +
      '          <div class="form-group">' +
      '            <label class="form-label" for="reg-pw2">Confirm Password *</label>' +
      '            <div class="input-with-icon">' +
      '              <input class="form-control" type="password" id="reg-pw2" placeholder="Repeat password" required>' +
      '              <button type="button" class="password-toggle" data-toggle-pw="reg-pw2" aria-label="Toggle confirm password">' + ic.eye(16) + "</button>" +
      "            </div>" +
      "          </div>" +
      "        </div>" +
      '        <div class="form-group">' +
      '          <label class="form-label" for="reg-bio">Short Bio *</label>' +
      '          <textarea class="form-control" id="reg-bio" style="min-height:74px;" placeholder="Share what you love teaching and what you want to learn next..." required></textarea>' +
      "        </div>" +
      '        <div id="reg-error" class="form-error mb-2 hidden"></div>' +
      '        <button type="submit" class="btn btn-primary w-full btn-lg">Create Free Account</button>' +
      "      </form>" +
      '      <p class="text-sm text-muted mt-4" style="text-align:center;">Already have an account? <button type="button" class="nav-link" style="color:var(--primary);padding:0;" data-nav="login">Log in</button></p>' +
      "    </div>" +
      "  </div>" +
      "</div>"
    );
  }

  window.SkillSwap.pagesPublic = {
    renderLandingPage: renderLandingPage,
    renderLoginPage: renderLoginPage,
    renderRegisterPage: renderRegisterPage
  };
})();
