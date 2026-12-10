/**
 * ─────────────────────────────────────────────────────────────
 *  全站内容都在这个文件里集中管理，改文案基本只需要动这里。
 *  看到「待填写」「示例」就说明是占位内容，替换成你自己的即可。
 * ─────────────────────────────────────────────────────────────
 */

export const site = {
  name: 'KiKi',
  nav: [
    { id: 'home', label: '首页' },
    { id: 'about', label: '关于我' },
    { id: 'hobbies', label: '兴趣爱好' },
    { id: 'now', label: '最近' },
    { id: 'works', label: '摸个🐟吧' },
  ],
}

export const profile = {
  name: 'KiKi',
  greeting: 'HELLO',
  // 刻意不绑定具体职业身份，用一句自我介绍代替
  headline: '',
  tagline: '',
  poem: [
    '我并不期待人生可以过得顺利，',
    '但我希望碰到难关的时候，',
    '自己可以是它的对手。',
  ],
  intro:
    '我并不期待人生可以过得顺利，但我希望碰到难关的时候，自己可以是它的对手。',
  quoteAuthor: '——《加缪手记》',
  chips: [],
  email: '15971743400@163.com',
  socials: [
    { label: 'Email', href: 'mailto:15971743400@163.com' },
    { label: 'GitHub', href: 'https://github.com/KiKi-Porter' },
  ],
}

/**
 * 首页卡通形象的表情（上半身近景 + 眼神跟随鼠标）。
 * 眼睛会自动跟着鼠标走，这里只切换面部表情和台词。
 */
export const expressions = [
  { id: 'smile', label: '微笑', caption: '嗨，我是 KiKi 👋' },
  { id: 'surprised', label: '惊讶', caption: '诶？你在看哪儿～' },
  { id: 'curious', label: '好奇', caption: '让我看看那是什么……' },
  { id: 'wink', label: '眨眼', caption: '嘿嘿，抓到你了 😉' },
]

export const about = {
  introParts: [
    'CPU 医药大数据与人工智能硕士在读，明年六月份毕业，主要研究方向是',
    '基于深度学习的小分子药物设计和多肽药物设计',
    '，同时也对 AI agent 有所学习。慢慢摸索想走的路，更喜欢安静踏实的长期探索，欢迎交流。',
  ],
  intro:
    'CPU 医药大数据与人工智能硕士在读，明年六月份毕业，主要研究方向是基于深度学习的小分子药物设计和多肽药物设计，同时也对 AI agent 有所学习。慢慢摸索想走的路，更喜欢安静踏实的长期探索，欢迎交流。',
  education: [
    {
      period: '2024.09 – 2027.06',
      title: '硕士研究生 · 医药大数据与人工智能',
      org: '中国药科大学 · 人工智能学院',
      desc: '成绩 90.53（专业前 15%）；校二等奖学金（2024）、校一等奖学金（2025）；大学生生物医学工程创新设计竞赛一等奖。',
    },
    {
      period: '2020.09 – 2024.06',
      title: '学士 · 生物工程',
      org: '中南民族大学 · 生命科学学院',
      desc: 'GPA 3.42/5。主修课程：高等数学、概率论与数理统计、生物化学、物理化学、分子生物学、分析化学、制药工程、生物信息学。',
    },
  ],
  experience: [
    {
      period: '2026.11 – 2027.04（预计）',
      title: '实习算法工程师',
      org: '苏州某 AIDD 公司',
      desc: '模型算法优化迭代以及平台搭建。',
    },
  ],
  research: [
    {
      title:
        'CpuPDB: a Conformational Pocket-Universe database integrating experimental, dynamic and predicted binding-site evidence',
      note: 'JCIM 在审',
      href: 'https://doi.org/10.1021/acs.jcim.6c03127',
      // 括号内的补充链接（如数据库网址），会显示在标题正文之后
      linkLabel: '(CpuPDB)',
      linkHref: 'https://www.cpupdb.com/',
    },
    {
      title:
        'PEARL: Novel Protein Targets Recommendation Model via Heterogeneous Graph Attention Learning',
      note: 'BIB 已接收',
      href: 'https://academic.oup.com/bib/article/27/5/bbag551/8885513?login=true',
    },
  ],
  skills: [
    {
      group: '专业能力',
      items: [
        { name: 'CET-6', icon: '🌐' },
        { name: 'Python', icon: 'py' },
        { name: 'Linux', icon: 'linux' },
        { name: 'Diffusion', icon: 'diffusion' },
        { name: 'Flow-matching', icon: 'flow' },
        { name: 'Transformer', icon: 'transformer' },
      ],
    },
    {
      group: '工具',
      items: [
        { name: 'codex', icon: 'codex' },
        { name: 'claude code', icon: 'claude' },
        { name: 'Schrödinger', icon: 'schrodinger' },
        { name: 'Amber', icon: 'amber' },
        { name: 'Gromacs', icon: 'gromacs' },
        { name: 'DFT', icon: 'dft' },
        { name: 'AutoDock', icon: 'autodock' },
        { name: 'AlphaFold3', icon: 'alphafold' },
      ],
    },
    {
      group: '还在学',
      items: [
        { name: 'LangChain', icon: 'langchain' },
        { name: 'LangGraph', icon: 'langgraph' },
      ],
    },
  ],
}

