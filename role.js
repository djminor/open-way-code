/**
 * OpenWay Code - Role & View Controller (Student vs. Instructor)
 * Ensures first-time visitors choose their role and keeps each workspace focused.
 */
(function () {
  const ROLE_KEY = 'openway_role_v1';

  function getSavedRole() {
    const val = localStorage.getItem(ROLE_KEY);
    return val === 'student' || val === 'instructor' ? val : null;
  }

  function applyRole(role) {
    if (role !== 'student' && role !== 'instructor') return;
    localStorage.setItem(ROLE_KEY, role);
    document.documentElement.setAttribute('data-role', role);
    updateRoleSwitchers(role);
  }

  function updateRoleSwitchers(role) {
    const btns = document.querySelectorAll('[data-role-switch]');
    btns.forEach((btn) => {
      const isInstructor = role === 'instructor';
      btn.innerHTML = isInstructor
        ? '<span class="role-dot instructor"></span><span>Instructor</span>'
        : '<span class="role-dot student"></span><span>Student</span>';
      btn.setAttribute(
        'title',
        `Current view: ${isInstructor ? 'Instructor' : 'Student'} — Click to switch view`
      );
    });
  }

  function closeRoleGate() {
    const overlay = document.getElementById('roleGateOverlay');
    if (overlay) {
      overlay.classList.remove('open');
      setTimeout(() => {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      }, 180);
    }
  }

  function openRoleGate() {
    // Avoid duplicates
    const existing = document.getElementById('roleGateOverlay');
    if (existing) {
      existing.classList.add('open');
      return;
    }

    const currentRole = getSavedRole();
    const overlay = document.createElement('div');
    overlay.id = 'roleGateOverlay';
    overlay.className = 'role-gate-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'roleGateTitle');

    overlay.innerHTML = `
      <div class="role-gate-card">
        <div class="role-gate-brand">
          <div class="brand-icon" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
            </svg>
          </div>
          <span>OpenWay Code</span>
        </div>

        <h2 id="roleGateTitle" class="role-gate-title">Choose your workspace</h2>
        <p class="role-gate-subtitle">
          Pick your role so we can keep your screen focused and uncluttered. You can switch anytime from the top bar.
        </p>

        <div class="role-gate-grid">
          <button type="button" class="role-choice-card ${currentRole === 'student' ? 'selected' : ''}" data-choose-role="student">
            <div class="role-choice-top">
              <span class="role-choice-icon student">🎓</span>
              <span class="role-choice-arrow">❯</span>
            </div>
            <div class="role-choice-name">I’m a Student</div>
            <div class="role-choice-desc">
              Explore the 12 interactive lessons, write &amp; run code in-browser, and build projects in the Playground.
            </div>
          </button>

          <button type="button" class="role-choice-card ${currentRole === 'instructor' ? 'selected' : ''}" data-choose-role="instructor">
            <div class="role-choice-top">
              <span class="role-choice-icon instructor">📽️</span>
              <span class="role-choice-arrow">❯</span>
            </div>
            <div class="role-choice-name">I’m an Instructor</div>
            <div class="role-choice-desc">
              Access classroom pacing guides, the Projector Board, live step injection, and full reference solutions.
            </div>
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    // Trigger CSS transition on next frame
    requestAnimationFrame(() => overlay.classList.add('open'));

    overlay.querySelectorAll('[data-choose-role]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.getAttribute('data-choose-role');
        applyRole(chosen);
        closeRoleGate();
      });
    });

    // If a role is already set (user opened switcher manually), allow clicking backdrop or Escape to dismiss
    if (currentRole) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeRoleGate();
      });
      const onKey = (e) => {
        if (e.key === 'Escape') {
          closeRoleGate();
          window.removeEventListener('keydown', onKey);
        }
      };
      window.addEventListener('keydown', onKey);
    }
  }

  // Apply role immediately before DOM paint if possible
  const urlParams = new URLSearchParams(window.location.search);
  const urlRole = urlParams.get('role');
  if (urlRole === 'student' || urlRole === 'instructor') {
    applyRole(urlRole);
  } else if (document.body && document.body.classList.contains('projector-view')) {
    applyRole('instructor');
  } else {
    const saved = getSavedRole();
    if (saved) {
      document.documentElement.setAttribute('data-role', saved);
    } else {
      // Default attribute until user picks in the gate
      document.documentElement.setAttribute('data-role', 'student');
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const isProjector = document.body.classList.contains('projector-view');
    if (isProjector) {
      applyRole('instructor');
    } else {
      const saved = getSavedRole();
      if (saved) {
        updateRoleSwitchers(saved);
      } else {
        openRoleGate();
      }
    }

    document.querySelectorAll('[data-role-switch]').forEach((btn) => {
      btn.addEventListener('click', () => openRoleGate());
    });
  });

  window.OpenWayRole = {
    get: getSavedRole,
    set: applyRole,
    openSelector: openRoleGate
  };
})();
