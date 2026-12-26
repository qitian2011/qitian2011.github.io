/* =========================================================
 * 圣诞主题网页特效 christmas-effect.js  (零依赖，可直接放进 Hexo)
 * 功能：
 *   1. 全屏飘雪（远景模糊 + ❄️ 大雪花点缀 + 风力摆动）
 *   2. 鼠标点击特效：雪花爆裂 + 祝福语上浮（支持触屏）
 *   3. 光标雪花拖尾
 * 用法： <script src="/js/christmas-effect.js" defer></script>
 * ======================================================= */
(function () {
  'use strict';
  if (window.__christmasEffect) return;
  window.__christmasEffect = true;

  /* ---------- 配置区：想调整效果改这里 ---------- */
  var CFG = {
    snow: {
      enabled: true,
      density: 12000,   // 越小雪越多（按屏幕面积自动计算）
      maxCount: 160,    // 雪花数量上限
      minSize: 1.5,
      maxSize: 4.5,
      minSpeed: 0.5,
      maxSpeed: 1.8,
      wind: 0.4,        // 全局横向风
      emojiRate: 0.06   // 混入大号 ❄ 的比例
    },
    click: {
      enabled: true,
      particles: 14,    // 每次点击爆裂的雪花数
      words: ['Merry Christmas', '圣诞快乐', '🎄', '🎁', '❄️', '🔔', '✨', 'Ho Ho Ho']
    },
    trail: {
      enabled: true,
      rate: 2,          // 每次鼠标移动生成的拖尾粒子数
      life: 26          // 拖尾存续帧数
    },
    sleigh: {           // 驯鹿雪橇飞过夜空（彩蛋）
      enabled: true,
      minInterval: 40,  // 秒
      maxInterval: 80
    },
    gift: {             // 偶尔掉落礼物盒，点击可"拆开"爆彩屑
      enabled: true,
      minInterval: 25,
      maxInterval: 50
    },
    garland: {          // 页面顶部两角的松枝彩球挂饰
      enabled: false    // 按要求默认关闭（改为 true 可重新开启）
    }
  };

  /* ---------- 季节开关：每年 12-01 ~ 次年 01-05 自动启用，其余时间完全关闭 ----------
   * 非季节时段不创建画布、不启动循环，零开销；CFG 仍暴露以便控制台查看。 */
  var nowDate = new Date();
  var nowMonth = nowDate.getMonth() + 1;
  var nowDay = nowDate.getDate();
  var inSeason = nowMonth === 12 || (nowMonth === 1 && nowDay <= 5);
  if (!inSeason) {
    CFG.snow.enabled = CFG.click.enabled = CFG.trail.enabled =
      CFG.sleigh.enabled = CFG.gift.enabled = CFG.garland.enabled = false;
    window.ChristmasEffect = { CFG: CFG, canvas: null, setGarland: function () {} };
    return;
  }

  var reduced = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    CFG.snow.enabled = false;
    CFG.trail.enabled = false;
  }

  /* ---------- 画布初始化 ---------- */
  var canvas = document.createElement('canvas');
  canvas.id = 'christmas-effect-canvas';
  canvas.style.cssText =
    'position:fixed;inset:0;width:100%;height:100%;' +
    'pointer-events:none;z-index:9999;';
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');

  var W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2);
  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  /* ---------- 主题适配：暗色用白雪，亮色用浅灰蓝，避免白雪融进亮背景 ---------- */
  var SNOW_LIGHT = '#7f9cc0';
  function isDark() {
    return document.documentElement.classList.contains('dark');
  }
  function snowColor(dark) { return dark ? '#ffffff' : SNOW_LIGHT; }
  /* 粒子中的白色在亮色模式下统一替换为浅灰蓝 */
  function particleColor(c, dark) { return (!dark && c === '#ffffff') ? SNOW_LIGHT : c; }

  /* ---------- 飘雪 ---------- */
  var flakes = [];
  function makeFlake(randomY) {
    var big = Math.random() < CFG.snow.emojiRate;
    return {
      x: Math.random() * W,
      y: randomY ? Math.random() * H : -10,
      r: big ? 8 + Math.random() * 8
             : CFG.snow.minSize + Math.random() * (CFG.snow.maxSize - CFG.snow.minSize),
      speed: CFG.snow.minSpeed + Math.random() * (CFG.snow.maxSpeed - CFG.snow.minSpeed),
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.01 + Math.random() * 0.02,
      alpha: 0.4 + Math.random() * 0.6,
      far: Math.random() < 0.3,      // 远景雪花：更淡更小更慢
      big: big
    };
  }
  function snowCount() {
    return Math.min(CFG.snow.maxCount, Math.floor(W * H / CFG.snow.density));
  }
  function initSnow() {
    flakes = [];
    for (var i = 0; i < snowCount(); i++) flakes.push(makeFlake(true));
  }
  initSnow();

  /* ---------- 点击爆裂 + 祝福语 ---------- */
  var burst = [], words = [];
  var CLICK_COLORS = ['#e63946', '#2a9d8f', '#f4a261', '#ffffff', '#457b9d', '#ffd166'];

  function spawnClick(x, y) {
    if (!CFG.click.enabled) return;
    for (var i = 0; i < CFG.click.particles; i++) {
      var a = Math.random() * Math.PI * 2;
      var sp = 1.5 + Math.random() * 3.5;
      burst.push({
        x: x, y: y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 1.5,
        r: 2 + Math.random() * 3.5,
        color: CLICK_COLORS[(Math.random() * CLICK_COLORS.length) | 0],
        life: 40 + Math.random() * 20,
        age: 0,
        spin: Math.random() * Math.PI * 2,
        spinSpeed: (Math.random() - 0.5) * 0.3
      });
    }
    var text = CFG.click.words[(Math.random() * CFG.click.words.length) | 0];
    words.push({
      x: x, y: y - 10,
      text: text,
      vy: -(0.8 + Math.random() * 0.8),
      life: 70,
      age: 0,
      isEmoji: /[^\x00-\x7F]/.test(text) && text.length <= 2,
      size: 14 + Math.random() * 6
    });
  }

  /* ---------- 光标拖尾 ---------- */
  var trail = [];
  window.addEventListener('mousemove', function (e) {
    if (!CFG.trail.enabled) return;
    for (var i = 0; i < CFG.trail.rate; i++) {
      trail.push({
        x: e.clientX + (Math.random() - 0.5) * 8,
        y: e.clientY + (Math.random() - 0.5) * 8,
        r: 1 + Math.random() * 2,
        vy: 0.3 + Math.random() * 0.5,
        life: CFG.trail.life,
        age: 0,
        color: Math.random() < 0.2 ? '#ffd166' : '#ffffff'
      });
    }
  });

  /* ---------- 事件 ---------- */
  window.addEventListener('click', function (e) { handleClick(e.clientX, e.clientY); }, { passive: true });
  window.addEventListener('touchstart', function (e) {
    var t = e.touches[0];
    if (t) handleClick(t.clientX, t.clientY);
  }, { passive: true });

  /* ---------- 松枝挂饰（DOM 装饰） ---------- */
  var garlandSVG =
    '<svg width="210" height="120" viewBox="0 0 210 120" xmlns="http://www.w3.org/2000/svg">' +
    /* 长枝：一直延伸到画面中段 */
    '<path d="M-5,-5 Q45,15 95,32 Q160,54 215,62" stroke="#2d6a4f" stroke-width="11" fill="none" stroke-linecap="round"/>' +
    '<path d="M-5,-5 Q55,30 110,45 Q165,58 215,62" stroke="#40916c" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.85"/>' +
    /* 短枝：下垂更明显，只到一半 */
    '<path d="M-5,-5 Q30,28 60,40 Q95,54 132,58" stroke="#40916c" stroke-width="8" fill="none" stroke-linecap="round"/>' +
    '<path d="M-5,-5 Q35,32 75,48 Q105,57 132,58" stroke="#1b4332" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.7"/>' +
    /* 长枝彩球 */
    '<circle cx="75" cy="28" r="7" fill="#e63946"/><circle cx="72.5" cy="25.5" r="2" fill="#ff8fa3" opacity="0.8"/>' +
    '<circle cx="135" cy="47" r="6" fill="#ffd166"/><circle cx="133" cy="45" r="1.8" fill="#fff" opacity="0.85"/>' +
    '<circle cx="196" cy="61" r="5" fill="#e63946"/>' +
    /* 短枝小彩球 */
    '<circle cx="60" cy="32" r="5" fill="#2a9d8f"/><circle cx="58" cy="30" r="1.6" fill="#b8f2e6" opacity="0.8"/>' +
    '<circle cx="100" cy="50" r="4.5" fill="#ffd166"/>' +
    '<circle cx="126" cy="57" r="4" fill="#e63946"/>' +
    /* 铃铛挂在短枝末端 */
    '<line x1="115" y1="54" x2="115" y2="68" stroke="#caa472" stroke-width="1.5"/>' +
    '<text x="115" y="82" text-anchor="middle" font-size="15">🔔</text>' +
    '<circle cx="30" cy="18" r="2" fill="#fff" opacity="0.9"/><circle cx="85" cy="32" r="1.5" fill="#fff" opacity="0.85"/><circle cx="150" cy="46" r="2" fill="#fff" opacity="0.9"/>' +
    '</svg>';
  var garlandStyle =
    'position:fixed;top:0;width:210px;height:120px;z-index:9998;pointer-events:none;';
  function setGarland(on) {
    var old = document.querySelectorAll('.xmas-garland-wrap');
    for (var i = 0; i < old.length; i++) old[i].remove();
    if (!on) return;
    var left = document.createElement('div');
    left.className = 'xmas-garland-wrap';
    left.style.cssText = garlandStyle + 'left:0;';
    left.innerHTML = garlandSVG;
    var right = document.createElement('div');
    right.className = 'xmas-garland-wrap';
    right.style.cssText = garlandStyle + 'right:0;transform:scaleX(-1);';
    right.innerHTML = garlandSVG;
    document.body.appendChild(left);
    document.body.appendChild(right);
  }
  if (CFG.garland.enabled) setGarland(true);

  /* ---------- 主循环 ---------- */
  var frame = 0;

  /* 掉落礼物 + 彩屑 + 驯鹿雪橇 */
  var gifts = [], confetti = [], sleighs = [];
  var nextGiftFrame = 0, nextSleighFrame = 0;
  function randSec(min, max) { return min + Math.random() * (max - min); }
  function scheduleGift() { nextGiftFrame = frame + randSec(CFG.gift.minInterval, CFG.gift.maxInterval) * 60; }
  function scheduleSleigh() { nextSleighFrame = frame + randSec(CFG.sleigh.minInterval, CFG.sleigh.maxInterval) * 60; }
  scheduleGift();
  scheduleSleigh();

  var GIFT_WORDS = ['🎁 拆出一份好运！', '🎁 圣诞礼物 +1', '🎁 Merry Christmas!', '🎁 惊喜！'];
  var CONFETTI_COLORS = ['#e63946', '#2a9d8f', '#ffd166', '#ffffff', '#457b9d'];

  function openGift(g) {
    for (var i = 0; i < 26; i++) {
      var a = Math.random() * Math.PI * 2;
      var sp = 2 + Math.random() * 4.5;
      confetti.push({
        x: g.x, y: g.y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 3,
        w: 5 + Math.random() * 5,
        h: 3 + Math.random() * 3,
        color: CONFETTI_COLORS[(Math.random() * CONFETTI_COLORS.length) | 0],
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.35,
        life: 70 + Math.random() * 25,
        age: 0
      });
    }
    words.push({
      x: g.x, y: g.y - 10,
      text: GIFT_WORDS[(Math.random() * GIFT_WORDS.length) | 0],
      vy: -1, life: 80, age: 0,
      isEmoji: false, size: 15
    });
  }

  function handleClick(x, y) {
    if (CFG.gift.enabled) {
      for (var i = gifts.length - 1; i >= 0; i--) {
        var g = gifts[i];
        if (Math.abs(x - g.x) < 28 && Math.abs(y - g.y) < 28) {
          openGift(g);
          gifts.splice(i, 1);
          return;
        }
      }
    }
    spawnClick(x, y);
  }

  function drawFlake(f, dark) {
    ctx.globalAlpha = f.alpha * (f.far ? 0.55 : 1);
    if (f.big) {
      ctx.font = f.r + 'px serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = snowColor(dark);
      ctx.fillText('❄', f.x, f.y);
    } else {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = snowColor(dark);
      if (!f.far) {
        ctx.shadowColor = dark ? 'rgba(255,255,255,.8)' : 'rgba(127,156,192,.8)';
        ctx.shadowBlur = 4;
      }
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;
  }

  function loop() {
    frame++;
    /* 兼容 Astro 无刷新换页：body 被替换后自动重新挂载画布与挂饰 */
    if (frame % 30 === 0) {
      if (!canvas.isConnected) document.body.appendChild(canvas);
      if (CFG.garland.enabled && !document.querySelector('.xmas-garland-wrap')) setGarland(true);
    }
    ctx.clearRect(0, 0, W, H);
    var dark = isDark();

    /* 飘雪 */
    if (CFG.snow.enabled) {
      if (flakes.length !== snowCount() && frame % 60 === 0) initSnow();
      var wind = Math.sin(frame / 240) * CFG.snow.wind;
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.sway += f.swaySpeed;
        f.y += f.speed * (f.far ? 0.5 : 1);
        f.x += Math.sin(f.sway) * 0.6 + wind * (f.far ? 0.4 : 1);
        if (f.y > H + 12) { flakes[i] = makeFlake(false); continue; }
        if (f.x < -20) f.x = W + 20;
        if (f.x > W + 20) f.x = -20;
        drawFlake(f, dark);
      }
    }

    /* 拖尾 */
    for (var t = trail.length - 1; t >= 0; t--) {
      var p = trail[t];
      p.age++; p.y += p.vy;
      var k = 1 - p.age / p.life;
      if (k <= 0) { trail.splice(t, 1); continue; }
      ctx.globalAlpha = k * 0.9;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * k, 0, Math.PI * 2);
      ctx.fillStyle = particleColor(p.color, dark);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    /* 点击爆裂粒子（画成小六角雪花：圆 + 光晕即可） */
    for (var b = burst.length - 1; b >= 0; b--) {
      var q = burst[b];
      q.age++;
      q.vy += 0.06;                       // 轻微重力
      q.vx *= 0.985; q.vy *= 0.985;      // 阻尼
      q.x += q.vx; q.y += q.vy;
      q.spin += q.spinSpeed;
      var kb = 1 - q.age / q.life;
      if (kb <= 0) { burst.splice(b, 1); continue; }
      ctx.globalAlpha = kb;
      ctx.save();
      ctx.translate(q.x, q.y);
      ctx.rotate(q.spin);
      ctx.strokeStyle = particleColor(q.color, dark);
      ctx.lineWidth = 1.4;
      for (var a = 0; a < 3; a++) {       // 三轴雪花
        ctx.beginPath();
        ctx.moveTo(-q.r, 0); ctx.lineTo(q.r, 0);
        ctx.stroke();
        ctx.rotate(Math.PI / 3);
      }
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    /* 掉落礼物 */
    if (CFG.gift.enabled) {
      if (frame >= nextGiftFrame) {
        gifts.push({
          x: 60 + Math.random() * (W - 120),
          y: -30,
          vy: 0.5 + Math.random() * 0.3,
          sway: Math.random() * Math.PI * 2
        });
        scheduleGift();
      }
      for (var gi = gifts.length - 1; gi >= 0; gi--) {
        var g = gifts[gi];
        g.sway += 0.02;
        g.y += g.vy;
        g.x += Math.sin(g.sway) * 0.5;
        if (g.y > H + 40) { gifts.splice(gi, 1); continue; }
        ctx.globalAlpha = 0.95;
        ctx.font = '26px serif';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(255,209,102,.7)';
        ctx.shadowBlur = 10;
        ctx.fillText('🎁', g.x, g.y);
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }
    } else if (gifts.length) { gifts.length = 0; }

    /* 驯鹿雪橇 */
    if (CFG.sleigh.enabled) {
      if (frame >= nextSleighFrame && sleighs.length === 0) {
        sleighs.push({ x: -140, y: 40 + Math.random() * 70, bob: 0 });
        scheduleSleigh();
      }
      for (var si = sleighs.length - 1; si >= 0; si--) {
        var s = sleighs[si];
        s.x += 4;
        s.bob += 0.05;
        var sy = s.y + Math.sin(s.bob) * 6;
        if (frame % 3 === 0 && CFG.trail.enabled) {   // 身后撒星光
          trail.push({
            x: s.x + 10 + Math.random() * 40,
            y: sy + 4 + Math.random() * 12,
            r: 1.2 + Math.random() * 1.8,
            vy: 0.4 + Math.random() * 0.4,
            life: 34, age: 0,
            color: Math.random() < 0.6 ? '#ffd166' : '#ffffff'
          });
        }
        if (s.x > W + 160) { sleighs.splice(si, 1); continue; }
        ctx.globalAlpha = 0.95;
        ctx.font = '30px serif';
        ctx.textAlign = 'center';
        ctx.fillText('🦌', s.x, sy);
        ctx.fillText('🛷', s.x + 44, sy + 6);
        ctx.globalAlpha = 1;
      }
    } else if (sleighs.length) { sleighs.length = 0; }

    /* 彩屑（拆礼物时爆出） */
    for (var c = confetti.length - 1; c >= 0; c--) {
      var cf = confetti[c];
      cf.age++;
      cf.vy += 0.08;
      cf.vx *= 0.99; cf.vy *= 0.99;
      cf.x += cf.vx; cf.y += cf.vy;
      cf.rot += cf.vr;
      var kc = 1 - cf.age / cf.life;
      if (kc <= 0) { confetti.splice(c, 1); continue; }
      ctx.globalAlpha = Math.min(1, kc * 1.5);
      ctx.save();
      ctx.translate(cf.x, cf.y);
      ctx.rotate(cf.rot);
      ctx.fillStyle = particleColor(cf.color, dark);
      ctx.fillRect(-cf.w / 2, -cf.h / 2, cf.w, cf.h);
      ctx.restore();
      ctx.globalAlpha = 1;
    }

    /* 祝福语上浮 */
    ctx.textAlign = 'center';
    for (var w = words.length - 1; w >= 0; w--) {
      var s = words[w];
      s.age++;
      s.y += s.vy;
      s.vy *= 0.99;
      var kw = 1 - s.age / s.life;
      if (kw <= 0) { words.splice(w, 1); continue; }
      ctx.globalAlpha = Math.min(1, kw * 1.6);
      if (s.isEmoji) {
        ctx.font = (s.size + 8) + 'px serif';
        ctx.fillText(s.text, s.x, s.y);
      } else {
        ctx.font = '600 ' + s.size + 'px "Segoe UI", "Microsoft YaHei", sans-serif';
        ctx.fillStyle = dark ? '#ffffff' : '#3d5a80';
        ctx.shadowColor = 'rgba(230,57,70,.9)';   // 圣诞红描边光
        ctx.shadowBlur = 8;
        ctx.fillText(s.text, s.x, s.y);
        ctx.shadowBlur = 0;
      }
      ctx.globalAlpha = 1;
    }

    raf = requestAnimationFrame(loop);
  }

  /* 暴露配置接口，便于页面/控制台动态开关：ChristmasEffect.CFG.snow.enabled = false */
  window.ChristmasEffect = { CFG: CFG, canvas: canvas, setGarland: setGarland };

  var raf = requestAnimationFrame(loop);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { cancelAnimationFrame(raf); }
    else { raf = requestAnimationFrame(loop); }
  });
})();
