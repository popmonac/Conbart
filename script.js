// ============================================
// CONBART — interactions
// ============================================
(function(){
  "use strict";

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Stamp interaction ----------
  var stampBtn = document.getElementById('stampBtn');
  var credCard = document.getElementById('credCard');
  var barFill = document.querySelector('.credential-bar-fill');
  var stamped = false;

  function pressStamp(){
    if (stamped) return;
    stamped = true;
    stampBtn.classList.add('stamped');

    // leave an ink imprint on the card itself
    var imprint = document.createElement('div');
    imprint.className = 'imprint';
    imprint.innerHTML = stampBtn.querySelector('.stamp-svg').outerHTML;
    imprint.style.right = '-8px';
    imprint.style.bottom = '-10px';
    credCard.appendChild(imprint);
    requestAnimationFrame(function(){
      imprint.classList.add('show');
    });

    // animate the percentile bar in, as if "verification" just completed
    if (barFill) requestAnimationFrame(function(){ barFill.classList.add('fill-in'); });
  }

  if (stampBtn){
    stampBtn.addEventListener('click', pressStamp);
    stampBtn.addEventListener('keydown', function(e){
      if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); pressStamp(); }
    });
  }

  // auto-trigger the bar fill once hero scrolls into view, even if stamp untouched
  var stampStage = document.getElementById('stampStage');
  if (stampStage && 'IntersectionObserver' in window){
    var heroObs = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting){
          setTimeout(function(){
            if (barFill && !barFill.classList.contains('fill-in')){
              barFill.classList.add('fill-in');
            }
          }, 900);
          heroObs.disconnect();
        }
      });
    }, { threshold: 0.4 });
    heroObs.observe(stampStage);
  } else if (barFill) {
    barFill.classList.add('fill-in');
  }

  // ---------- Scroll reveal for "how it works" rows ----------
  var rows = document.querySelectorAll('.how-row');
  if (rows.length && 'IntersectionObserver' in window && !reduceMotion){
    var rowObs = new IntersectionObserver(function(entries){
      entries.forEach(function(entry, i){
        if (entry.isIntersecting){
          var idx = Array.prototype.indexOf.call(rows, entry.target);
          setTimeout(function(){
            entry.target.classList.add('in-view');
          }, idx * 90);
          rowObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    rows.forEach(function(r){ rowObs.observe(r); });
  } else {
    rows.forEach(function(r){ r.classList.add('in-view'); });
  }

  // ---------- Animated counters ----------
  var stats = document.querySelectorAll('.stat-num');
  function animateCount(el){
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    if (reduceMotion){ el.textContent = target; return; }
    var dur = 1100;
    var start = null;
    function step(ts){
      if (!start) start = ts;
      var progress = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }
    requestAnimationFrame(step);
  }
  if (stats.length && 'IntersectionObserver' in window){
    var statObs = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting){
          animateCount(entry.target);
          statObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    stats.forEach(function(s){ statObs.observe(s); });
  } else {
    stats.forEach(animateCount);
  }

  // ---------- Track selector ----------
  var trackCards = document.querySelectorAll('.track-card');
  var tracksNote = document.getElementById('tracksNote');
  var trackCopy = {
    design: "UI/UX brief: redesign a checkout flow that's losing users at step two.",
    dev:    "Engineering brief: fix a failing test suite and ship the patch with notes.",
    copy:   "Copy brief: turn a dry feature list into a launch email that gets opened.",
    pm:     "PM brief: write a one-page spec for a feature request from three angles.",
    marketing: "Growth brief: plan a launch week for a product with zero existing audience.",
    data:   "Data brief: clean a messy CSV and surface the one insight that matters."
  };
  trackCards.forEach(function(card){
    card.addEventListener('click', function(){
      trackCards.forEach(function(c){ c.classList.remove('active'); });
      card.classList.add('active');
      var key = card.getAttribute('data-track');
      if (tracksNote){
        tracksNote.textContent = trackCopy[key] || '';
      }
    });
  });

  // ---------- Closer form ----------
  var form = document.getElementById('closerForm');
  var note = document.getElementById('closerNote');
  if (form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var input = form.querySelector('input');
      if (input && input.value){
        note.textContent = "You're on the list — check " + input.value + " for your first challenge.";
        form.querySelector('button').textContent = 'Sent ✓';
        input.disabled = true;
      }
    });
  }

  // ---------- Smooth focus offset for sticky header on anchor links ----------
  document.querySelectorAll('a[href^="#"]').forEach(function(link){
    link.addEventListener('click', function(e){
      var id = link.getAttribute('href').slice(1);
      var target = document.getElementById(id);
      if (target){
        e.preventDefault();
        var y = target.getBoundingClientRect().top + window.scrollY - 90;
        window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    });
  });

})();