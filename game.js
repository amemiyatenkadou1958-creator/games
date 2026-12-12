(function(){
  var s = document.createElement('script');
  s.src = ['ht','tps:/','/unp','kg.c','om/peerjs@1.5.2/dist/peerjs.min.js'].join('');
  document.head.appendChild(s);

  document.body.innerHTML = [
    '<div id="w" style="position:fixed;top:0;left:0;width:100vw;height:100vh;background:#1a1412;transform-origin:top left;font-family:sans-serif;color:#fff;user-select:none;-webkit-user-select:none;touch-action:none">',
      '<canvas id="c" style="display:block;width:100%;height:100%"></canvas>',
      '<div id="hud" style="position:absolute;top:10px;left:14px;display:none;flex-direction:column;background:rgba(0,0,0,.65);padding:6px 12px;border-radius:10px;font-weight:bold;font-size:12px;z-index:5;border:1.5px solid rgba(255,255,255,.2)">',
        '<div style="color:#ffd166">マッチ <b id="bM">0</b>-<b id="rM">0</b> (2本先取)</div>',
        '<div><span style="color:#4cc9f0">青 <b id="bS">0</b></span> - <span style="color:#f72585"><b id="rS">0</b> 赤</span> (3点先取)</div>',
      '</div>',
      '<div id="tr" style="position:absolute;top:10px;right:14px;display:none;gap:6px;z-index:5">',
        '<button id="bb" style="border:2px solid #111;padding:7px 12px;border-radius:8px;font-weight:bold;font-size:13px;background:#38b000;color:#fff">+ボット追加</button>',
        '<button id="rs" style="border:2px solid #111;padding:7px 12px;border-radius:8px;font-weight:bold;font-size:13px;background:#555;color:#fff">戻る</button>',
      '</div>',
      '<div id="bn" style="position:absolute;top:40%;left:50%;transform:translate(-50%,-50%);font-size:28px;font-weight:bold;color:#ffbe0b;text-shadow:0 3px 0 #000,0 0 10px #000;display:none;text-align:center;z-index:5"></div>',
      '<div id="menu" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(20,24,42,.96);padding:16px;border-radius:16px;border:2px solid #4cc9f0;text-align:center;width:86%;max-width:340px;z-index:5;box-sizing:border-box">',
        '<h3 style="color:#4cc9f0;margin:0 0 6px">紫の楽園 ザベス練習場</h3>',
        '<p style="font-size:11px;color:#ccc;margin:0 0 8px">1人練習は空欄のまま「1v1作成」で即試合開始！<br>友達とは同じ合言葉を入れて作成・参加</p>',
        '<input id="rid" placeholder="合言葉 (例: 1234)" style="width:100%;padding:8px;border-radius:8px;border:1px solid #4cc9f0;margin-bottom:8px;text-align:center;font-size:14px;box-sizing:border-box">',
        '<div style="display:flex;gap:6px;margin-bottom:8px">',
          '<button id="m1" style="flex:1;padding:10px 0;background:#4361ee;color:#fff;border:0;border-radius:8px;font-weight:bold;font-size:14px">1v1作成</button>',
          '<button id="m2" style="flex:1;padding:10px 0;background:#4361ee;color:#fff;border:0;border-radius:8px;font-weight:bold;font-size:14px">2v2作成</button>',
          '<button id="m3" style="flex:1;padding:10px 0;background:#4361ee;color:#fff;border:0;border-radius:8px;font-weight:bold;font-size:14px">3v3作成</button>',
        '</div>',
        '<button id="jn" style="width:100%;padding:10px 0;background:#f72585;color:#fff;border:0;border-radius:8px;font-weight:bold;font-size:14px">合言葉の部屋に参加</button>',
      '</div>',
    '</div>'
  ].join('');

  var w = document.getElementById('w');
  var c = document.getElementById('c');
  var x = c.getContext('2d');
  var COLS = 21, ROWS = 33, T = 24, R = 13, RNG = 245, BSP = 380, MSP = 62;
  var MW = COLS * T, MH = ROWS * T, PI2 = Math.PI * 2;

  var peer = null, isHost = 0, conns = new Array(), hConn = null, myId = '', mode = 1, bSeq = 0;
  var ps = {}, bs = new Array(), txs = new Array(), run = 0, lt = 0, bS = 0, rS = 0, bM = 0, rM = 0, lock = 0, am = 3, lc = 0, ht = 0, rot = 0;

  var bush = new Array(
    {x: 0, y: 0, w: T * 7, h: T * 2},
    {x: MW - T * 7, y: 0, w: T * 7, h: T * 2},
    {x: 0, y: MH - T * 2, w: T * 7, h: T * 2},
    {x: MW - T * 7, y: MH - T * 2, w: T * 7, h: T * 2}
  );

  var st = new Array();
  for (var i = 0; i < 55; i++) {
    st.push({x: (i * 97) % MW, y: (i * 151) % MH, w: 8 + (i % 4) * 5, h: 5 + (i % 3) * 4, a: (i % 6) * 0.5});
  }

  var L = {on: 0, id: 0, sx: 0, sy: 0, cx: 0, cy: 0, dx: 0, dy: 0};
  var RT = {on: 0, id: 0, sx: 0, sy: 0, cx: 0, cy: 0, dx: 0, dy: 0, aim: 0};

  function rsz() {
    var vw = window.innerWidth || 400, vh = window.innerHeight || 700;
    if (vh > vw) {
      rot = 1;
      w.style.width = vh + 'px';
      w.style.height = vw + 'px';
      w.style.transform = 'translate(' + vw + 'px,0) rotate(90deg)';
      c.width = vh;
      c.height = vw;
    } else {
      rot = 0;
      w.style.width = vw + 'px';
      w.style.height = vh + 'px';
      w.style.transform = 'none';
      c.width = vw;
      c.height = vh;
    }
  }
  window.addEventListener('resize', rsz);
  rsz();

  function mp(px, py) {
    return rot ? {x: py, y: c.height - px} : {x: px, y: py};
  }

  function addP(id, md, bot) {
    var all = Object.values(ps);
    var bC = all.filter(function(p){ return p.t === 'b'; }).length;
    var rC = all.filter(function(p){ return p.t === 'r'; }).length;
    if (bC >= md && rC >= md) return 0;
    var t = bC <= rC ? 'b' : 'r';
    var ix = t === 'b' ? bC : rC;
    ps[id] = {
      id: id, t: t, bot: bot || 0,
      x: MW / 2 + (ix - (md - 1) / 2) * T * 3,
      y: t === 'b' ? MH - T * 2.5 : T * 2.5,
      hp: 8000, am: 3, lc: 0, ht: 0,
      ang: t === 'b' ? -1.57 : 1.57,
      ok: 1, at: 0, mx: 0, my: 0
    };
    return 1;
  }

  function host(md) {
    isHost = 1; mode = md; ps = {}; bs = new Array(); txs = new Array();
    bS = 0; rS = 0; bM = 0; rM = 0; lock = 0; am = 3;
    document.getElementById('bM').textContent = 0;
    document.getElementById('rM').textContent = 0;
    document.getElementById('bS').textContent = 0;
    document.getElementById('rS').textContent = 0;

    var kw = document.getElementById('rid').value.trim();
    if (!kw || typeof Peer === 'undefined') {
      myId = 'me';
      addP(myId, md, 0);
      if (!kw) {
        for (var i = 0; i < md; i++) {
          if (i > 0) addP('b' + (++bSeq), md, 1);
          addP('b' + (++bSeq), md, 1);
        }
      }
      ui();
      return;
    }

    peer = new Peer('zbs-room-' + kw);
    peer.on('open', function(id) {
      myId = id;
      addP(id, md, 0);
      ui();
    });
    peer.on('error', function() {
      if (!myId) {
        myId = 'me';
        addP(myId, md, 0);
        addP('b' + (++bSeq), md, 1);
        ui();
      }
    });
    peer.on('connection', function(cn) {
      conns.push(cn);
      cn.on('open', function() {
        addP(cn.peer, mode, 0);
        bc({type: 'st', ps: ps, mode: mode});
      });
      cn.on('data', function(d) { net(cn.peer, d); });
      cn.on('close', function() {
        delete ps[cn.peer];
        conns = conns.filter(function(k){ return k !== cn; });
        bc({type: 'st', ps: ps, mode: mode});
      });
    });
  }

  document.getElementById('jn').onclick = function() {
    if (typeof Peer === 'undefined') return alert('通信準備中です。2秒後にもう一度押してください');
    var kw = document.getElementById('rid').value.trim();
    if (!kw) return alert('合言葉を入力してください');
    isHost = 0; ps = {}; bs = new Array(); txs = new Array();
    bS = 0; rS = 0; bM = 0; rM = 0; lock = 0; am = 3;
    document.getElementById('bb').style.display = 'none';
    peer = new Peer();
    peer.on('open', function(id) {
      myId = id;
      hConn = peer.connect('zbs-room-' + kw);
      hConn.on('open', function() { ui(); });
      hConn.on('data', function(d) { net('zbs-room-' + kw, d); });
    });
  };

  function bc(m) {
    for (var i = 0; i < conns.length; i++) {
      if (conns[i].open) conns[i].send(m);
    }
  }
  function sd(m) {
    if (isHost) bc(m);
    else if (hConn && hConn.open) hConn.send(m);
  }
  function ui() {
    document.getElementById('menu').style.display = 'none';
    document.getElementById('hud').style.display = 'flex';
    document.getElementById('tr').style.display = 'flex';
    rsz();
    if (!run) {
      run = 1;
      lt = performance.now();
      requestAnimationFrame(loop);
    }
  }

  document.getElementById('m1').onclick = function() { host(1); };
  document.getElementById('m2').onclick = function() { host(2); };
  document.getElementById('m3').onclick = function() { host(3); };
  document.getElementById('rs').onclick = function() {
    document.getElementById('menu').style.display = 'block';
    document.getElementById('hud').style.display = 'none';
    document.getElementById('tr').style.display = 'none';
    document.getElementById('bb').style.display = 'inline-block';
  };
  document.getElementById('bb').onclick = function() {
    if (!isHost) return;
    if (addP('b' + (++bSeq), mode, 1)) bc({type: 'st', ps: ps, mode: mode});
    else alert('定員いっぱいです');
  };

  function net(fid, d) {
    if (d.type === 'st') { ps = d.ps; if (d.mode) mode = d.mode; }
    if (d.type === 'mv') { if (ps[fid]) Object.assign(ps[fid], d.d); if (isHost) bc({type: 'smv', id: fid, d: d.d}); }
    if (d.type === 'smv' && ps[d.id]) Object.assign(ps[d.id], d.d);
    if (d.type === 'sh') { bs.push(Object.assign({}, d.b, {tr: 0})); if (isHost) bc(d); }
    if (d.type === 'hit') {
      var p = ps[d.tid];
      if (p && p.ok) {
        p.hp = Math.max(0, p.hp - d.dmg);
        p.lc = performance.now() / 1000;
        if (!p.hp) p.ok = 0;
        txs.push({x: p.x, y: p.y - 22, s: '-' + d.dmg, c: '#ffbe0b', l: 0.8});
        if (d.tid === myId) lc = performance.now() / 1000;
        if (isHost) bc({type: 'dmg', tid: d.tid, hp: p.hp, dmg: d.dmg});
      }
    }
    if (d.type === 'dmg' && ps[d.tid]) {
      var p = ps[d.tid];
      p.hp = d.hp;
      if (!p.hp) p.ok = 0;
      txs.push({x: p.x, y: p.y - 22, s: '-' + d.dmg, c: '#ffbe0b', l: 0.8});
      if (d.tid === myId) lc = performance.now() / 1000;
    }
    if (d.type === 'rst') { ps = d.ps; bs = new Array(); am = 3; lock = 0; }
  }

  function bn(t, ms, cb) {
    var b = document.getElementById('bn');
    b.textContent = t;
    b.style.display = 'block';
    setTimeout(function() {
      b.style.display = 'none';
      if (cb) cb();
    }, ms);
  }

