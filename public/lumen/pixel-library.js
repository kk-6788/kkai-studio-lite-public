(() => {
  'use strict';
  const categoryNames = {
    moves:'招式演出',fire:'烈焰',explosions:'爆炸',water:'流水',ice:'冰霜',lightning:'雷电',nature:'自然',arcane:'奥术',holy:'圣光',shadow:'暗影',scifi:'科幻',projectiles:'投射物',melee:'近战',impacts:'打击反馈',status:'角色状态',pickups:'拾取道具',spawn:'生成与消散',ui:'界面反馈',weather:'环境天气',transitions:'场景转场',critters:'生物'
  };
  const categoryAliases = {
    moves:'动作 技能 角色 攻击 表演',fire:'火焰 火系 灼烧',explosions:'爆破 烟花 爆裂',water:'水系 海洋 波浪',ice:'冰 雪 冷冻',lightning:'闪电 电流 电系',nature:'大地 岩石 植物 风',arcane:'魔法 法术 神秘',holy:'光明 治疗 神圣',shadow:'黑暗 恐怖 诅咒',scifi:'科技 激光 太空 科学幻想',projectiles:'远程 弹道 子弹 飞弹',melee:'刀剑 武器 攻击',impacts:'受击 命中 碰撞',status:'异常 增益 减益 buff debuff',pickups:'物品 奖励 宝藏',spawn:'出生 召唤 重生 消失',ui:'UI 界面 提示 数值',weather:'天空 景观 气候 粒子',transitions:'过场 切换 转屏',critters:'动物 怪物 小生物'
  };
  const titles = {
    "water/bubbles":"气泡", "water/drip":"水滴", "water/fountain":"喷泉", "water/geyser":"间歇泉", "water/rain-splash":"雨滴溅起", "water/ripples":"水波涟漪", "water/splash":"水花", "water/water-jet":"喷射水柱", "water/water-orb":"悬浮水球", "water/waterfall":"瀑布", "water/wave-crash":"巨浪拍岸", "water/whirlpool":"水漩涡",
    "lightning/ball-lightning":"球形闪电", "lightning/chain-lightning":"连锁闪电", "lightning/charge-up":"能量蓄电", "lightning/electrified":"电流缠身", "lightning/lightning-strike":"落雷", "lightning/plasma-ball":"等离子球", "lightning/spark-arc":"电火花弧", "lightning/storm-cloud":"雷暴云", "lightning/tesla-coil":"特斯拉线圈", "lightning/thunderclap":"霹雳", "lightning/zap-hit":"雷击命中",
    "nature/acid-splash":"酸液飞溅", "nature/boulder":"滚石", "nature/earth-spike":"大地尖刺", "nature/healing-bloom":"治愈绽放", "nature/leaf-storm":"叶刃风暴", "nature/poison-cloud":"毒雾", "nature/quake":"大地震动", "nature/root-snare":"树根缠绕", "nature/spore-burst":"孢子迸发", "nature/thorns":"荆棘", "nature/tornado":"龙卷风", "nature/toxic-puddle":"毒液水洼", "nature/vine-whip":"藤蔓鞭",
    "projectiles/arrow":"飞箭", "projectiles/bullet-tracer":"曳光弹", "projectiles/cannonball":"炮弹", "projectiles/energy-disc":"能量飞盘", "projectiles/flare":"信号弹", "projectiles/homing-missile":"追踪导弹", "projectiles/laser-bolt":"激光弹", "projectiles/magic-missile":"魔法飞弹", "projectiles/muzzle-pistol":"手枪枪口焰", "projectiles/muzzle-shotgun":"霰弹枪口焰", "projectiles/muzzle-smg":"冲锋枪口焰", "projectiles/plasma-shot":"等离子射击", "projectiles/rocket":"火箭弹",
    "status/bleeding":"流血", "status/burning":"燃烧", "status/charmed":"魅惑", "status/confused":"混乱", "status/cursed":"诅咒", "status/frozen":"冰冻", "status/haste":"加速", "status/petrified":"石化", "status/poisoned":"中毒", "status/rage":"狂怒", "status/sleep":"睡眠", "status/slowed":"迟缓", "status/stunned":"眩晕",
    "melee/claw-swipe":"利爪横扫", "melee/dagger-flurry":"匕首连击", "melee/double-slash":"双重斩", "melee/hammer-smash":"巨锤猛击", "melee/heavy-cleave":"重劈", "melee/scythe-reap":"镰刀收割", "melee/spear-sweep":"长矛横扫", "melee/spin-slash":"回旋斩", "melee/sword-slash":"剑气挥斩", "melee/thrust":"直刺", "melee/uppercut":"上勾拳", "melee/whip-crack":"长鞭",
    "critters/bat":"蝙蝠", "critters/bird":"飞鸟", "critters/butterfly":"蝴蝶", "critters/eyeball":"眼球怪", "critters/fish-school":"鱼群", "critters/flying-skull":"飞行骷髅", "critters/frog":"青蛙", "critters/ghost":"幽灵", "critters/jellyfish":"水母", "critters/slime":"史莱姆", "critters/snake":"蛇", "critters/wisp":"林间精灵",
    "transitions/blinds":"百叶窗", "transitions/burn-away":"燃烧消隐", "transitions/crt-off":"显像管关机", "transitions/diamond-wipe":"菱形擦除", "transitions/glitch-wipe":"故障转场", "transitions/iris":"圆形光圈", "transitions/pixel-dissolve":"像素溶解", "transitions/shatter-wipe":"碎裂转场", "transitions/slash-wipe":"斜斩转场", "transitions/star-iris":"星形光圈",
    "weather/aurora":"极光", "weather/blizzard":"暴风雪", "weather/cherry-blossoms":"樱花飘落", "weather/clouds":"云层", "weather/falling-leaves":"落叶", "weather/fireflies":"萤火虫", "weather/fog":"薄雾", "weather/god-rays":"林间光束", "weather/rain":"降雨", "weather/shooting-stars":"流星雨", "weather/snow":"飘雪", "weather/storm":"风暴",
    "fire/brazier":"火盆", "fire/campfire":"篝火", "fire/candle":"烛光", "fire/fire-breath":"火焰吐息", "fire/fire-ring":"火焰环", "fire/fire-tornado":"火焰龙卷", "fire/fireball":"火球", "fire/flame-pillar":"烈焰之柱", "fire/flamethrower":"火焰喷射", "fire/meteor":"陨石", "fire/spirit-flame":"灵魂之火", "fire/torch":"火把",
    "ice/blizzard-vortex":"风雪旋涡", "ice/freeze":"急冻", "ice/frost-breath":"寒霜吐息", "ice/frost-nova":"冰霜新星", "ice/ice-crystal":"冰晶", "ice/ice-lance":"冰枪", "ice/ice-shatter":"寒冰碎裂", "ice/ice-spikes":"冰刺", "ice/icicle-fall":"冰锥坠落", "ice/snowflake-burst":"雪花爆裂",
    "scifi/emp-blast":"电磁脉冲", "scifi/energy-core":"能量核心", "scifi/force-field":"力场屏障", "scifi/glitch":"信号故障", "scifi/hologram":"全息投影", "scifi/jetpack":"喷气背包", "scifi/laser-grid":"激光栅格", "scifi/scanner":"扫描仪", "scifi/teleporter-pad":"传送平台", "scifi/tractor-beam":"牵引光束", "scifi/warp-in":"跃迁进入", "scifi/warp-out":"跃迁离开",
    "explosions/barrel-explosion":"油桶爆炸", "explosions/big-explosion":"大型爆炸", "explosions/cartoon-pow":"漫画爆破", "explosions/dirt-explosion":"尘土爆炸", "explosions/firework-burst":"烟花绽放", "explosions/firework-rocket":"升空烟花", "explosions/grenade":"手榴弹", "explosions/implosion":"内爆", "explosions/nuke":"核爆", "explosions/plasma-explosion":"等离子爆炸", "explosions/small-explosion":"小型爆炸", "explosions/smoke-bomb":"烟雾弹",
    "arcane/arcane-beam":"奥术光束", "arcane/arcane-missiles":"奥术飞弹", "arcane/arcane-orb":"奥术法球", "arcane/blink-in":"瞬移出现", "arcane/blink-out":"瞬移消失", "arcane/magic-circle-cast":"法阵咏唱", "arcane/mana-burst":"法力迸发", "arcane/portal":"传送门", "arcane/rune-circle":"符文法阵", "arcane/spell-charge":"法术蓄力", "arcane/star-fall":"群星坠落", "arcane/time-stop":"时间静止",
    "holy/blessing":"祝福", "holy/divine-shield":"神圣护盾", "holy/feather-burst":"飞羽绽放", "holy/halo":"光环", "holy/heal":"治愈术", "holy/heal-aoe":"区域治疗", "holy/holy-pillar":"圣光之柱", "holy/resurrection":"复活", "holy/smite":"圣光惩击", "holy/sunburst":"日轮绽放",
    "shadow/black-hole":"黑洞", "shadow/curse":"诅咒术", "shadow/dark-explosion":"暗影爆裂", "shadow/eclipse":"日蚀", "shadow/grasping-hands":"幽影之手", "shadow/hex-sigil":"咒术印记", "shadow/life-steal":"生命汲取", "shadow/necro-skulls":"死灵骷髅", "shadow/shadow-flames":"暗影烈焰", "shadow/shadow-tendrils":"暗影触须", "shadow/soul-drain":"噬魂", "shadow/void-orb":"虚空法球",
    "impacts/blunt-hit":"钝击", "impacts/bullet-impact":"子弹着点", "impacts/crit-hit":"暴击命中", "impacts/ground-slam":"地面重击", "impacts/heavy-landing":"沉重落地", "impacts/hit-flash":"受击闪光", "impacts/hit-spark":"命中火花", "impacts/impact-frame":"打击停帧", "impacts/parry":"招架", "impacts/ricochet":"跳弹", "impacts/shield-block":"盾牌格挡",
    "pickups/chest-open":"宝箱开启", "pickups/coin-spin":"旋转金币", "pickups/collect-burst":"拾取闪光", "pickups/crystal-shard":"水晶碎片", "pickups/gem-spin":"旋转宝石", "pickups/heart-pickup":"生命之心", "pickups/key-glint":"钥匙闪光", "pickups/loot-beam":"战利品光柱", "pickups/potion":"药水", "pickups/power-star":"能量之星", "pickups/xp-orb":"经验法球",
    "spawn/coin-drop":"金币掉落", "spawn/disintegrate":"分解", "spawn/dissolve-burn":"焚化消散", "spawn/egg-hatch":"破壳孵化", "spawn/poof":"烟尘消失", "spawn/respawn-beam":"重生光束", "spawn/shatter-death":"碎裂消亡", "spawn/soul-rise":"灵魂升起", "spawn/spawn-portal":"召唤之门", "spawn/summon-rise":"召唤浮现",
    "moves/arrow-shot":"弓箭射击", "moves/dash-strike":"突进斩击", "moves/earth-stomp":"大地践踏", "moves/fireball-throw":"投掷火球", "moves/ground-pound":"震地猛击", "moves/holy-smite":"神圣裁决", "moves/ice-lance-throw":"投掷冰枪", "moves/lightning-call":"召唤天雷", "moves/meteor-call":"召唤陨石", "moves/pistol-shots":"手枪连射", "moves/rocket-launcher":"火箭发射", "moves/sword-combo":"剑术连击",
    "ui/achievement":"成就解锁", "ui/coin-collect":"金币收集", "ui/combo-counter":"连击计数", "ui/confetti":"五彩纸屑", "ui/countdown":"倒计时", "ui/crit-number":"暴击数字", "ui/damage-number":"伤害数字", "ui/exclamation":"感叹号", "ui/health-bar-hit":"血条受击", "ui/heart-lost":"失去生命", "ui/level-up":"升级", "ui/quest-complete":"任务完成",
  };
  const PAGE_SIZE = 9;
  const paths = {
    search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    play:'<path d="m8 5 11 7-11 7z"/>',
    pause:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',
    reset:'<path d="M5 6v5h5"/><path d="M5 11a7 7 0 1 1 1.3 6"/>',
    flip:'<path d="M12 3v18" stroke-dasharray="2 3"/><path d="m3 17 5-10v10zm18 0L16 7v10z"/>',
    down:'<path d="M12 3v11m-4-4 4 4 4-4M4 16v4h16v-4"/>',
    apply:'<path d="m4 12 5 5L20 6"/>',
    prev:'<path d="m14 6-6 6 6 6"/>',
    next:'<path d="m10 6 6 6-6 6"/>',
    list:'<rect x="3" y="4" width="7" height="7" rx="1"/><rect x="14" y="4" width="7" height="7" rx="1"/><rect x="3" y="15" width="7" height="5" rx="1"/><rect x="14" y="15" width="7" height="5" rx="1"/>'
  };
  function icon(key) {
    return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+paths[key]+'</svg>';
  }
  function el(tag, className, content) {
    const element = document.createElement(tag);
    if(className) element.className=className;
    if(content !== undefined) element.textContent=content;
    return element;
  }
  function button(label, iconName, cls) {
    const b=el('button',cls);
    b.type='button';
    if(iconName) b.innerHTML=icon(iconName);
    if(label) b.append(document.createTextNode(label));
    return b;
  }
  function clamp(value,min,max,fallback) {
    const number=Number(value);
    return value == null || !Number.isFinite(number) ? fallback : Math.max(min,Math.min(max,number));
  }
  function englishTitle(item) {
    return item.name || item.title || item.id.split('/').pop().replace(/-/g,' ');
  }
  function localTitle(item) { return titles[item.id] || englishTitle(item); }
  function catId(item) { return item.category || item.cat || item.id.split('/')[0]; }
  function describe(item) {
    return (item.loop?'循环':'单次')+' · '+Number(item.duration.toFixed(2))+' 秒';
  }
  const palettes = [
    { name:'原版', colors:null, swatch:['#de805e','#85a8d5','#d5b9f1'] },
    { name:'暮紫', colors:['#281745','#70448c','#ac6ac7','#f1c3e6','#fff3e6'] },
    { name:'余烬', colors:['#321c30','#913e4a','#e57652','#ffc378','#fff0c3'] },
    { name:'碧潮', colors:['#163243','#2c6574','#53aa9c','#a6dac3','#edf4d1'] },
    { name:'霜蓝', colors:['#222e55','#425483','#6298c7','#b8d8e6','#f1f7fa'] }
  ];
  const featured=['arcane/portal','fire/spirit-flame','lightning/chain-lightning','water/whirlpool','moves/meteor-call','weather/aurora','shadow/void-orb','nature/healing-bloom','ice/ice-crystal'];
  function newRange(id,label,min,max,value,format,onChange) {
    const root=el('label','pfx-range');
    const name=el('span','',label), output=el('output','',format(value));
    const r=el('input');r.type='range';r.name=id;r.min=min;r.max=max;r.value=value;
    r.setAttribute('aria-label',label);
    r.addEventListener('input',()=>{output.value=format(Number(r.value));onChange(Number(r.value));});
    root.append(name,output,r);return root;
  }
  function mount(host, args={}) {
    const api=window.PixelFX;
    if(!host) throw Error('需要特效库容器。');
    host.replaceChildren();
    if(!api?.catalog?.length) {
      host.append(el('p','pfx-error','特效目录无法载入。请重新打开工作室。'));
      return {dispose(){}};
    }
    const entries=api.catalog;
    const index=new Map(entries.map(entry=>[entry.id,entry]));
    const categories=new Map(api.categories.map(category=>[category.id,category.label]));
    const ordered=[...new Set([...featured.filter(id=>index.has(id)),...entries.map(entry=>entry.id)])].map(id=>index.get(id));
    const choices=palettes.slice();
    const externalPalette=Array.isArray(args.palette)&&args.palette.length&&args.palette.every(c=>/^#(?:[a-f\d]{3}|[a-f\d]{6})$/i.test(c))?args.palette.slice():null;
    const same=(a,b)=>JSON.stringify(a??null).toLowerCase()===JSON.stringify(b??null).toLowerCase();
    if(externalPalette&&!choices.some(p=>same(p.colors,externalPalette))) choices.push({name:'工程调色',colors:externalPalette});
    let selected=index.get(args.selected)||index.get('arcane/portal')||entries[0];
    let palette=externalPalette;
    let flip=args.flip===true;
    let speed=clamp(args.speed,10,200,100),intensity=clamp(args.intensity,0,100,100);
    const seed=clamp(args.seed,0,2147483647,1);
    let page=1, category='',query='',paused=false,disposed=false;
    let heroPlayer,tiles=[],frame=0,exporting=false;
    const root=el('div','pfx-workspace');
    const browser=el('section','pfx-browser');
    const inspector=el('section','pfx-inspector');
    const listHead=el('header','pfx-section-head');
    const listTitle=el('h2','','特效目录');
    const count=el('span','pfx-count');
    listHead.append(listTitle,count);
    const filters=el('div','pfx-filters');
    const searchLabel=el('label','pfx-search');
    searchLabel.innerHTML=icon('search');
    const search=el('input'); search.type='search';search.placeholder='搜索名称、分类或标签';search.setAttribute('aria-label','搜索特效（中文或英文）');
    searchLabel.append(search);
    const selectWrap=el('label','pfx-select');
    const select=el('select');select.setAttribute('aria-label','特效分类');
    select.add(new Option('全部分类',''));
    for(const [id,name] of categories) select.add(new Option(name,id));
    selectWrap.append(select);filters.append(searchLabel,selectWrap);
    const grid=el('div','pfx-grid');grid.setAttribute('role','group');grid.setAttribute('aria-label','特效素材');
    const pagination=el('div','pfx-pagination');
    const prev=button('', 'prev','pfx-icon-btn'),next=button('','next','pfx-icon-btn');
    prev.setAttribute('aria-label','上一页'); next.setAttribute('aria-label','下一页');
    const pageInfo=el('span');pagination.append(prev,pageInfo,next);
    browser.append(listHead,filters,grid,pagination);

    const titleBar=el('header','pfx-section-head');
    const previewTitle=el('h2','','特效预览');
    const replay=button('重播','reset','pfx-control');
    const browseBtn=button('选特效','list','pfx-browse');
    browseBtn.onclick=()=>browser.scrollIntoView({block:'start'});
    titleBar.append(previewTitle,browseBtn,replay);
    const stage=el('div','pfx-stage');
    const canvas=el('canvas');
    stage.append(canvas);
    const descriptor=el('div','pfx-descriptor'), nameBlock=el('div');
    const name=el('h3'), en=el('p','pfx-en'),categoryTag=el('span','pfx-category');
    nameBlock.append(name,en);descriptor.append(nameBlock,categoryTag);
    const metadata=el('p','pfx-meta');
    const paletteBox=el('fieldset','pfx-palettes'); paletteBox.append(el('legend','','配色'));
    const flipBtn=button('水平翻转','flip','pfx-control');
    const pauseBtn=button('暂停','pause','pfx-control');
    const tools=el('div','pfx-tools');tools.append(flipBtn,pauseBtn);
    const sliders=el('div','pfx-sliders');
    sliders.append(newRange('pfx-intensity','特效强度',0,100,intensity,v=>v+'%',v=>{intensity=v;updatePlayerSoon();}),
      newRange('pfx-speed','播放速度',10,200,speed,v=>(v/100).toFixed(2)+'×',v=>{speed=v;updatePlayerSoon();}));
    const apply=button('应用到当前游戏','apply','pfx-confirm');
    const download=button('导出图集 ZIP','down','pfx-download');
    download.title='导出 PNG / JSON / Godot 4 SpriteFrames';
    const actions=el('div','pfx-action-row');actions.append(apply,download);
    const formats=el('p','pfx-export-formats','ZIP 内含 PNG / JSON / Godot 4 资源');
    const feedback=el('p','pfx-feedback');feedback.setAttribute('role','status');
    inspector.append(titleBar,stage,descriptor,metadata,paletteBox,sliders,tools,actions,formats,feedback);
    root.append(browser,inspector);host.append(root);

    function settings() {return {seed,intensity,speed,flip,palette:palette?.slice()??null};}
    function updatePlayer() {
      if(disposed) return;
      heroPlayer?.dispose();
      heroPlayer=api.preview(canvas,selected.id,{...settings(),speed});
      if(paused) {
        if(typeof heroPlayer.setPaused==='function') heroPlayer.setPaused(true);
        else {heroPlayer.dispose();heroPlayer=null;}
      }
    }
    function updatePlayerSoon() {
      if(frame||disposed) return;
      frame=requestAnimationFrame(()=>{frame=0;updatePlayer();});
    }
    function swatches() {
      for(const opt of choices) {
        const b=button(opt.name,null,'pfx-swatch');
        b.dataset.palette=opt.name;b.setAttribute('aria-pressed',String(same(opt.colors,palette)));
        const colors=el('span','pfx-colorbar');colors.setAttribute('aria-hidden','true');
        const swatch=opt.colors||opt.swatch;
        for(const color of [swatch[0],swatch[Math.floor(swatch.length/2)],swatch[swatch.length-1]]) {
          const mark=el('i');mark.style.backgroundColor=color;colors.append(mark);
        }
        b.prepend(colors);
        b.addEventListener('click',()=>{
          palette=opt.colors?.slice()??null;
          for(const choice of paletteBox.querySelectorAll('button')) choice.setAttribute('aria-pressed',String(choice===b));
          updatePlayerSoon();
        });
        paletteBox.append(b);
      }
    }
    function updateInspector() {
      name.textContent=localTitle(selected); en.textContent=englishTitle(selected);
      categoryTag.textContent=categories.get(catId(selected))||catId(selected);
      metadata.textContent=[describe(selected),selected.size.join(' × ')+' px',selected.fps+' FPS',selected.acted?'含角色演出':null].filter(Boolean).join('  ·  ');
      canvas.setAttribute('aria-label',localTitle(selected)+'动画预览');
      updatePlayer();
    }
    function updateSelected(id) {
      selected=index.get(id);feedback.textContent='';
      updateInspector();
      for(const b of grid.querySelectorAll('button[data-id]')) b.setAttribute('aria-pressed',String(b.dataset.id===id));
    }
    const searchKeys=new Map(entries.map(item=>{
      const id=catId(item);
      const keywords=[item.id,localTitle(item),item.label,englishTitle(item),id,categoryNames[id],categories.get(id),categoryAliases[id],item.description,...(item.tags||[]),item.loop?'循环 loop':'单次 one shot',item.acted?'角色 演出':''].join(' ').normalize('NFKC').toLowerCase();
      return [item.id,keywords];
    }));
    function renderGrid() {
      for(const t of tiles)t.dispose();tiles=[];
      grid.replaceChildren();
      const words=query.trim().normalize('NFKC').toLowerCase().split(/\s+/).filter(Boolean);
      const filtered=ordered.filter(item=>(!category||catId(item)===category)&&words.every(word=>searchKeys.get(item.id).includes(word)));
      const pages=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE));page=Math.max(1,Math.min(page,pages));
      count.textContent=filtered.length+' 项';pageInfo.textContent=page+' / '+pages;
      prev.disabled=page===1;next.disabled=page===pages;pagination.hidden=filtered.length<=PAGE_SIZE;
      if(!filtered.length) {
        const empty=el('div','pfx-empty');empty.append(el('strong','','没有匹配的特效'));
        const reset=button('清除筛选',null,'pfx-control');reset.onclick=()=>{search.value='';select.value='';query='';category='';page=1;renderGrid();search.focus();};
        empty.append(reset);grid.append(empty);return;
      }
      const cards=filtered.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE);
      for(const item of cards) {
        const tile=button('',null,'pfx-tile');tile.dataset.id=item.id;
        tile.setAttribute('aria-pressed',String(item.id===selected.id));tile.title=localTitle(item)+' · '+englishTitle(item);
        const thumb=el('div','pfx-thumb'), cv=el('canvas');cv.setAttribute('aria-hidden','true');thumb.append(cv);
        const check=el('span','pfx-check');check.innerHTML=icon('apply');check.setAttribute('aria-hidden','true');thumb.append(check);
        const cap=el('span','pfx-caption');cap.append(el('strong','',localTitle(item)),el('small','',categories.get(catId(item))));
        tile.append(thumb,cap);tile.onclick=()=>{updateSelected(item.id);if(window.matchMedia('(max-width: 740px)').matches) inspector.scrollIntoView({block:'start'});};
        grid.append(tile);tiles.push(api.preview(cv,item.id,{seed,speed:0}));
      }
    }
    function jump(d) {page+=d;renderGrid();if(!pagination.matches(':hover')) (d>0?next:prev).focus();}
    prev.onclick=()=>jump(-1);next.onclick=()=>jump(1);
    search.oninput=()=>{query=search.value;page=1;renderGrid();};
    select.onchange=()=>{category=select.value;page=1;renderGrid();};
    replay.onclick=()=>{if(paused){paused=false;pauseBtn.innerHTML=icon('pause');pauseBtn.append(document.createTextNode('暂停'));pauseBtn.setAttribute('aria-pressed','false');updatePlayer();}heroPlayer?.burst();};
    flipBtn.setAttribute('aria-pressed',String(flip));
    flipBtn.onclick=()=>{flip=!flip;flipBtn.setAttribute('aria-pressed',String(flip));updatePlayerSoon();};
    pauseBtn.setAttribute('aria-pressed',String(paused));
    pauseBtn.onclick=()=>{paused=!paused;pauseBtn.innerHTML=icon(paused?'play':'pause');pauseBtn.append(document.createTextNode(paused?'播放':'暂停'));pauseBtn.setAttribute('aria-pressed',String(paused));
      if(typeof heroPlayer?.setPaused==='function') heroPlayer.setPaused(paused);
      else if(paused) {heroPlayer?.dispose();heroPlayer=null;}
      else updatePlayerSoon();
    };
    apply.disabled=typeof args.onApply!=='function';
    apply.onclick=async()=>{
      const snapshot={id:selected.id,palette:palette?.slice()??null,flip,intensity,speed};
      try {await args.onApply(snapshot);if(!disposed)feedback.textContent='「'+localTitle(index.get(snapshot.id))+'」已应用到当前游戏。';}
      catch(error){if(!disposed) feedback.textContent=error?.message||'应用失败，请重试。';}
    };
    download.onclick=async()=>{
      if(exporting)return;
      const id=selected.id,params=settings();exporting=true;download.disabled=true;
      feedback.textContent='正在生成「'+localTitle(index.get(id))+'」PNG 图集、JSON 帧数据和 Godot 4 动画资源…';
      try {
        await api.exportSheet(id,params);
        if(!disposed)feedback.textContent='「'+localTitle(index.get(id))+'」图集已交给浏览器下载。使用 Godot 4 时，将 ZIP 解压进工程，再把 .tres 拖到 AnimatedSprite2D 的 Sprite Frames 属性。';
      } catch(error){
        if(!disposed)feedback.textContent=error?.message||'图集导出失败，请重试。';
      } finally {exporting=false;if(!disposed) download.disabled=false;}
    };
    swatches();renderGrid();updateInspector();
    return {dispose(){
      if(disposed)return;disposed=true;
      if(frame)cancelAnimationFrame(frame);heroPlayer?.dispose();for(const t of tiles)t.dispose();tiles=[];
      root.remove();
    }};
  }
  window.LumenLibrary=Object.freeze({mount});
})();
