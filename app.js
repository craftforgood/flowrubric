(() => {
  'use strict';

  // =========================================================================
  // 1. CONSTANTS & SEVERITY SCALE
  // =========================================================================
  const SEVERITY_META = {
    0: { label: '亮點', en: 'Highlight', cls: 'sev-0' },
    1: { label: '輕微', en: 'Minor', cls: 'sev-1' },
    2: { label: '中等', en: 'Medium', cls: 'sev-2' },
    3: { label: '嚴重', en: 'High', cls: 'sev-3' },
    4: { label: '阻斷', en: 'Blocker', cls: 'sev-4' }
  };

  const IMAGE_EXT_RE = /\.(png|jpe?g|webp)$/i;
  const ZIP_EXT_RE = /\.zip$/i;
  const MAX_SHEETS_PER_BATCH = 10;
  const MAX_SCREENS_PER_BATCH = 250; // 10 sheets * 5x5

  // =========================================================================
  // 2. DYNAMIC GRID PLANNER (STRICT <= 10 CONTACT SHEETS PER BATCH)
  // =========================================================================
  function getGridSpec(count) {
    if (count <= 16) return { cols: 2, rows: 2, perSheet: 4 };   // max 4 sheets
    if (count <= 160) return { cols: 4, rows: 4, perSheet: 16 }; // max 10 sheets
    return { cols: 5, rows: 5, perSheet: 25 };                   // max 10 sheets (<=250)
  }

  function planBatches(allScreens) {
    const batches = [];
    for (let i = 0; i < allScreens.length; i += MAX_SCREENS_PER_BATCH) {
      const items = allScreens.slice(i, i + MAX_SCREENS_PER_BATCH);
      const spec = getGridSpec(items.length);
      const sheetCount = Math.ceil(items.length / spec.perSheet);
      batches.push({
        index: batches.length,
        items,
        ...spec,
        sheetCount
      });
    }
    return batches;
  }

  // =========================================================================
  // 3. INLINE SVG WIREFRAME DEMO (Zero Real App Screenshots / PII)
  // =========================================================================
  function svgToDataUrl(svg) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function phoneFrame(title, subtitle, innerSvg) {
    return svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 560" width="280" height="560">
      <rect width="280" height="560" rx="28" fill="#FFFFFF"/>
      <rect x="0.75" y="0.75" width="278.5" height="558.5" rx="27.25" fill="none" stroke="#DFD8CB" stroke-width="1.5"/>
      <text x="22" y="26" font-family="-apple-system,sans-serif" font-size="11" font-weight="700" fill="#1B2121">9:41</text>
      <rect x="108" y="13" width="64" height="16" rx="8" fill="#1B2121"/>
      <rect x="234" y="16" width="24" height="11" rx="3" fill="none" stroke="#1B2121" stroke-width="1.3"/>
      <rect x="236" y="18" width="16" height="7" rx="1.5" fill="#1B2121"/>
      <text x="22" y="64" font-family="-apple-system,sans-serif" font-size="17" font-weight="800" fill="#1B2121">${title}</text>
      <text x="22" y="83" font-family="-apple-system,sans-serif" font-size="11" fill="#546060">${subtitle}</text>
      ${innerSvg}
      <rect x="92" y="542" width="96" height="4.5" rx="2.25" fill="#1B2121" opacity="0.22"/>
    </svg>`);
  }

  function buildDemoData() {
    const flowPulseScreens = [
      {
        filename: '01_welcome.png',
        title: '歡迎頁',
        url: phoneFrame('FlowPulse', 'Calm daily rhythm in 5 minutes', `
          <rect x="22" y="114" width="236" height="186" rx="18" fill="#EAF2F2"/>
          <circle cx="140" cy="196" r="54" fill="#1B4B4E" opacity="0.12"/>
          <circle cx="140" cy="196" r="34" fill="#1B4B4E"/>
          <path d="M126 196l9 9 19-20" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="140" y="274" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="12" font-weight="700" fill="#1B4B4E">No clutter. One habit at a time.</text>
          <rect x="22" y="330" width="236" height="14" rx="7" fill="#E8E1D5"/>
          <rect x="22" y="352" width="188" height="12" rx="6" fill="#F1ECE4"/>
          <rect x="22" y="424" width="236" height="46" rx="12" fill="#1B4B4E"/>
          <text x="140" y="452" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="13.5" font-weight="700" fill="#fff">開始體驗</text>
          <text x="140" y="496" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="11.5" font-weight="600" fill="#1B4B4E">已有帳號？登入</text>
        `)
      },
      {
        filename: '02_goal_quiz.png',
        title: '目標問卷',
        url: phoneFrame('你想先改善什麼？', '步驟 2 / 4 · 單選', `
          <rect x="22" y="98" width="236" height="5" rx="2.5" fill="#E8E1D5"/>
          <rect x="22" y="98" width="118" height="5" rx="2.5" fill="#1B4B4E"/>
          <rect x="22" y="124" width="236" height="60" rx="12" fill="#E5F0F0" stroke="#1B4B4E" stroke-width="1.8"/>
          <text x="40" y="150" font-family="-apple-system,sans-serif" font-size="12.5" font-weight="700" fill="#1B4B4E">深度專注衝刺</text>
          <text x="40" y="168" font-family="-apple-system,sans-serif" font-size="10.5" fill="#465151">25–45 分鐘無干擾工作段</text>
          <circle cx="234" cy="154" r="9" fill="#1B4B4E"/>
          <rect x="22" y="198" width="236" height="60" rx="12" fill="#FAF8F4" stroke="#DFD8CB"/>
          <text x="40" y="224" font-family="-apple-system,sans-serif" font-size="12.5" font-weight="700" fill="#1B2121">溫和晨間習慣</text>
          <text x="40" y="242" font-family="-apple-system,sans-serif" font-size="10.5" fill="#546060">輕量打卡與伸展提醒</text>
          <rect x="22" y="272" width="236" height="60" rx="12" fill="#FAF8F4" stroke="#DFD8CB"/>
          <text x="40" y="298" font-family="-apple-system,sans-serif" font-size="12.5" font-weight="700" fill="#1B2121">睡前放鬆流程</text>
          <text x="40" y="316" font-family="-apple-system,sans-serif" font-size="10.5" fill="#546060">關閉螢幕提示與簡短紀錄</text>
          <rect x="22" y="346" width="236" height="60" rx="12" fill="#FAF8F4" stroke="#DFD8CB"/>
          <text x="40" y="372" font-family="-apple-system,sans-serif" font-size="12.5" font-weight="700" fill="#1B2121">精力追蹤</text>
          <text x="40" y="390" font-family="-apple-system,sans-serif" font-size="10.5" fill="#546060">找出每週最高效時段</text>
          <rect x="22" y="458" width="236" height="46" rx="12" fill="#1B4B4E"/>
          <text x="140" y="486" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="13.5" font-weight="700" fill="#fff">繼續</text>
        `)
      },
      {
        filename: '03_plan_ready.png',
        title: '專屬計畫完成',
        url: phoneFrame('你的計畫已準備好', '14 天入門節奏提案', `
          <rect x="22" y="106" width="236" height="118" rx="16" fill="#1B4B4E"/>
          <text x="38" y="136" font-family="-apple-system,sans-serif" font-size="11" font-weight="700" fill="#C7DFDF">第 1–2 週焦點</text>
          <text x="38" y="162" font-family="-apple-system,sans-serif" font-size="18" font-weight="800" fill="#fff">每日 3 段節奏</text>
          <text x="38" y="186" font-family="-apple-system,sans-serif" font-size="11.5" fill="#DCEBEB">預估每週多出 4.5 小時專注</text>
          <rect x="38" y="198" width="120" height="8" rx="4" fill="#fff" opacity="0.28"/>
          <rect x="38" y="198" width="76" height="8" rx="4" fill="#7CE0B9"/>
          <rect x="22" y="246" width="236" height="48" rx="10" fill="#FAF8F4" stroke="#DFD8CB"/>
          <text x="38" y="275" font-family="-apple-system,sans-serif" font-size="12" font-weight="600" fill="#1B2121">08:30 · 晨間意圖（2 分鐘）</text>
          <rect x="22" y="306" width="236" height="48" rx="10" fill="#FAF8F4" stroke="#DFD8CB"/>
          <text x="38" y="335" font-family="-apple-system,sans-serif" font-size="12" font-weight="600" fill="#1B2121">10:00 · 深度專注（25 分鐘）</text>
          <rect x="22" y="366" width="236" height="48" rx="10" fill="#FAF8F4" stroke="#DFD8CB"/>
          <text x="38" y="395" font-family="-apple-system,sans-serif" font-size="12" font-weight="600" fill="#1B2121">21:30 · 晚間回顧（3 分鐘）</text>
          <rect x="22" y="458" width="236" height="46" rx="12" fill="#1B4B4E"/>
          <text x="140" y="486" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="13.5" font-weight="700" fill="#fff">查看試用方案</text>
        `)
      },
      {
        filename: '04_trial_paywall.png',
        title: '試用時間軸付費牆',
        url: phoneFrame('免費試用 7 天', '隨時取消 · 不會無故扣款', `
          <text x="246" y="38" font-family="-apple-system,sans-serif" font-size="16" fill="#B6B0A4">✕</text>
          <line x1="42" y1="126" x2="42" y2="274" stroke="#CFE0E0" stroke-width="4" stroke-linecap="round"/>
          <circle cx="42" cy="126" r="10" fill="#165B43"/>
          <text x="64" y="124" font-family="-apple-system,sans-serif" font-size="12.5" font-weight="700" fill="#1B2121">今天 · 解鎖全部功能</text>
          <text x="64" y="140" font-family="-apple-system,sans-serif" font-size="10.5" fill="#546060">所有流程、小工具與同步</text>
          <circle cx="42" cy="200" r="10" fill="#92400E"/>
          <text x="64" y="198" font-family="-apple-system,sans-serif" font-size="12.5" font-weight="700" fill="#1B2121">第 5 天 · 扣款前提醒</text>
          <text x="64" y="214" font-family="-apple-system,sans-serif" font-size="10.5" fill="#546060">電郵與推播通知提醒</text>
          <circle cx="42" cy="274" r="10" fill="#1B4B4E"/>
          <text x="64" y="272" font-family="-apple-system,sans-serif" font-size="12.5" font-weight="700" fill="#1B2121">第 7 天 · 試用轉正式</text>
          <text x="64" y="288" font-family="-apple-system,sans-serif" font-size="10.5" fill="#546060">$48/年（約 $4.00/月）</text>
          <rect x="22" y="324" width="236" height="54" rx="12" fill="#E5F0F0" stroke="#1B4B4E" stroke-width="1.8"/>
          <text x="38" y="348" font-family="-apple-system,sans-serif" font-size="12.5" font-weight="700" fill="#1B4B4E">年費 · 最超值</text>
          <text x="38" y="366" font-family="-apple-system,sans-serif" font-size="11" fill="#465151">$48.00 / 年 · 省 55%</text>
          <rect x="22" y="388" width="236" height="46" rx="12" fill="#FAF8F4" stroke="#DFD8CB"/>
          <text x="38" y="416" font-family="-apple-system,sans-serif" font-size="12" font-weight="600" fill="#1B2121">月費 · $8.99 / 月</text>
          <rect x="22" y="458" width="236" height="46" rx="12" fill="#1B4B4E"/>
          <text x="140" y="486" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="13.5" font-weight="700" fill="#fff">開始 7 天免費試用</text>
        `)
      },
      {
        filename: '05_upsell_modal.png',
        title: '限時加購彈窗',
        url: phoneFrame('等等 — 限時 3 折！', '一次性優惠將於 01:49 後失效', `
          <rect x="18" y="102" width="244" height="398" rx="20" fill="#1B2121" opacity="0.06"/>
          <rect x="24" y="116" width="232" height="354" rx="18" fill="#FFFFFF" stroke="#991B1B" stroke-width="1.8"/>
          <rect x="64" y="138" width="152" height="28" rx="14" fill="#FEE2E2"/>
          <text x="140" y="156" text-anchor="middle" font-family="ui-monospace,monospace" font-size="12" font-weight="800" fill="#991B1B">倒數 01:49</text>
          <text x="140" y="210" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="30" font-weight="900" fill="#1B2121">70% OFF</text>
          <text x="140" y="236" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="12" fill="#465151">首年只需 $14.40！</text>
          <rect x="44" y="264" width="192" height="64" rx="10" fill="#FAF8F4" stroke="#DFD8CB"/>
          <text x="140" y="290" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="11.5" font-weight="700" fill="#1B2121">關閉此彈窗後，</text>
          <text x="140" y="308" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="11" fill="#546060">此優惠將永久消失。</text>
          <rect x="44" y="352" width="192" height="46" rx="12" fill="#9A3412"/>
          <text x="140" y="380" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="13" font-weight="700" fill="#fff">立即領取優惠</text>
          <text x="140" y="424" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="9.5" fill="#7D8686">不了，我寧願付原價</text>
          <text x="140" y="452" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="9" fill="#8C9494">次年自動以 $48/年續訂。</text>
        `)
      }
    ];

    const moveDeskScreens = [
      {
        filename: '01_filter_library.png',
        title: '篩選片庫',
        url: phoneFrame('伸展片庫', '18 組引導伸展 · 依時間篩選', `
          <rect x="22" y="102" width="54" height="28" rx="14" fill="#1B4B4E"/>
          <text x="49" y="120" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="11" font-weight="700" fill="#fff">全部</text>
          <rect x="84" y="102" width="60" height="28" rx="14" fill="#FAF8F4" stroke="#DFD8CB"/>
          <text x="114" y="120" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="11" font-weight="600" fill="#1B2121">肩頸</text>
          <rect x="152" y="102" width="56" height="28" rx="14" fill="#FAF8F4" stroke="#DFD8CB"/>
          <text x="180" y="120" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="11" font-weight="600" fill="#1B2121">下背</text>
          <rect x="216" y="102" width="54" height="28" rx="14" fill="#FAF8F4" stroke="#DFD8CB"/>
          <text x="243" y="120" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="11" font-weight="600" fill="#1B2121">5 分鐘</text>
          <rect x="22" y="148" width="236" height="100" rx="14" fill="#E5F0F0"/>
          <rect x="36" y="164" width="76" height="20" rx="10" fill="#1B4B4E"/>
          <text x="74" y="178" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="10" font-weight="700" fill="#fff">6 分鐘 · 入門</text>
          <text x="36" y="208" font-family="-apple-system,sans-serif" font-size="14" font-weight="800" fill="#1B2121">肩頸舒緩伸展</text>
          <text x="36" y="228" font-family="-apple-system,sans-serif" font-size="11" fill="#465151">坐姿 · 免器材</text>
          <rect x="22" y="262" width="236" height="96" rx="14" fill="#FAF8F4" stroke="#DFD8CB"/>
          <text x="36" y="294" font-family="-apple-system,sans-serif" font-size="14" font-weight="700" fill="#1B2121">下背減壓練習</text>
          <text x="36" y="314" font-family="-apple-system,sans-serif" font-size="11" fill="#546060">8 分鐘 · 站姿 · 4 個動作</text>
          <rect x="36" y="328" width="84" height="16" rx="8" fill="#FEF3C7"/>
          <text x="78" y="340" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="9.5" font-weight="700" fill="#92400E">下午 3 點熱門</text>
          <rect x="22" y="372" width="236" height="96" rx="14" fill="#FAF8F4" stroke="#DFD8CB"/>
          <text x="36" y="404" font-family="-apple-system,sans-serif" font-size="14" font-weight="700" fill="#1B2121">手腕打字放鬆</text>
          <text x="36" y="424" font-family="-apple-system,sans-serif" font-size="11" fill="#546060">4 分鐘 · 坐姿 · 5 個動作</text>
        `)
      },
      {
        filename: '02_routine_detail.png',
        title: '課程詳情',
        url: phoneFrame('肩頸舒緩伸展', '6 分鐘 · 坐姿 · 免器材', `
          <rect x="22" y="102" width="236" height="122" rx="14" fill="#1B4B4E"/>
          <circle cx="140" cy="162" r="24" fill="#fff" opacity="0.22"/>
          <polygon points="134,150 154,162 134,174" fill="#fff"/>
          <text x="22" y="254" font-family="-apple-system,sans-serif" font-size="12" font-weight="700" fill="#1B2121">共 4 個動作</text>
          <rect x="22" y="268" width="236" height="44" rx="10" fill="#FAF8F4" stroke="#DFD8CB"/>
          <text x="36" y="294" font-family="-apple-system,sans-serif" font-size="12" font-weight="600" fill="#1B2121">1. 緩慢收下巴 · 60 秒</text>
          <rect x="22" y="320" width="236" height="44" rx="10" fill="#FAF8F4" stroke="#DFD8CB"/>
          <text x="36" y="346" font-family="-apple-system,sans-serif" font-size="12" font-weight="600" fill="#1B2121">2. 肩胛繞環 · 90 秒</text>
          <rect x="22" y="372" width="236" height="44" rx="10" fill="#FAF8F4" stroke="#DFD8CB"/>
          <text x="36" y="398" font-family="-apple-system,sans-serif" font-size="12" font-weight="600" fill="#1B2121">3. 左右側頸伸展 · 120 秒</text>
          <rect x="22" y="458" width="236" height="46" rx="12" fill="#1B4B4E"/>
          <text x="140" y="486" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="13.5" font-weight="700" fill="#fff">開始跟練</text>
        `)
      },
      {
        filename: '03_guided_player.png',
        title: '跟練播放器',
        url: phoneFrame('動作 2 / 4', '肩胛繞環 · 放鬆下顎', `
          <rect x="22" y="100" width="54" height="6" rx="3" fill="#1B4B4E"/>
          <rect x="82" y="100" width="54" height="6" rx="3" fill="#DFD8CB"/>
          <rect x="82" y="100" width="32" height="6" rx="3" fill="#1B4B4E"/>
          <rect x="142" y="100" width="54" height="6" rx="3" fill="#DFD8CB"/>
          <rect x="202" y="100" width="54" height="6" rx="3" fill="#DFD8CB"/>
          <rect x="22" y="126" width="236" height="226" rx="16" fill="#EAF2F2"/>
          <circle cx="140" cy="216" r="46" fill="#1B4B4E" opacity="0.16"/>
          <text x="140" y="226" text-anchor="middle" font-family="ui-monospace,monospace" font-size="32" font-weight="800" fill="#1B4B4E">00:42</text>
          <text x="140" y="320" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="12" font-weight="600" fill="#465151">下一個：左右側頸伸展</text>
          <circle cx="72" cy="430" r="24" fill="#FAF8F4" stroke="#DFD8CB"/>
          <text x="72" y="435" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="14" font-weight="700" fill="#1B2121">⏮</text>
          <circle cx="140" cy="430" r="34" fill="#1B4B4E"/>
          <text x="140" y="437" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="18" font-weight="700" fill="#fff">❚❚</text>
          <circle cx="208" cy="430" r="24" fill="#FAF8F4" stroke="#DFD8CB"/>
          <text x="208" y="435" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="14" font-weight="700" fill="#1B2121">⏭</text>
        `)
      },
      {
        filename: '04_completion_checkin.png',
        title: '完成打卡',
        url: phoneFrame('完成得很棒！', '已記錄 6 分鐘 · 連續 4 天', `
          <circle cx="140" cy="176" r="46" fill="#E4F3EC"/>
          <path d="M119 176l14 14 29-30" fill="none" stroke="#165B43" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="140" y="252" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="15" font-weight="800" fill="#1B2121">肩頸舒緩伸展</text>
          <text x="140" y="274" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="11.5" fill="#546060">現在覺得肩頸緊繃度如何？</text>
          <rect x="22" y="302" width="72" height="52" rx="12" fill="#E4F3EC" stroke="#165B43" stroke-width="1.5"/>
          <text x="58" y="333" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="11.5" font-weight="700" fill="#165B43">放鬆了</text>
          <rect x="104" y="302" width="72" height="52" rx="12" fill="#FAF8F4" stroke="#DFD8CB"/>
          <text x="140" y="333" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="11.5" font-weight="600" fill="#1B2121">差不多</text>
          <rect x="186" y="302" width="72" height="52" rx="12" fill="#FAF8F4" stroke="#DFD8CB"/>
          <text x="222" y="333" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="11.5" font-weight="600" fill="#1B2121">更緊繃</text>
          <rect x="22" y="458" width="236" height="46" rx="12" fill="#1B4B4E"/>
          <text x="140" y="486" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="13.5" font-weight="700" fill="#fff">繼續</text>
        `)
      },
      {
        filename: '05_pain_traffic_light.png',
        title: '不適紅綠燈回饋',
        url: phoneFrame('是否有任何不適？', '我們會據此調整明日強度', `
          <rect x="22" y="122" width="236" height="72" rx="14" fill="#E4F3EC" stroke="#165B43" stroke-width="1.5"/>
          <circle cx="48" cy="158" r="12" fill="#165B43"/>
          <text x="72" y="153" font-family="-apple-system,sans-serif" font-size="13" font-weight="800" fill="#165B43">綠燈 · 感覺舒適</text>
          <text x="72" y="172" font-family="-apple-system,sans-serif" font-size="11" fill="#2A5847">溫和伸展，狀態良好</text>
          <rect x="22" y="210" width="236" height="72" rx="14" fill="#FEF3C7" stroke="#92400E" stroke-width="1.5"/>
          <circle cx="48" cy="246" r="12" fill="#B45309"/>
          <text x="72" y="241" font-family="-apple-system,sans-serif" font-size="13" font-weight="800" fill="#92400E">黃燈 · 輕微拉扯</text>
          <text x="72" y="260" font-family="-apple-system,sans-serif" font-size="11" fill="#703B0E">下次改為較溫和的停留時間</text>
          <rect x="22" y="298" width="236" height="72" rx="14" fill="#FEE2E2" stroke="#991B1B" stroke-width="1.5"/>
          <circle cx="48" cy="334" r="12" fill="#991B1B"/>
          <text x="72" y="329" font-family="-apple-system,sans-serif" font-size="13" font-weight="800" fill="#991B1B">紅燈 · 明顯刺痛</text>
          <text x="72" y="348" font-family="-apple-system,sans-serif" font-size="11" fill="#7A2A2A">停止該動作並提供安全替代</text>
          <rect x="22" y="458" width="236" height="46" rx="12" fill="#1B4B4E"/>
          <text x="140" y="486" text-anchor="middle" font-family="-apple-system,sans-serif" font-size="13.5" font-weight="700" fill="#fff">儲存回饋</text>
        `)
      }
    ];

    const sampleAudit = {
      project: '示範專案（FlowPulse ＆ MoveDesk）',
      lanes: [
        {
          lane: 'FlowPulse',
          summary: '引導問卷與透明試用時間軸建立良好信任，但結尾出現倒數假緊迫彈窗，大幅削弱品牌信任感。',
          worth_copying: [
            '「今天 → 第 5 天提醒 → 第 7 天扣款」垂直時間軸有效降低試用焦慮。',
            '單一目標選項卡搭配清晰進度條，問卷負擔低。'
          ],
          avoid: [
            '倒數計時假緊迫（01:49）與愧疚式關閉文案（「我寧願付原價」）。',
            '自動續訂條款字體過小且對比不足。'
          ],
          dimensions: [
            { name: '50ms 第一印象', score: 4, note: '配色沉穩、單一主按鈕聚焦清晰。' },
            { name: '資訊架構與篩選', score: 4, note: '四選項簡潔易掃讀。' },
            { name: '執行 / 播放流程', score: 3, note: '線性流程順暢。' },
            { name: '個人化與信任', score: 4, note: '課表預覽具體回應問卷選擇。' },
            { name: '入門阻力', score: 4, note: '先呈現價值再提示帳號登入。' },
            { name: '變現節制', score: 2, note: '限時加購彈窗破壞前期建立的信任。' },
            { name: '語言一致性', score: 4, note: '前四頁語氣平和一致，彈窗突轉強硬。' }
          ],
          findings: [
            {
              screen_file: '01_welcome.png',
              severity: 0,
              category: '第一印象',
              title: '價值主張明確且單一主按鈕清晰',
              evidence: '畫面只有一個主要 CTA「開始體驗」與低干擾登入連結。',
              recommendation: '保留此克制感作為全產品入口標準。'
            },
            {
              screen_file: '02_goal_quiz.png',
              severity: 1,
              category: '引導流程',
              title: '個人化步驟缺少「略過」選項',
              evidence: '進度條顯示步驟 2 / 4，底部僅提供「繼續」。',
              recommendation: '加上低調的「先略過」文字連結給想快速瀏覽的使用者。'
            },
            {
              screen_file: '03_plan_ready.png',
              severity: 0,
              category: '信任感',
              title: '付費牆前先展示具體個人課表',
              evidence: '以時間軸呈現 3 個來自問卷結果的每日任務。',
              recommendation: '可加上可切換提醒時間的開關提升掌控感。'
            },
            {
              screen_file: '04_trial_paywall.png',
              severity: 0,
              category: '變現透明度',
              title: '試用扣款時間軸清楚誠實',
              evidence: '明確標示第 5 天會先通知提醒，第 7 天才轉為正式年費。',
              recommendation: '維持年費總額清晰可見。'
            },
            {
              screen_file: '04_trial_paywall.png',
              severity: 2,
              category: '無障礙',
              title: '關閉按鈕（✕）對比度偏低',
              evidence: '右上角關閉圖示使用淺灰（#B6B0A4），在白底上辨識度不足。',
              recommendation: '提高對比至 ≥ 4.5:1 並放大點擊區域至 44×44px。'
            },
            {
              screen_file: '05_upsell_modal.png',
              severity: 4,
              category: '暗黑模式',
              title: '假倒數緊迫感＋愧疚式關閉文案',
              evidence: '紅色「倒數 01:49」搭配「不了，我寧願付原價」。',
              recommendation: '改為平和中性的「暫不需要」並誠實說明優惠期限。'
            }
          ]
        },
        {
          lane: 'MoveDesk',
          summary: '片庫與跟練播放器阻力極低，分段進度條與「不適紅綠燈」回饋設計尤其出色。',
          worth_copying: [
            '分段進度條同時表達目前動作與整體課程進度。',
            '紅綠燈不適回饋讓使用者明確知道明日計畫會如何自動調整。'
          ],
          avoid: [
            '橫向篩選列右側標籤截斷時缺少捲動提示漸層。',
            '跟練途中缺少快速靜音或動作替代按鈕。'
          ],
          dimensions: [
            { name: '50ms 第一印象', score: 4, note: '時間與部位標籤清楚直觀。' },
            { name: '資訊架構與篩選', score: 4, note: '快速回應「我只有 5 分鐘」的需求。' },
            { name: '執行 / 播放流程', score: 5, note: '分段倒數與下一個動作預告非常清晰。' },
            { name: '個人化與信任', score: 5, note: '紅綠燈回饋建立高度安全感。' },
            { name: '入門阻力', score: 4, note: '從詳情頁一鍵進入跟練。' },
            { name: '變現節制', score: 5, note: '跟練期間零推銷干擾。' },
            { name: '語言一致性', score: 4, note: '提示文案溫和易讀。' }
          ],
          findings: [
            {
              screen_file: '01_filter_library.png',
              severity: 1,
              category: '篩選',
              title: '右側篩選標籤缺乏捲動提示',
              evidence: '「5 分鐘」膠囊貼近螢幕邊緣，沒有漸層淡出提示。',
              recommendation: '在右側加入細微漸層遮罩，暗示可橫向滑動。'
            },
            {
              screen_file: '02_routine_detail.png',
              severity: 2,
              category: '資訊架構',
              title: '第 4 個動作被主按鈕遮擋',
              evidence: '首屏僅顯示前 3 個動作且沒有繼續下滑的視覺線索。',
              recommendation: '在標題下方加上精簡摘要標籤（4 動作・6 分鐘・免器材）。'
            },
            {
              screen_file: '03_guided_player.png',
              severity: 0,
              category: '播放器',
              title: '分段進度條＋下一動作預告',
              evidence: '4 條獨立進度條精準對應 4 個動作與 00:42 倒數。',
              recommendation: '建議推廣到所有多步驟引導流程。'
            },
            {
              screen_file: '03_guided_player.png',
              severity: 3,
              category: '易用性',
              title: '缺少語音靜音與替代動作捷徑',
              evidence: '倒數下方僅有上一步／暫停／下一步控制。',
              recommendation: '補上靜音開關與「換一個較溫和動作」安全捷徑。'
            },
            {
              screen_file: '04_completion_checkin.png',
              severity: 0,
              category: '回饋',
              title: '一鍵輕量放鬆度打卡',
              evidence: '3 個平衡膠囊（放鬆了／差不多／更緊繃）完成記錄。',
              recommendation: '可維持無預設選取以避免誘導式偏差。'
            },
            {
              screen_file: '05_pain_traffic_light.png',
              severity: 0,
              category: '信任與安全',
              title: '紅綠燈不適回饋閉環清晰',
              evidence: '綠／黃／紅明確寫出明日強度的自動調整方式。',
              recommendation: '保留直白且無醫療誇大的安全文案。'
            }
          ]
        }
      ]
    };

    return {
      lanes: [
        { name: 'FlowPulse', screens: flowPulseScreens },
        { name: 'MoveDesk', screens: moveDeskScreens }
      ],
      audit: sampleAudit,
      isDemo: true
    };
  }

  // =========================================================================
  // 4. APPLICATION STATE
  // =========================================================================
  const state = {
    lanes: [],
    audit: null,
    isDemo: true,
    createdUrls: [],
    batches: [],        // dynamic <=10-sheet batches
    activeBatchIdx: 0,
    contactSheets: [],  // sheets for active batch
    sheetJobId: 0,
    panX: 0,
    panY: 0,
    zoom: 0.9,
    isPanning: false,
    panStartX: 0,
    panStartY: 0,
    selectedRef: null,
    canvasFilter: 'all',      // 'all' | 'high' | '2' | '1' | '0'
    brokenEdges: new Set(),   // keys: `${laneName}::${left}->${right}`
    suggestedOrders: [],      // [{ laneName, order: [...] }]
    dragRef: null,            // { laneIdx, screenIdx }
    lightboxIdx: -1
  };

  // =========================================================================
  // 5. DOM REFERENCES
  // =========================================================================
  const els = {
    dropzone: document.getElementById('dropzone'),
    workspaceSummary: document.getElementById('workspaceSummary'),
    btnUploadFiles: document.getElementById('btnUploadFiles'),
    btnUploadFolder: document.getElementById('btnUploadFolder'),
    btnResetDemo: document.getElementById('btnResetDemo'),
    inputFiles: document.getElementById('inputFiles'),
    inputFolder: document.getElementById('inputFolder'),

    canvasViewport: document.getElementById('canvasViewport'),
    canvasScrollHint: document.getElementById('canvasScrollHint'),
    canvasFilterBar: document.getElementById('canvasFilterBar'),
    suggestedOrderBanner: document.getElementById('suggestedOrderBanner'),
    suggestedOrderText: document.getElementById('suggestedOrderText'),
    btnApplySuggestedOrder: document.getElementById('btnApplySuggestedOrder'),
    btnDismissSuggestedOrder: document.getElementById('btnDismissSuggestedOrder'),
    canvasStage: document.getElementById('canvasStage'),
    swimlanesContainer: document.getElementById('swimlanesContainer'),
    btnZoomOut: document.getElementById('btnZoomOut'),
    btnZoomIn: document.getElementById('btnZoomIn'),
    btnZoomFit: document.getElementById('btnZoomFit'),
    zoomReadout: document.getElementById('zoomReadout'),

    detailPanel: document.getElementById('detailPanel'),
    detailLaneTag: document.getElementById('detailLaneTag'),
    detailFilename: document.getElementById('detailFilename'),
    detailCounter: document.getElementById('detailCounter'),
    detailImage: document.getElementById('detailImage'),
    detailFindings: document.getElementById('detailFindings'),
    btnCloseDetail: document.getElementById('btnCloseDetail'),
    btnDetailPrev: document.getElementById('btnDetailPrev'),
    btnDetailNext: document.getElementById('btnDetailNext'),

    sheetStatusPill: document.getElementById('sheetStatusPill'),
    btnDownloadAllSheets: document.getElementById('btnDownloadAllSheets'),
    batchSwitcherWrap: document.getElementById('batchSwitcherWrap'),
    batchButtons: document.getElementById('batchButtons'),
    sheetsGrid: document.getElementById('sheetsGrid'),

    promptBatchNote: document.getElementById('promptBatchNote'),
    promptTextarea: document.getElementById('promptTextarea'),
    btnCopyPrompt: document.getElementById('btnCopyPrompt'),
    btnSampleJson: document.getElementById('btnSampleJson'),
    btnUploadJson: document.getElementById('btnUploadJson'),
    inputJsonFile: document.getElementById('inputJsonFile'),
    jsonError: document.getElementById('jsonError'),
    jsonTextarea: document.getElementById('jsonTextarea'),
    btnApplyJson: document.getElementById('btnApplyJson'),

    reportProjectSubtitle: document.getElementById('reportProjectSubtitle'),
    reportSynthesis: document.getElementById('reportSynthesis'),
    rawFindingsSummary: document.getElementById('rawFindingsSummary'),
    filterLane: document.getElementById('filterLane'),
    filterSeverity: document.getElementById('filterSeverity'),
    reportFilterCount: document.getElementById('reportFilterCount'),
    reportFindings: document.getElementById('reportFindings'),
    btnExportCanvas: document.getElementById('btnExportCanvas'),
    btnExportMarkdown: document.getElementById('btnExportMarkdown'),
    btnExportJson: document.getElementById('btnExportJson'),
    sheetLightbox: document.getElementById('sheetLightbox'),
    lightboxTitle: document.getElementById('lightboxTitle'),
    lightboxImage: document.getElementById('lightboxImage'),
    btnLightboxDownload: document.getElementById('btnLightboxDownload'),
    btnCloseLightbox: document.getElementById('btnCloseLightbox'),
    toastStack: document.getElementById('toastStack')
  };

  // =========================================================================
  // 6. HELPERS
  // =========================================================================
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function naturalSort(a, b) {
    return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' });
  }

  function clampSeverity(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return 1;
    return Math.min(4, Math.max(0, Math.round(n)));
  }

  function revokeUserUrls() {
    for (const url of state.createdUrls) URL.revokeObjectURL(url);
    state.createdUrls = [];
  }

  function registerBlobUrl(blob) {
    const url = URL.createObjectURL(blob);
    state.createdUrls.push(url);
    return url;
  }

  function toast(message, type = 'info') {
    const el = document.createElement('div');
    el.className = 'toast' + (type === 'success' ? ' success' : type === 'error' ? ' error' : '');
    el.textContent = message;
    els.toastStack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.2s ease';
      setTimeout(() => el.remove(), 220);
    }, 3200);
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1200);
  }

  function getLaneAudit(laneName) {
    if (!state.audit || !Array.isArray(state.audit.lanes)) return null;
    const target = String(laneName).toLowerCase();
    return state.audit.lanes.find((l) => String(l.lane || '').toLowerCase() === target) || null;
  }

  function getFindingsForScreen(laneName, filename) {
    const la = getLaneAudit(laneName);
    if (!la || !Array.isArray(la.findings)) return [];
    const target = String(filename).toLowerCase();
    return la.findings.filter((f) => String(f.screen_file || '').toLowerCase() === target);
  }

  function edgeKey(laneName, leftFile, rightFile) {
    return `${laneName}::${leftFile}->${rightFile}`;
  }

  function screenMatchesFilter(matches, filter) {
    if (filter === 'all') return true;
    if (filter === 'high') return matches.some((f) => clampSeverity(f.severity) >= 3);
    const num = Number(filter);
    return matches.some((f) => clampSeverity(f.severity) === num);
  }

  function computeSuggestedOrders(audit) {
    if (!audit || !Array.isArray(audit.lanes)) return [];
    const suggestions = [];
    for (const la of audit.lanes) {
      if (!Array.isArray(la.suggested_order) || !la.suggested_order.length) continue;
      const lane = state.lanes.find((l) => l.name.toLowerCase() === String(la.lane || '').toLowerCase());
      if (!lane || lane.screens.length < 2) continue;
      const current = lane.screens.map((s) => s.filename);
      const validSet = new Set(current.map((f) => f.toLowerCase()));
      const seen = new Set();
      const cleaned = [];
      for (const name of la.suggested_order) {
        const key = String(name || '').toLowerCase();
        if (validSet.has(key) && !seen.has(key)) {
          const exact = current.find((c) => c.toLowerCase() === key);
          cleaned.push(exact);
          seen.add(key);
        }
      }
      for (const cur of current) {
        if (!seen.has(cur.toLowerCase())) cleaned.push(cur);
      }
      const differs = cleaned.some((name, idx) => name !== current[idx]);
      if (differs) suggestions.push({ laneName: lane.name, order: cleaned });
    }
    return suggestions;
  }

  function renderSuggestedOrderBanner() {
    if (!els.suggestedOrderBanner) return;
    if (!state.suggestedOrders.length) {
      els.suggestedOrderBanner.classList.add('hidden');
      return;
    }
    const names = state.suggestedOrders.map((s) => s.laneName).join('、');
    els.suggestedOrderText.textContent = `（偵測到泳道「${names}」有建議的新排序，可一鍵套用，不會強制改動）`;
    els.suggestedOrderBanner.classList.remove('hidden');
  }

  function getAllFindings() {
    if (!state.audit || !Array.isArray(state.audit.lanes)) return [];
    const out = [];
    for (const lane of state.audit.lanes) {
      if (!Array.isArray(lane.findings)) continue;
      for (const f of lane.findings) {
        out.push({ lane: lane.lane || '預設泳道', ...f, severity: clampSeverity(f.severity) });
      }
    }
    return out;
  }

  function getAllFlatScreens() {
    const list = [];
    for (const lane of state.lanes) {
      for (const s of lane.screens) list.push({ laneName: lane.name, ...s });
    }
    return list;
  }

  function stripCodeFences(raw) {
    const text = String(raw || '').trim();
    const fence = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
    if (fence) return fence[1].trim();
    const inner = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (inner) return inner[1].trim();
    return text;
  }

  function prettyTitle(filename) {
    return String(filename).replace(/\.[^.]+$/, '').replace(/^\d+[_-]?/, '').replace(/[_-]+/g, ' ').trim() || filename;
  }

  function guessMime(name) {
    if (/\.jpe?g$/i.test(name)) return 'image/jpeg';
    if (/\.webp$/i.test(name)) return 'image/webp';
    return 'image/png';
  }

  function baseName(pathStr) {
    const parts = String(pathStr).split('/');
    return parts[parts.length - 1];
  }

  function markStepDone(stepKey, done, labelText) {
    const navPill = document.querySelector(`[data-nav-step="${stepKey}"]`);
    const numBadge = document.getElementById(`badge-${stepKey}`);
    const statusBadge = document.getElementById(`status-${stepKey}`);
    if (navPill) navPill.classList.toggle('is-done', done);
    if (numBadge) numBadge.classList.toggle('is-done', done);
    if (statusBadge) {
      statusBadge.classList.toggle('hidden', !done);
      if (labelText) statusBadge.textContent = labelText;
    }
  }

  // =========================================================================
  // 7. USER INPUT: FOLDER, MULTIPLE IMAGES, FLOWSNAP / FRAMESNIP ZIP
  // =========================================================================
  async function loadFromFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;

    const newLanesMap = new Map();
    const zipFiles = [];

    for (const f of files) {
      if (f.name.startsWith('.') || f.name.startsWith('__MACOSX')) continue;
      if (ZIP_EXT_RE.test(f.name)) {
        zipFiles.push(f);
      } else if (IMAGE_EXT_RE.test(f.name)) {
        const rel = f.webkitRelativePath || f.name;
        const segments = rel.split('/').filter(Boolean);
        let laneName = '已上載截圖';
        if (segments.length >= 3) laneName = segments[segments.length - 2];
        else if (segments.length === 2) laneName = segments[0];
        if (!newLanesMap.has(laneName)) newLanesMap.set(laneName, []);
        newLanesMap.get(laneName).push({
          filename: baseName(rel),
          title: prettyTitle(baseName(rel)),
          blob: f,
          url: null
        });
      }
    }

    const builtLanes = [];

    for (const zf of zipFiles) {
      if (typeof window.JSZip === 'undefined') {
        toast('未能載入 JSZip，請確認網絡連線後再試解壓 ZIP。', 'error');
        continue;
      }
      try {
        const zip = await window.JSZip.loadAsync(zf);
        let manifest = null;
        const manifestEntry = Object.values(zip.files).find(
          (entry) => !entry.dir && /(^|\/)manifest\.json$/i.test(entry.name)
        );
        if (manifestEntry) {
          try { manifest = JSON.parse(await manifestEntry.async('string')); } catch (_) { manifest = null; }
        }

        const imageEntries = Object.values(zip.files).filter(
          (entry) => !entry.dir && !entry.name.includes('__MACOSX') && !baseName(entry.name).startsWith('.') && IMAGE_EXT_RE.test(entry.name)
        );

        const byBase = new Map();
        for (const entry of imageEntries) {
          const b = baseName(entry.name);
          const rawBlob = await entry.async('blob');
          byBase.set(b, { filename: b, title: prettyTitle(b), blob: new Blob([rawBlob], { type: guessMime(b) }) });
        }
        if (byBase.size === 0) continue;

        const laneLabel = (manifest && (manifest.app_name || manifest.flow_name))
          ? [manifest.app_name, manifest.flow_name].filter(Boolean).join(' · ')
          : zf.name.replace(/\.zip$/i, '').replace(/_KeyScreens$/i, '');

        let orderedScreens = [];
        if (manifest && Array.isArray(manifest.screens) && manifest.screens.length) {
          const used = new Set();
          for (const item of manifest.screens) {
            const fname = typeof item === 'string' ? item : (item.filename || item.file || item.name);
            const match = fname && byBase.get(baseName(fname));
            if (match) {
              if (item && typeof item === 'object' && item.title) match.title = item.title;
              orderedScreens.push(match);
              used.add(match.filename);
            }
          }
          for (const fname of Array.from(byBase.keys()).sort(naturalSort)) {
            if (!used.has(fname)) orderedScreens.push(byBase.get(fname));
          }
        } else {
          orderedScreens = Array.from(byBase.keys()).sort(naturalSort).map((k) => byBase.get(k));
        }

        builtLanes.push({ name: laneLabel, screens: orderedScreens });
      } catch (err) {
        toast(`無法解壓 ${zf.name}：${err.message}`, 'error');
      }
    }

    for (const laneName of Array.from(newLanesMap.keys()).sort(naturalSort)) {
      const screens = newLanesMap.get(laneName).sort((a, b) => naturalSort(a.filename, b.filename));
      builtLanes.push({ name: laneName, screens });
    }

    if (!builtLanes.length) {
      toast('找不到有效的 PNG / JPG / WebP 圖片或 .zip 壓縮檔。', 'error');
      return;
    }

    revokeUserUrls();
    for (const lane of builtLanes) {
      for (const s of lane.screens) s.url = registerBlobUrl(s.blob);
    }

    state.lanes = builtLanes;
    state.isDemo = false;
    state.audit = null;
    state.brokenEdges = new Set();
    state.suggestedOrders = [];
    state.canvasFilter = 'all';
    state.activeBatchIdx = 0;
    state.selectedRef = null;
    els.detailPanel.classList.add('hidden');
    els.jsonTextarea.value = '';
    els.jsonError.classList.add('hidden');
    renderAll();
    fitCanvas();
    await buildActiveBatchSheets();
    const total = builtLanes.reduce((sum, l) => sum + l.screens.length, 0);
    toast(`已於本機載入 ${builtLanes.length} 條泳道、共 ${total} 張截圖。`, 'success');
  }

  async function loadDemoMode() {
    revokeUserUrls();
    const demo = buildDemoData();
    state.lanes = demo.lanes;
    state.audit = demo.audit;
    state.isDemo = true;
    state.brokenEdges = new Set();
    state.suggestedOrders = [];
    state.canvasFilter = 'all';
    state.activeBatchIdx = 0;
    state.selectedRef = null;
    els.detailPanel.classList.add('hidden');
    els.jsonTextarea.value = JSON.stringify(demo.audit, null, 2);
    els.jsonError.classList.add('hidden');
    renderAll();
    fitCanvas();
    await buildActiveBatchSheets();
  }

  // =========================================================================
  // 8. RENDERING
  // =========================================================================
  function renderProgress() {
    const totalScreens = state.lanes.reduce((sum, l) => sum + l.screens.length, 0);
    const hasAudit = Boolean(state.audit && getAllFindings().length > 0);
    els.workspaceSummary.textContent = state.isDemo
      ? `目前載入：示範資料（FlowPulse ＆ MoveDesk・${state.lanes.length} 條泳道・${totalScreens} 張原創線框圖）`
      : `目前載入：本機資料（${state.lanes.length} 條泳道・${totalScreens} 張截圖，零上傳）`;

    markStepDone('upload', totalScreens > 0, state.isDemo ? '✓ 已載入示範資料' : `✓ 已載入 ${totalScreens} 張`);
    markStepDone('flow', state.contactSheets.length > 0, `✓ 拼圖 ${state.contactSheets.length} / ${MAX_SHEETS_PER_BATCH} 張`);
    markStepDone('audit', hasAudit, '✓ 已套用稽核 JSON');
    markStepDone('report', hasAudit, `✓ 共 ${getAllFindings().length} 則發現`);
  }

  function renderSwimlanes() {
    els.swimlanesContainer.innerHTML = state.lanes.map((lane, laneIdx) => {
      const la = getLaneAudit(lane.name);
      const lf = la && Array.isArray(la.findings) ? la.findings : [];
      const counts = [0, 1, 2, 3, 4].map((sev) => lf.filter((f) => clampSeverity(f.severity) === sev).length);
      const laneBadgesHtml = counts
        .map((c, sev) => c > 0 ? `<span class="sev-badge ${SEVERITY_META[sev].cls}">${SEVERITY_META[sev].label} ×${c}</span>` : '')
        .join('');

      const screensHtml = lane.screens.map((s, sIdx) => {
        const matches = getFindingsForScreen(lane.name, s.filename);
        const badgesHtml = matches
          .slice(0, 3)
          .map((f) => {
            const sev = clampSeverity(f.severity);
            return `<span class="sev-badge ${SEVERITY_META[sev].cls}" title="${escapeHtml(f.title || '')}">${sev} ${SEVERITY_META[sev].label}</span>`;
          })
          .join('');
        const extra = matches.length > 3 ? `<span class="sev-badge sev-1">+${matches.length - 3}</span>` : '';
        const isSelected = state.selectedRef && state.selectedRef.laneIdx === laneIdx && state.selectedRef.screenIdx === sIdx;
        const isDimmed = !screenMatchesFilter(matches, state.canvasFilter);
        let connector = '';
        if (sIdx < lane.screens.length - 1) {
          const nextScreen = lane.screens[sIdx + 1];
          const ek = edgeKey(lane.name, s.filename, nextScreen.filename);
          const isBroken = state.brokenEdges.has(ek);
          const arrowSvg = isBroken
            ? `<svg width="28" height="20" viewBox="0 0 28 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-dasharray="3 4">
                 <line x1="2" y1="10" x2="26" y2="10"/>
               </svg><span class="connector-label">斷開</span>`
            : `<svg width="26" height="22" viewBox="0 0 26 22" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                 <line x1="2" y1="11" x2="22" y2="11"/><polyline points="16 5 22 11 16 17"/>
               </svg>`;
          connector = `<button type="button" class="flow-connector ${isBroken ? 'is-broken' : ''}" data-edge-key="${escapeHtml(ek)}" title="${isBroken ? '點擊恢復連續箭頭' : '點擊標記為斷開（非連續畫面）'}" aria-label="${isBroken ? '恢復連續箭頭' : '標記為斷開'}">${arrowSvg}</button>`;
        }
        return `
          <article class="screen-card ${isSelected ? 'is-selected' : ''} ${isDimmed ? 'is-dimmed' : ''}" draggable="true" data-lane-idx="${laneIdx}" data-screen-idx="${sIdx}">
            <div class="screen-thumb">
              <img src="${s.url}" alt="${escapeHtml(s.filename)}" loading="lazy" draggable="false" />
              <span class="screen-index">#${String(sIdx + 1).padStart(2, '0')}</span>
              <span class="drag-hint">拖曳換位</span>
              <div class="card-sev-badges">${badgesHtml}${extra}</div>
            </div>
            <div class="screen-caption">
              <strong title="${escapeHtml(s.title)}">${escapeHtml(s.title)}</strong>
              <span title="${escapeHtml(s.filename)}">${escapeHtml(s.filename)}</span>
            </div>
          </article>${connector}`;
      }).join('');

      let insightHtml = '';
      if (la) {
        const worth = Array.isArray(la.worth_copying) && la.worth_copying.length
          ? `<div class="insight-group good"><h4>✓ 值得參考</h4><ul>${la.worth_copying.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}</ul></div>`
          : '';
        const avoid = Array.isArray(la.avoid) && la.avoid.length
          ? `<div class="insight-group avoid"><h4>✕ 建議避開</h4><ul>${la.avoid.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul></div>`
          : '';
        const dims = Array.isArray(la.dimensions) && la.dimensions.length
          ? `<div class="dim-mini-grid">${la.dimensions.slice(0, 7).map((d) => `<div class="dim-mini-row"><span>${escapeHtml(d.name)}</span><span class="dim-score">${escapeHtml(d.score)}/5</span></div>`).join('')}</div>`
          : '';
        insightHtml = `
          <aside class="insight-card">
            <div class="insight-card-title"><span>稽核洞察摘要</span><span>${lf.length} 項</span></div>
            <p class="insight-summary">${escapeHtml(la.summary || '')}</p>
            ${worth}${avoid}${dims}
          </aside>`;
      }

      return `
        <section class="swimlane" data-lane="${escapeHtml(lane.name)}">
          <div class="lane-header">
            <div class="lane-header-left">
              <span class="lane-pill"></span>
              <h3 class="lane-name">${escapeHtml(lane.name)}</h3>
              <span class="lane-count">${lane.screens.length} 張</span>
            </div>
            <div class="lane-badges">${laneBadgesHtml}</div>
          </div>
          <div class="lane-row">
            <div class="lane-screens">${screensHtml}</div>
            ${insightHtml}
          </div>
        </section>`;
    }).join('');
  }

  function openDetailPanel(laneIdx, screenIdx) {
    const lane = state.lanes[laneIdx];
    if (!lane || !lane.screens[screenIdx]) return;
    state.selectedRef = { laneIdx, screenIdx };
    const screen = lane.screens[screenIdx];

    els.detailLaneTag.textContent = lane.name;
    els.detailFilename.textContent = screen.filename;
    els.detailCounter.textContent = `${screenIdx + 1} / ${lane.screens.length}`;
    els.detailImage.src = screen.url;
    els.btnDetailPrev.disabled = screenIdx <= 0;
    els.btnDetailNext.disabled = screenIdx >= lane.screens.length - 1;

    const matches = getFindingsForScreen(lane.name, screen.filename);
    if (!matches.length) {
      els.detailFindings.innerHTML = '<div class="empty-note">此畫面暫無稽核發現。完成步驟 ③ 套用 JSON 後即可顯示對應建議。</div>';
    } else {
      els.detailFindings.innerHTML = matches.map((f) => {
        const sev = clampSeverity(f.severity);
        return `
          <div class="finding-card">
            <div class="finding-top">
              <span class="sev-badge ${SEVERITY_META[sev].cls}">${sev} · ${SEVERITY_META[sev].label}</span>
              ${f.category ? `<span class="finding-cat">${escapeHtml(f.category)}</span>` : ''}
            </div>
            <h4 class="finding-title">${escapeHtml(f.title || '稽核發現')}</h4>
            ${f.evidence ? `<p class="finding-text"><strong>觀察證據：</strong>${escapeHtml(f.evidence)}</p>` : ''}
            ${f.recommendation ? `<p class="finding-text"><strong>改善建議：</strong>${escapeHtml(f.recommendation)}</p>` : ''}
          </div>`;
      }).join('');
    }

    els.detailPanel.classList.remove('hidden');
    renderSwimlanes();
  }

  function renderReport() {
    const allFindings = getAllFindings();
    els.reportProjectSubtitle.textContent = (state.audit && state.audit.project)
      ? `${state.audit.project} · 一眼掃讀綜合評分、維度長條圖與亮點／避雷重點。`
      : '尚未套用稽核 JSON。完成步驟 ③ 後會在此顯示精簡總覽。';

    if (els.rawFindingsSummary) {
      els.rawFindingsSummary.textContent = `展開完整文字清單（${allFindings.length} 條）`;
    }

    // Compact Summary cards per lane (KPI pill + counts + horizontal score bars + 2-col lists)
    if (!state.audit || !Array.isArray(state.audit.lanes) || !state.audit.lanes.length) {
      els.reportSynthesis.innerHTML = '<div class="empty-note">目前未有稽核洞察資料，請於上方步驟 ③ 貼上 JSON 或點擊「用範例 JSON 試跑一次」。</div>';
    } else {
      els.reportSynthesis.innerHTML = state.audit.lanes.map((la) => {
        const lf = Array.isArray(la.findings) ? la.findings : [];
        const cHigh = lf.filter((f) => clampSeverity(f.severity) >= 3).length;
        const cMed = lf.filter((f) => clampSeverity(f.severity) === 2).length;
        const cLow = lf.filter((f) => clampSeverity(f.severity) === 1).length;
        const cGood = lf.filter((f) => clampSeverity(f.severity) === 0).length;

        const dimScores = Array.isArray(la.dimensions)
          ? la.dimensions.map((d) => Number(d.score)).filter((n) => Number.isFinite(n))
          : [];
        const avg = dimScores.length
          ? (dimScores.reduce((a, b) => a + b, 0) / dimScores.length).toFixed(1)
          : null;

        const scoreBars = Array.isArray(la.dimensions) && la.dimensions.length
          ? `<div class="score-bars-list">${la.dimensions.map((d) => {
              const sc = Math.min(5, Math.max(0, Math.round(Number(d.score) || 0)));
              const tier = sc >= 4 ? 'tier-good' : sc >= 3 ? 'tier-mid' : 'tier-low';
              return `
                <div class="score-bar-row" title="${escapeHtml(d.note || '')}">
                  <span class="score-bar-label">${escapeHtml(d.name)}</span>
                  <span class="score-bar-track"><span class="score-bar-fill ${tier} w-score-${sc}"></span></span>
                  <span class="score-bar-val">${escapeHtml(d.score)}/5</span>
                </div>`;
            }).join('')}</div>`
          : '';

        const worth = Array.isArray(la.worth_copying) && la.worth_copying.length
          ? `<div class="mini-box good"><h4>✓ 值得參考</h4><ul>${la.worth_copying.map((w) => `<li>${escapeHtml(w)}</li>`).join('')}</ul></div>`
          : '';
        const avoid = Array.isArray(la.avoid) && la.avoid.length
          ? `<div class="mini-box avoid"><h4>✕ 建議避開</h4><ul>${la.avoid.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}</ul></div>`
          : '';

        return `
          <article class="synthesis-card">
            <div class="summary-top-row">
              <h3>${escapeHtml(la.lane || '泳道摘要')}</h3>
              ${avg !== null ? `<span class="kpi-pill">綜合 ${avg} / 5</span>` : ''}
            </div>
            <div class="count-pills-row">
              <span class="count-chip sev-high">嚴重 ${cHigh}</span>
              <span class="count-chip sev-2">中等 ${cMed}</span>
              <span class="count-chip sev-1">輕微 ${cLow}</span>
              <span class="count-chip sev-0">亮點 ${cGood}</span>
            </div>
            ${la.summary ? `<p class="synthesis-summary">${escapeHtml(la.summary)}</p>` : ''}
            ${scoreBars}
            ${(worth || avoid) ? `<div class="two-list-grid">${worth}${avoid}</div>` : ''}
          </article>`;
      }).join('');
    }

    // Filter controls inside collapsed accordion
    const laneNames = state.lanes.map((l) => l.name);
    const prevLane = els.filterLane.value || 'all';
    els.filterLane.innerHTML = '<option value="all">全部泳道</option>' +
      laneNames.map((n) => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join('');
    els.filterLane.value = (laneNames.includes(prevLane) || prevLane === 'all') ? prevLane : 'all';

    let items = allFindings;
    if (els.filterLane.value !== 'all') {
      items = items.filter((f) => String(f.lane).toLowerCase() === els.filterLane.value.toLowerCase());
    }
    if (els.filterSeverity.value !== 'all') {
      items = items.filter((f) => f.severity === Number(els.filterSeverity.value));
    }
    items.sort((a, b) => b.severity - a.severity);

    els.reportFilterCount.textContent = `顯示 ${items.length} 則發現`;

    if (!items.length) {
      els.reportFindings.innerHTML = '<div class="empty-note">沒有符合篩選條件的稽核發現。</div>';
      return;
    }

    els.reportFindings.innerHTML = `<div class="findings-stack">${items.map((f) => {
      const sev = clampSeverity(f.severity);
      return `
        <article class="finding-card" data-jump-lane="${escapeHtml(f.lane)}" data-jump-file="${escapeHtml(f.screen_file || '')}">
          <div class="finding-top">
            <span class="sev-badge ${SEVERITY_META[sev].cls}">${sev} · ${SEVERITY_META[sev].label}</span>
            <span class="finding-cat">${escapeHtml(f.lane)}</span>
            ${f.category ? `<span class="finding-cat">${escapeHtml(f.category)}</span>` : ''}
            <span class="finding-file">${escapeHtml(f.screen_file || '')}</span>
          </div>
          <h4 class="finding-title">${escapeHtml(f.title || '稽核發現')}</h4>
          ${f.evidence ? `<p class="finding-text"><strong>觀察證據：</strong>${escapeHtml(f.evidence)}</p>` : ''}
          ${f.recommendation ? `<p class="finding-text"><strong>改善建議：</strong>${escapeHtml(f.recommendation)}</p>` : ''}
        </article>`;
    }).join('')}</div>`;
  }

  function renderBatchSwitcher() {
    const show = state.batches.length > 1;
    els.batchSwitcherWrap.classList.toggle('hidden', !show);
    if (!show) {
      els.batchButtons.innerHTML = '';
      return;
    }
    els.batchButtons.innerHTML = state.batches.map((b, idx) => `
      <button type="button" class="batch-btn ${idx === state.activeBatchIdx ? 'active' : ''}" data-batch-idx="${idx}">
        批次 ${idx + 1}（${b.items.length} 張 → ${b.sheetCount} 張 ${b.cols}×${b.rows} 拼圖）
      </button>`).join('');
  }

  function renderAll() {
    state.batches = planBatches(getAllFlatScreens());
    if (state.activeBatchIdx >= state.batches.length) state.activeBatchIdx = 0;
    if (els.canvasFilterBar) {
      els.canvasFilterBar.querySelectorAll('[data-canvas-filter]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.canvasFilter === state.canvasFilter);
      });
    }
    renderSuggestedOrderBanner();
    renderSwimlanes();
    renderBatchSwitcher();
    renderReport();
    updatePromptTextarea();
    renderProgress();
  }

  // =========================================================================
  // 9. PAN & ZOOM CANVAS
  // =========================================================================
  function applyCanvasTransform() {
    els.canvasStage.style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`;
    els.zoomReadout.textContent = `${Math.round(state.zoom * 100)}%`;
  }

  function fitCanvas() {
    requestAnimationFrame(() => {
      const vw = els.canvasViewport.clientWidth;
      const vh = els.canvasViewport.clientHeight;
      const sw = els.canvasStage.scrollWidth || 1200;
      const sh = els.canvasStage.scrollHeight || 600;
      const scale = Math.min(1, Math.max(0.28, Math.min((vw - 36) / sw, (vh - 64) / sh)));
      state.zoom = scale;
      state.panX = Math.max(12, Math.round((vw - sw * scale) / 2));
      state.panY = 14;
      applyCanvasTransform();
    });
  }

  function zoomAt(factor, cx = null, cy = null) {
    const rect = els.canvasViewport.getBoundingClientRect();
    const ox = cx !== null ? cx - rect.left : rect.width / 2;
    const oy = cy !== null ? cy - rect.top : rect.height / 2;
    const oldZoom = state.zoom;
    const newZoom = Math.min(2.2, Math.max(0.25, oldZoom * factor));
    const ratio = newZoom / oldZoom;
    state.panX = ox - (ox - state.panX) * ratio;
    state.panY = oy - (oy - state.panY) * ratio;
    state.zoom = newZoom;
    applyCanvasTransform();
  }

  // =========================================================================
  // 10. AUTO CONTACT SHEETS (DYNAMIC <= 10 SHEETS PER BATCH)
  // =========================================================================
  function loadImageElement(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Image decode failed'));
      img.src = src;
    });
  }

  async function buildActiveBatchSheets() {
    const jobId = ++state.sheetJobId;
    const batch = state.batches[state.activeBatchIdx];
    if (!batch || !batch.items.length) {
      state.contactSheets = [];
      els.sheetStatusPill.textContent = '尚未載入截圖';
      els.sheetsGrid.innerHTML = '';
      renderProgress();
      return;
    }

    const { cols, rows, perSheet, items, sheetCount } = batch;
    const tileW = cols === 5 ? 210 : cols === 4 ? 260 : 320;
    const imgH = cols === 5 ? 320 : cols === 4 ? 410 : 480;
    const headerH = 26;
    const gap = 12;
    const pad = 16;

    const batchTag = state.batches.length > 1 ? `批次 ${state.activeBatchIdx + 1}/${state.batches.length} · ` : '';
    els.sheetStatusPill.textContent = `${batchTag}產生中…（${cols}×${rows} 網格）`;
    els.sheetsGrid.innerHTML = '';

    const sheets = [];
    for (let si = 0; si < sheetCount; si++) {
      if (jobId !== state.sheetJobId) return;
      const slice = items.slice(si * perSheet, (si + 1) * perSheet);
      const rowsUsed = Math.ceil(slice.length / cols);

      const canvas = document.createElement('canvas');
      canvas.width = pad * 2 + cols * tileW + (cols - 1) * gap;
      canvas.height = pad * 2 + 30 + rowsUsed * (headerH + imgH) + (rowsUsed - 1) * gap;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#EFEBE4';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#1B4B4E';
      ctx.font = 'bold 15px -apple-system, BlinkMacSystemFont, "PingFang TC", sans-serif';
      const bTitle = state.batches.length > 1 ? `Batch ${state.activeBatchIdx + 1} · ` : '';
      ctx.fillText(`FlowRubric UX Audit — ${bTitle}Sheet ${si + 1} / ${sheetCount} (${cols}×${rows}, ${slice.length} screens)`, pad, pad + 17);

      for (let i = 0; i < slice.length; i++) {
        const item = slice[i];
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = pad + col * (tileW + gap);
        const y = pad + 30 + row * (headerH + imgH + gap);

        ctx.fillStyle = '#1B2121';
        ctx.fillRect(x, y, tileW, headerH);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, monospace';
        const label = `[${item.laneName}] ${item.filename}`.slice(0, cols === 5 ? 28 : 36);
        ctx.fillText(label, x + 7, y + 17);

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(x, y + headerH, tileW, imgH);

        try {
          const img = await loadImageElement(item.url);
          const scale = Math.min(tileW / img.width, imgH / img.height);
          const dw = Math.round(img.width * scale);
          const dh = Math.round(img.height * scale);
          ctx.drawImage(img, x + Math.round((tileW - dw) / 2), y + headerH + Math.round((imgH - dh) / 2), dw, dh);
        } catch (_) {
          ctx.fillStyle = '#991B1B';
          ctx.font = '12px sans-serif';
          ctx.fillText('圖片載入失敗', x + 12, y + headerH + 28);
        }
      }

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.88));
      const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
      const bPrefix = state.batches.length > 1 ? `b${state.activeBatchIdx + 1}_` : '';
      sheets.push({
        name: `flowrubric_${bPrefix}sheet_${String(si + 1).padStart(2, '0')}.jpg`,
        blob,
        dataUrl,
        count: slice.length
      });
    }

    if (jobId !== state.sheetJobId) return;
    state.contactSheets = sheets;
    els.sheetStatusPill.textContent = `${batchTag}已處理 ${items.length} 張 → 合併成 ${sheets.length} / ${MAX_SHEETS_PER_BATCH} 張拼圖，兼容 Gemini / ChatGPT / Claude`;
    els.sheetsGrid.innerHTML = sheets.map((sh, idx) => `
      <article class="sheet-card">
        <button type="button" class="sheet-thumb-btn" data-preview-sheet="${idx}" title="點擊放大預覽">
          <img src="${sh.dataUrl}" alt="${escapeHtml(sh.name)}" />
        </button>
        <div class="sheet-card-footer">
          <span class="mono-meta" title="${escapeHtml(sh.name)}">拼圖 #${String(idx + 1).padStart(2, '0')}（${sh.count} 格）</span>
          <div class="sheet-card-actions">
            <button class="btn btn-sm" type="button" data-preview-sheet="${idx}">放大</button>
            <button class="btn btn-sm" type="button" data-dl-sheet="${idx}">下載</button>
          </div>
        </div>
      </article>`).join('');
    renderProgress();
  }

  // =========================================================================
  // 11. PROMPT BUILDER & JSON IMPORT
  // =========================================================================
  function buildAuditPrompt() {
    const batch = state.batches[state.activeBatchIdx];
    const items = batch ? batch.items : [];
    const grouped = new Map();
    for (const it of items) {
      if (!grouped.has(it.laneName)) grouped.set(it.laneName, []);
      grouped.get(it.laneName).push(it.filename);
    }

    const listing = Array.from(grouped.entries()).map(([lane, files]) =>
      `泳道 (lane): "${lane}" (${files.length} 張)\n${files.map((f) => `  - ${f}`).join('\n')}`
    ).join('\n\n');

    const batchHeader = state.batches.length > 1
      ? `（目前為第 ${state.activeBatchIdx + 1} / ${state.batches.length} 批，本批共 ${batch.sheetCount} 張 ${batch.cols}×${batch.rows} 拼圖，符合 ≤ 10 張上限）`
      : `（共 ${batch ? batch.sheetCount : 0} 張 ${batch ? `${batch.cols}×${batch.rows}` : ''} 拼圖）`;

    return `你是一位資深產品設計師，請根據我附上的 FlowRubric 自動合併拼圖 JPEG 進行專業 UX ＆ User Flow 稽核。${batchHeader}
每格圖片頂部的深色標題條都印有精確的「[泳道] 檔名」。

### 需稽核的畫面清單
${listing}

### 評分準則
1. **Nielsen 0–4 嚴重度量表**：
   - \`0\` = 亮點（值得參考的優秀設計）
   - \`1\` = 輕微（細微視覺或文案優化空間）
   - \`2\` = 中等（會造成理解成本或操作阻力）
   - \`3\` = 嚴重（明顯影響可用性或信任感）
   - \`4\` = 阻斷（嚴重缺陷、暗黑模式或流程斷裂）

2. **7 大 UX 維度**（每條泳道逐項評 1–5 分）：
   - 50ms 第一印象
   - 資訊架構與篩選
   - 執行 / 播放流程
   - 個人化與信任
   - 入門阻力
   - 變現節制
   - 語言一致性

### 輸出格式要求（非常重要）
請**只回傳有效 JSON**，並使用以上清單中的精確 \`lane\` 與 \`screen_file\` 名稱，不要捏造檔名：

\`\`\`json
{
  "project": "App 名稱",
  "lanes": [
    {
      "lane": "泳道名稱",
      "summary": "1-2 句整體評價摘要",
      "suggested_order": ["01_00m00s.png", "02_00m04s.png"],
      "worth_copying": ["值得參考的優點"],
      "avoid": ["建議避開的問題"],
      "dimensions": [
        { "name": "50ms 第一印象", "score": 4, "note": "簡短說明" }
      ],
      "findings": [
        {
          "screen_file": "01_00m00s.png",
          "severity": 0,
          "category": "分類",
          "title": "簡短標題",
          "evidence": "畫面上實際看到的證據",
          "recommendation": "具體可執行的改善建議"
        }
      ]
    }
  ]
}
\`\`\``;
  }

  function updatePromptTextarea() {
    els.promptTextarea.value = buildAuditPrompt();
    els.promptBatchNote.textContent = state.batches.length > 1
      ? `目前為第 ${state.activeBatchIdx + 1} / ${state.batches.length} 批的專屬 Prompt（含本批精確檔名）`
      : '含 Nielsen 0–4 嚴重度量表、7 大 UX 維度與嚴格 JSON 格式';
  }

  function applyAuditJson(rawText) {
    els.jsonError.classList.add('hidden');
    const cleaned = stripCodeFences(rawText);
    if (!cleaned) {
      els.jsonError.textContent = '請先貼上 AI 回傳的 JSON 內容（或按「用範例 JSON 試跑一次」）。';
      els.jsonError.classList.remove('hidden');
      return;
    }

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (err) {
      els.jsonError.textContent = `JSON 格式有誤：${err.message}。建議回到你的 AI 工具（Gemini / ChatGPT / Claude 等）輸入「請只回傳合法 JSON，不要加上多餘文字或省略號」，再重新貼上。`;
      els.jsonError.classList.remove('hidden');
      return;
    }

    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.lanes)) {
      els.jsonError.textContent = 'JSON 結構不完整：最外層必須是物件並包含 "lanes": [...] 陣列。請確認沒有貼漏前後括號。';
      els.jsonError.classList.remove('hidden');
      return;
    }

    state.audit = parsed;
    state.suggestedOrders = computeSuggestedOrders(parsed);
    renderAll();
    if (state.selectedRef) openDetailPanel(state.selectedRef.laneIdx, state.selectedRef.screenIdx);
    const total = getAllFindings().length;
    toast(`已套用 ${total} 條稽核結果！點擊畫面或用篩選查看`, 'success');
    // Canvas-first UX: smooth-scroll UP to the interactive User Flow Canvas
    document.getElementById('step-flow').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // =========================================================================
  // 12. EXPORTS (FlowRubric Filenames)
  // =========================================================================
  function exportObsidianCanvas() {
    const nodes = [];
    const edges = [];
    const CARD_W = 240;
    const CARD_H = 420;
    const GAP_X = 64;
    const LANE_GAP_Y = 560;
    let y = 0;

    state.lanes.forEach((lane, lIdx) => {
      nodes.push({
        id: `lane-hdr-${lIdx}`,
        type: 'text',
        x: 0,
        y,
        width: 520,
        height: 68,
        color: '4',
        text: `## ${lane.name}\n${lane.screens.length} 張截圖`
      });

      const rowY = y + 92;
      let prevNodeId = null;

      lane.screens.forEach((s, sIdx) => {
        const nodeId = `scr-${lIdx}-${sIdx}`;
        nodes.push({
          id: nodeId,
          type: 'file',
          file: `${lane.name}/${s.filename}`,
          x: sIdx * (CARD_W + GAP_X),
          y: rowY,
          width: CARD_W,
          height: CARD_H
        });
        if (prevNodeId) {
          const prevFile = lane.screens[sIdx - 1].filename;
          if (!state.brokenEdges.has(edgeKey(lane.name, prevFile, s.filename))) {
            edges.push({
              id: `edge-${lIdx}-${sIdx}`,
              fromNode: prevNodeId,
              fromSide: 'right',
              toNode: nodeId,
              toSide: 'left'
            });
          }
        }
        prevNodeId = nodeId;
      });

      const la = getLaneAudit(lane.name);
      if (la) {
        const worthTxt = (la.worth_copying || []).map((w) => `- ${w}`).join('\n');
        const avoidTxt = (la.avoid || []).map((a) => `- ${a}`).join('\n');
        nodes.push({
          id: `insight-${lIdx}`,
          type: 'text',
          x: lane.screens.length * (CARD_W + GAP_X),
          y: rowY,
          width: 340,
          height: CARD_H,
          color: '6',
          text: `### FlowRubric 稽核洞察 — ${lane.name}\n${la.summary || ''}\n\n**值得參考**\n${worthTxt || '- —'}\n\n**建議避開**\n${avoidTxt || '- —'}`
        });
      }

      y += LANE_GAP_Y;
    });

    downloadBlob(new Blob([JSON.stringify({ nodes, edges }, null, 2)], { type: 'application/json' }), 'flowrubric-flow.canvas');
    toast('已匯出 flowrubric-flow.canvas', 'success');
  }

  function exportMarkdownReport() {
    const project = (state.audit && state.audit.project) || 'FlowRubric UX 稽核報告';
    const lines = [
      `# ${project}`,
      '',
      `> 由 FlowRubric（by CraftForGood）100% 本地產生 · ${new Date().toISOString().slice(0, 10)}`,
      ''
    ];

    for (const lane of state.lanes) {
      const la = getLaneAudit(lane.name);
      lines.push(`## 泳道：${lane.name}（${lane.screens.length} 張）`, '');
      if (!la) {
        lines.push('_此泳道尚未套用稽核 JSON。_', '');
        continue;
      }
      if (la.summary) lines.push(la.summary, '');
      if (Array.isArray(la.worth_copying) && la.worth_copying.length) {
        lines.push('### 值得參考', ...la.worth_copying.map((w) => `- ${w}`), '');
      }
      if (Array.isArray(la.avoid) && la.avoid.length) {
        lines.push('### 建議避開', ...la.avoid.map((a) => `- ${a}`), '');
      }
      if (Array.isArray(la.dimensions) && la.dimensions.length) {
        lines.push(
          '### 7 大 UX 維度評分',
          '| 維度 | 分數 | 備註 |',
          '| :--- | :---: | :--- |',
          ...la.dimensions.map((d) => `| ${d.name} | ${d.score}/5 | ${String(d.note || '').replace(/\|/g, '\\|')} |`),
          ''
        );
      }
      if (Array.isArray(la.findings) && la.findings.length) {
        const sorted = [...la.findings].sort((a, b) => clampSeverity(b.severity) - clampSeverity(a.severity));
        const clean = (v) => String(v || '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
        lines.push(
          '### 稽核發現與建議',
          '| 嚴重度 | 畫面檔名 | 分類 | 標題 | 觀察證據 | 改善建議 |',
          '| :---: | :--- | :--- | :--- | :--- | :--- |',
          ...sorted.map((f) => {
            const sev = clampSeverity(f.severity);
            return `| ${sev}（${SEVERITY_META[sev].label}） | \`${clean(f.screen_file)}\` | ${clean(f.category)} | ${clean(f.title)} | ${clean(f.evidence)} | ${clean(f.recommendation)} |`;
          }),
          ''
        );
      }
    }

    downloadBlob(new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' }), 'flowrubric-audit-report.md');
    toast('已匯出 flowrubric-audit-report.md', 'success');
  }

  function exportAuditJson() {
    if (!state.audit) {
      toast('尚未套用稽核 JSON。', 'error');
      return;
    }
    downloadBlob(new Blob([JSON.stringify(state.audit, null, 2)], { type: 'application/json' }), 'flowrubric-audit.json');
    toast('已匯出 flowrubric-audit.json', 'success');
  }

  // =========================================================================
  // 13. EVENT LISTENERS
  // =========================================================================
  els.btnUploadFiles.addEventListener('click', (e) => { e.stopPropagation(); els.inputFiles.click(); });
  els.btnUploadFolder.addEventListener('click', (e) => { e.stopPropagation(); els.inputFolder.click(); });
  els.btnResetDemo.addEventListener('click', async (e) => {
    e.stopPropagation();
    await loadDemoMode();
    toast('已重設為示範資料（FlowPulse ＆ MoveDesk）。', 'success');
  });
  els.dropzone.addEventListener('click', () => els.inputFiles.click());
  els.dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); els.inputFiles.click(); }
  });
  els.inputFiles.addEventListener('change', (e) => { loadFromFiles(e.target.files); e.target.value = ''; });
  els.inputFolder.addEventListener('change', (e) => { loadFromFiles(e.target.files); e.target.value = ''; });

  ['dragenter', 'dragover'].forEach((evt) => {
    els.dropzone.addEventListener(evt, (e) => { e.preventDefault(); els.dropzone.classList.add('drag-over'); });
  });
  ['dragleave', 'drop'].forEach((evt) => {
    els.dropzone.addEventListener(evt, (e) => { e.preventDefault(); els.dropzone.classList.remove('drag-over'); });
  });
  els.dropzone.addEventListener('drop', (e) => {
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) loadFromFiles(e.dataTransfer.files);
  });

  // Canvas Pan & Zoom
  els.canvasViewport.addEventListener('mousedown', (e) => {
    if (e.target.closest('.screen-card') || e.target.closest('.zoom-controls') || e.target.closest('.legend-bar')) return;
    state.isPanning = true;
    state.panStartX = e.clientX - state.panX;
    state.panStartY = e.clientY - state.panY;
    els.canvasViewport.classList.add('is-panning');
  });
  window.addEventListener('mousemove', (e) => {
    if (!state.isPanning) return;
    state.panX = e.clientX - state.panStartX;
    state.panY = e.clientY - state.panStartY;
    applyCanvasTransform();
  });
  window.addEventListener('mouseup', () => {
    state.isPanning = false;
    els.canvasViewport.classList.remove('is-panning');
  });
  // Scroll-safe UX guard: normal page scrolling passes through untouched.
  // Only zoom the canvas when holding Ctrl / Cmd (including trackpad pinch).
  let scrollHintTimer = null;
  function showScrollHint() {
    if (!els.canvasScrollHint) return;
    els.canvasScrollHint.classList.remove('hidden');
    clearTimeout(scrollHintTimer);
    scrollHintTimer = setTimeout(() => {
      els.canvasScrollHint.classList.add('hidden');
    }, 1400);
  }
  els.canvasViewport.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      zoomAt(e.deltaY < 0 ? 1.08 : 0.92, e.clientX, e.clientY);
      return;
    }
    showScrollHint();
  }, { passive: false });
  els.btnZoomIn.addEventListener('click', () => zoomAt(1.16));
  els.btnZoomOut.addEventListener('click', () => zoomAt(0.86));
  els.btnZoomFit.addEventListener('click', fitCanvas);

  // Canvas Visual Filter Pills
  if (els.canvasFilterBar) {
    els.canvasFilterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-canvas-filter]');
      if (!btn) return;
      state.canvasFilter = btn.dataset.canvasFilter;
      els.canvasFilterBar.querySelectorAll('[data-canvas-filter]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      renderSwimlanes();
    });
  }

  // Optional AI suggested_order actions
  if (els.btnApplySuggestedOrder) {
    els.btnApplySuggestedOrder.addEventListener('click', async () => {
      for (const s of state.suggestedOrders) {
        const lane = state.lanes.find((l) => l.name === s.laneName);
        if (!lane) continue;
        const map = new Map(lane.screens.map((scr) => [scr.filename, scr]));
        lane.screens = s.order.map((name) => map.get(name)).filter(Boolean);
      }
      state.suggestedOrders = [];
      state.selectedRef = null;
      els.detailPanel.classList.add('hidden');
      renderAll();
      await buildActiveBatchSheets();
      toast('已套用 AI 建議排序並更新拼圖！', 'success');
    });
  }
  if (els.btnDismissSuggestedOrder) {
    els.btnDismissSuggestedOrder.addEventListener('click', () => {
      state.suggestedOrders = [];
      renderSuggestedOrderBanner();
    });
  }

  // Screen Detail Panel + Toggleable Broken Connectors + Drag-and-Drop Reorder
  els.swimlanesContainer.addEventListener('click', (e) => {
    const conn = e.target.closest('.flow-connector');
    if (conn) {
      e.stopPropagation();
      const key = conn.dataset.edgeKey;
      if (!key) return;
      if (state.brokenEdges.has(key)) {
        state.brokenEdges.delete(key);
        toast('已恢復連續箭頭', 'info');
      } else {
        state.brokenEdges.add(key);
        toast('已標記為斷開（非連續畫面）', 'info');
      }
      renderSwimlanes();
      return;
    }
    const card = e.target.closest('.screen-card');
    if (!card) return;
    openDetailPanel(Number(card.dataset.laneIdx), Number(card.dataset.screenIdx));
  });

  function clearDragClasses() {
    els.swimlanesContainer.querySelectorAll('.is-dragging, .drag-target-before, .drag-target-after').forEach((el) => {
      el.classList.remove('is-dragging', 'drag-target-before', 'drag-target-after');
    });
  }

  els.swimlanesContainer.addEventListener('dragstart', (e) => {
    const card = e.target.closest('.screen-card');
    if (!card) return;
    state.isPanning = false;
    state.dragRef = {
      laneIdx: Number(card.dataset.laneIdx),
      screenIdx: Number(card.dataset.screenIdx)
    };
    card.classList.add('is-dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `${state.dragRef.laneIdx}:${state.dragRef.screenIdx}`);
  });

  els.swimlanesContainer.addEventListener('dragover', (e) => {
    if (!state.dragRef) return;
    const card = e.target.closest('.screen-card');
    if (!card || Number(card.dataset.laneIdx) !== state.dragRef.laneIdx) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const rect = card.getBoundingClientRect();
    const before = (e.clientX - rect.left) < rect.width / 2;
    els.swimlanesContainer.querySelectorAll('.drag-target-before, .drag-target-after').forEach((el) => {
      el.classList.remove('drag-target-before', 'drag-target-after');
    });
    card.classList.add(before ? 'drag-target-before' : 'drag-target-after');
  });

  els.swimlanesContainer.addEventListener('dragleave', (e) => {
    const card = e.target.closest('.screen-card');
    if (card) card.classList.remove('drag-target-before', 'drag-target-after');
  });

  els.swimlanesContainer.addEventListener('drop', async (e) => {
    if (!state.dragRef) return;
    const card = e.target.closest('.screen-card');
    const src = state.dragRef;
    state.dragRef = null;
    clearDragClasses();
    if (!card || Number(card.dataset.laneIdx) !== src.laneIdx) return;
    e.preventDefault();

    const targetIdx = Number(card.dataset.screenIdx);
    const rect = card.getBoundingClientRect();
    const insertBefore = (e.clientX - rect.left) < rect.width / 2;
    const lane = state.lanes[src.laneIdx];
    const [moved] = lane.screens.splice(src.screenIdx, 1);
    let dest = targetIdx + (insertBefore ? 0 : 1);
    if (src.screenIdx < dest) dest -= 1;
    dest = Math.max(0, Math.min(lane.screens.length, dest));
    if (dest === src.screenIdx) {
      lane.screens.splice(src.screenIdx, 0, moved);
      return;
    }
    lane.screens.splice(dest, 0, moved);
    if (state.selectedRef && state.selectedRef.laneIdx === src.laneIdx) {
      state.selectedRef = { laneIdx: src.laneIdx, screenIdx: dest };
    }
    renderAll();
    await buildActiveBatchSheets();
    toast(`已調整「${lane.name}」順序並同步更新拼圖`, 'success');
  });

  els.swimlanesContainer.addEventListener('dragend', () => {
    state.dragRef = null;
    clearDragClasses();
  });
  els.btnCloseDetail.addEventListener('click', () => {
    state.selectedRef = null;
    els.detailPanel.classList.add('hidden');
    renderSwimlanes();
  });
  els.btnDetailPrev.addEventListener('click', () => {
    if (state.selectedRef) openDetailPanel(state.selectedRef.laneIdx, state.selectedRef.screenIdx - 1);
  });
  els.btnDetailNext.addEventListener('click', () => {
    if (state.selectedRef) openDetailPanel(state.selectedRef.laneIdx, state.selectedRef.screenIdx + 1);
  });

  // Contact Sheets & Batch Switcher
  els.batchButtons.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-batch-idx]');
    if (!btn) return;
    state.activeBatchIdx = Number(btn.dataset.batchIdx);
    renderBatchSwitcher();
    updatePromptTextarea();
    await buildActiveBatchSheets();
  });
  function openSheetLightbox(idx) {
    const sh = state.contactSheets[idx];
    if (!sh || !els.sheetLightbox) return;
    state.lightboxIdx = idx;
    els.lightboxTitle.textContent = `${sh.name}（${sh.count} 格）`;
    els.lightboxImage.src = sh.dataUrl;
    els.sheetLightbox.classList.remove('hidden');
  }
  function closeSheetLightbox() {
    if (!els.sheetLightbox) return;
    state.lightboxIdx = -1;
    els.sheetLightbox.classList.add('hidden');
  }

  els.sheetsGrid.addEventListener('click', (e) => {
    const pvBtn = e.target.closest('[data-preview-sheet]');
    if (pvBtn) {
      openSheetLightbox(Number(pvBtn.dataset.previewSheet));
      return;
    }
    const btn = e.target.closest('[data-dl-sheet]');
    if (!btn) return;
    const sh = state.contactSheets[Number(btn.dataset.dlSheet)];
    if (sh) downloadBlob(sh.blob, sh.name);
  });

  if (els.btnCloseLightbox) els.btnCloseLightbox.addEventListener('click', closeSheetLightbox);
  if (els.btnLightboxDownload) {
    els.btnLightboxDownload.addEventListener('click', () => {
      const sh = state.contactSheets[state.lightboxIdx];
      if (sh) downloadBlob(sh.blob, sh.name);
    });
  }
  if (els.sheetLightbox) {
    els.sheetLightbox.addEventListener('click', (e) => {
      if (e.target === els.sheetLightbox) closeSheetLightbox();
    });
  }
  els.btnDownloadAllSheets.addEventListener('click', async () => {
    if (!state.contactSheets.length) await buildActiveBatchSheets();
    state.contactSheets.forEach((sh, i) => {
      setTimeout(() => downloadBlob(sh.blob, sh.name), i * 500);
    });
    toast(`已開始下載本批 ${state.contactSheets.length} 張拼圖。`, 'success');
  });

  // AI Audit Controls
  els.btnCopyPrompt.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(els.promptTextarea.value);
      toast('已複製稽核 Prompt！', 'success');
    } catch (_) {
      els.promptTextarea.select();
      document.execCommand('copy');
      toast('已複製稽核 Prompt！', 'success');
    }
  });
  els.btnSampleJson.addEventListener('click', () => {
    const sample = buildDemoData().audit;
    els.jsonTextarea.value = JSON.stringify(sample, null, 2);
    els.jsonError.classList.add('hidden');
    toast('已填入範例 JSON，點擊「套用稽核結果」即可試跑！', 'success');
  });
  els.btnUploadJson.addEventListener('click', () => els.inputJsonFile.click());
  els.inputJsonFile.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) els.jsonTextarea.value = await file.text();
    e.target.value = '';
  });
  els.jsonTextarea.addEventListener('dragover', (e) => e.preventDefault());
  els.jsonTextarea.addEventListener('drop', async (e) => {
    e.preventDefault();
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file && /\.json$/i.test(file.name)) els.jsonTextarea.value = await file.text();
  });
  els.btnApplyJson.addEventListener('click', () => applyAuditJson(els.jsonTextarea.value));

  // Report Filters & Jump-to-Screen
  els.filterLane.addEventListener('change', renderReport);
  els.filterSeverity.addEventListener('change', renderReport);
  els.reportFindings.addEventListener('click', (e) => {
    const card = e.target.closest('.finding-card');
    if (!card) return;
    const laneIdx = state.lanes.findIndex((l) => l.name.toLowerCase() === String(card.dataset.jumpLane).toLowerCase());
    if (laneIdx >= 0) {
      const screenIdx = state.lanes[laneIdx].screens.findIndex((s) => s.filename.toLowerCase() === String(card.dataset.jumpFile).toLowerCase());
      if (screenIdx >= 0) {
        openDetailPanel(laneIdx, screenIdx);
        document.getElementById('step-flow').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  });

  // Exports
  els.btnExportCanvas.addEventListener('click', exportObsidianCanvas);
  els.btnExportMarkdown.addEventListener('click', exportMarkdownReport);
  els.btnExportJson.addEventListener('click', exportAuditJson);

  // Keyboard navigation (lightbox & screen detail)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.lightboxIdx >= 0) {
      closeSheetLightbox();
      return;
    }
    if (!state.selectedRef) return;
    if (e.key === 'Escape') {
      state.selectedRef = null;
      els.detailPanel.classList.add('hidden');
      renderSwimlanes();
    } else if (e.key === 'ArrowLeft') {
      openDetailPanel(state.selectedRef.laneIdx, state.selectedRef.screenIdx - 1);
    } else if (e.key === 'ArrowRight') {
      openDetailPanel(state.selectedRef.laneIdx, state.selectedRef.screenIdx + 1);
    }
  });

  // Sticky Header Scroll-Spy (IntersectionObserver) — ONLY active section is teal
  (function initScrollSpy() {
    const sectionMap = [
      { id: 'step-upload', key: 'upload' },
      { id: 'step-flow', key: 'flow' },
      { id: 'step-audit', key: 'audit' },
      { id: 'step-report', key: 'report' }
    ];
    const navPills = Array.from(document.querySelectorAll('.step-pill[data-nav-step]'));
    function setActive(key) {
      navPills.forEach((pill) => {
        pill.classList.toggle('is-active', pill.dataset.navStep === key);
      });
    }
    setActive('upload');
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((en) => en.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (!visible.length) return;
      const match = sectionMap.find((s) => s.id === visible[0].target.id);
      if (match) setActive(match.key);
    }, { rootMargin: '-18% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] });

    sectionMap.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
  })();

  window.addEventListener('beforeunload', revokeUserUrls);

  // Boot
  loadDemoMode();
})();