export const hobbies = [
  {
    id: 'reading',
    icon: '📚',
    title: '阅读',
    coverTheme: 'teal',
    desc: '偶尔也装文化人',
    type: 'photo',
    items: [
      { cover: 'reading/santh.jpg' },
      { cover: 'reading/balllightning.jpg' },
      { cover: 'reading/china2185.webp' },
      { cover: 'reading/fullband.webp' },
      { cover: 'reading/zhaowen.webp' },
      { cover: 'reading/dune.webp' },
      { cover: 'reading/wandering-earth.webp' },
      { cover: 'reading/cretaceous.webp' },
    ],
  },
  {
    id: 'music',
    icon: '🎧',
    title: '音乐',
    coverTheme: 'indigo',
    desc: '耳朵不能闲着',
    type: 'album',
    items: [
      { title: 'Hey Jude', cover: 'music/heyjude.webp', audio: 'music/heyjude.mp3' },
      { title: 'People', cover: 'music/people.webp', audio: 'music/people.mp3' },
      { title: 'Self Love', cover: 'music/selflove.webp', audio: 'music/Self-love.mp3' },
      { title: '我不难过', cover: 'music/notsad.webp', audio: 'music/sunyanzi-notsad.mp3' },
      { title: '天龙八部之宿敌', cover: 'music/tianlong.webp', audio: 'music/xusong-tianlong.mp3' },
    ],
  },
  {
    id: 'movie',
    icon: '🎬',
    title: '影视',
    coverTheme: 'rose',
    desc: '体验每一种人生',
    type: 'photo',
    items: [
      { cover: 'movie/interstellar.webp' },
      { cover: 'movie/vinland.webp' },
      { cover: 'movie/kaze.webp' },
      { cover: 'movie/haikyuu.webp' },
      { cover: 'movie/project.webp' },
      { cover: 'movie/clarkson.webp' },
    ],
  },
  {
    id: 'sport',
    icon: '🏃',
    title: '运动',
    coverTheme: 'amber',
    desc: '老年人康复运动',
    type: 'photo',
    items: [
      { cover: 'sport/21e6f52e9ae6630e311e332d1c037e38.jpg' },
      { cover: 'sport/3dfd9b59b0e493165b11ffedb768b958.jpg' },
      { cover: 'sport/5405033084b3277fc3d72a665a725b15.jpg' },
      { cover: 'sport/daa5b340c82714dcebe27bbe4b126955.jpg' },
      { cover: 'sport/db2b7eca0d560cb83b4a82f1495db68c.jpg' },
      { cover: 'sport/e91b4976a5e7a8c72d545255df4a735c.jpg' },
      { cover: 'sport/eccd7d4f99d088390de657346a4d5231.jpg' },
    ],
  },
  {
    id: 'esports',
    icon: '🎮',
    title: '电竞',
    coverTheme: 'violet',
    desc: '你要什么烟',
    type: 'photo',
    items: [
      { cover: 'esports/29c59165502c7d1471d1ee99a0a7cb2c.jpg' },
      { cover: 'esports/2b750a8ce59ebf6dbe2ecfbfd29ae243.jpg' },
      { cover: 'esports/4e4d38b275e510d75beb863195e4fd61.jpg' },
      { cover: 'esports/8d235543bd8391150e18b3545eab9859.jpg' },
      { cover: 'esports/a4f4338cdd4d8c5561ccf750ea5b5abd.jpg' },
      { cover: 'esports/b4fa259f6251736405320905aaffe7f0.jpg' },
    ],
  },
  {
    id: 'album',
    icon: '📷',
    title: '相册',
    coverTheme: 'emerald',
    desc: '清理手机空间',
    type: 'photo',
    items: [
      { cover: 'album/21583d5bb59598a81b4a7501209ec642.jpg' },
      { cover: 'album/9e83e41c38aee144ca1400be1a56209c.jpg' },
      { cover: 'album/b0dccb65836805c000763a4934eeca0a.jpg' },
      { cover: 'album/ca3f79305def8268343a93ada0402a26.jpg' },
      { cover: 'album/d2532cd73e7d21a5917c55d800033722.jpg' },
      { cover: 'album/f15cd2705b820da0d9303072fd541a10.jpg' },
    ],
  },
]

export const now = {
  updated: '2026 年 11 月',
  items: [
    { label: '最近在忙', value: '论文怎么这么难写，还有审稿能不能快一点' },
    { label: '最近在读', value: '《最近没读》' },
    { label: '最近在学', value: '网页设计（THIS IS）' },
    { label: '最近在听', value: '当恩怨各一半~我怎么圈揽' },
    { label: '最近的小目标', value: '顺利毕业（长远目标）' },
  ],
}

export const works = [
  {
    title: '作品标题 A',
    desc: '一句话说清它是什么、为谁解决什么问题。可以是课程项目、比赛作品或业余小实验。',
    tags: ['标签', '标签'],
    year: '2026',
    tone: 'teal',
    link: '#',
  },
  {
    title: '作品标题 B',
    desc: '描述你的角色和亮点，比如用了什么方法、最后取得了什么结果。',
    tags: ['标签', '标签'],
    year: '2025',
    tone: 'indigo',
    link: '#',
  },
  {
    title: '作品标题 C',
    desc: '把最能代表你的一件作品放在这里，附上图片或链接会更有说服力。',
    tags: ['标签', '标签', '标签'],
    year: '2025',
    tone: 'amber',
    link: '#',
  },
  {
    title: '作品标题 D',
    desc: '小而美的东西也值得被看见 —— 一次设计、一篇文章、一个小工具都行。',
    tags: ['标签'],
    year: '2024',
    tone: 'rose',
    link: '#',
  },
]

export const footer = {
  note: '',
}
