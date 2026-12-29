const strings = {
  'zh-CN': {
    features:'特性', start:'快速开始', docs:'开发文档 ↗', samples:'示例工程 ↗',
    heading:'轻量级 Java MCP SDK',
    desc:'让 AI 调用你的 Java 服务，也让 Java 调用 MCP 工具。支持 Java 8 和 Spring Boot 2.x，无需升级现有项目。',
    java:'兼容 Java 8', javaDesc:'保留现有 JDK，把业务方法注册成工具。可直接集成到 Spring Boot 2.x 应用。',
    http:'无状态 HTTP', httpDesc:'每次请求都带上协议版本和客户端能力，服务端无需维护初始化会话。',
    trans:'HTTP 与 STDIO', transDesc:'通过 HTTP 访问远程服务，或用标准输入输出连接本地子进程。',
    try:'查一笔模拟订单',run:'准备好 JDK 8 或 17 和 Maven，按顺序运行命令。示例自带订单数据，不需要数据库或模型账号。',
    sampleLink:'查看完整示例', build:'构建',server:'启动服务端',client:'运行客户端',
    hints:['构建 Spring Boot 服务端和独立 Java 客户端。','等到出现 Started SampleServerApplication，保持终端运行。','另开终端进入 aj-mcp 目录。订单 A1001 的运单号为 DEMO1001。'],
    old:'旧版 SDK（2024 / 2025）↗',copy:'复制命令',copied:'已复制',manual:'已选中命令，请手动复制。',dark:'切换到暗黑模式',light:'切换到明亮模式',menu:'导航菜单'
  },
  'zh-TW': {
    features:'特色',start:'快速開始',docs:'開發文件 ↗',samples:'範例專案 ↗',
    heading:'輕量級 Java MCP SDK',
    desc:'讓 AI 呼叫你的 Java 服務，也讓 Java 呼叫 MCP 工具。支援 Java 8 和 Spring Boot 2.x，無需升級現有專案。',
    java:'相容 Java 8',javaDesc:'沿用現有 JDK，將業務方法註冊為工具。可直接整合至 Spring Boot 2.x 應用程式。',
    http:'無狀態 HTTP',httpDesc:'每次請求都帶上協定版本和用戶端能力，伺服器無需維護初始化工作階段。',
    trans:'HTTP 與 STDIO',transDesc:'透過 HTTP 存取遠端服務，或以標準輸入輸出連接本機子程序。',
    try:'查詢模擬訂單',run:'準備好 JDK 8 或 17 和 Maven，依序執行指令。範例已包含訂單資料，無需資料庫或模型帳號。',
    sampleLink:'查看完整範例',build:'建置',server:'啟動伺服器',client:'執行用戶端',
    hints:['建置 Spring Boot 伺服器和獨立 Java 用戶端。','等到出現 Started SampleServerApplication，保持終端機執行。','另開終端機進入 aj-mcp 目錄。訂單 A1001 的託運單號為 DEMO1001。'],
    old:'舊版 SDK（2024 / 2025）↗',copy:'複製指令',copied:'已複製',manual:'已選取指令，請手動複製。',dark:'切換至深色模式',light:'切換至淺色模式',menu:'導覽選單'
  },
  en: {
    features:'Features',start:'Quick start',docs:'Docs ↗',samples:'Examples ↗',
    heading:'A lightweight Java MCP SDK',
    desc:'Expose Java services to AI and call MCP tools from your own apps. Keep your Java 8 and Spring Boot 2.x stack.',
    java:'Java 8 compatible',javaDesc:'Register existing methods as tools and use them in your Spring Boot 2.x application.',
    http:'Stateless HTTP',httpDesc:'Each request carries its protocol version and client capabilities. No initialization session to maintain.',
    trans:'HTTP and STDIO',transDesc:'Call remote services over HTTP or connect to a local process through standard input and output.',
    try:'Look up a sample order',run:'Use JDK 8 or 17 and Maven to run the commands in order. The sample includes mock data, so you can skip the database and model account.',
    sampleLink:'Explore the example',build:'Build',server:'Start server',client:'Run client',
    hints:['Package the Spring Boot server and standalone Java client.','Wait for Started SampleServerApplication and leave this terminal running.','Open another terminal in aj-mcp. Look for order A1001 and tracking number DEMO1001.'],
    old:'Legacy SDK (2024 / 2025) ↗',copy:'Copy commands',copied:'Copied',manual:'Commands selected. Copy them manually.',dark:'Switch to dark mode',light:'Switch to light mode',menu:'Navigation menu'
  }
}
const commands = [
  `git clone https://github.com/lightweight-component/aj-mcp.git
cd aj-mcp
mvn -f aj-mcp-2026/pom.xml -pl sample/server,sample/client -am -DskipTests package`,
  'java -jar aj-mcp-2026/sample/server/target/aj-mcp-next-sample-server-1.0.jar',
  'java -jar aj-mcp-2026/sample/client/target/aj-mcp-next-sample-client-1.0.jar'
]
const $ = selector => document.querySelector(selector)
const root=document.documentElement
const tabs=[...document.querySelectorAll('.tabs [data-t]')]
const scheme=matchMedia('(prefers-color-scheme: dark)')
function preference(key,value){
  try{
    if(value===undefined)return localStorage.getItem('aj-mcp-'+key)
    localStorage.setItem('aj-mcp-'+key,value)
  }catch{ /* Storage may be disabled for local files. */ }
}
let locale=preference('lang')
if(!Object.hasOwn(strings,locale))locale=/^en/i.test(navigator.language)?'en':/zh-(TW|HK|MO|Hant)/i.test(navigator.language)?'zh-TW':'zh-CN'
let dark=(preference('theme')|| (scheme.matches?'dark':'light'))==='dark'
let step=0,timer
function showStep(index){
  clearTimeout(timer)
  step=index
  tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',i===step))
  $('code').textContent=commands[step]
  $('#hint').textContent=strings[locale].hints[step]
}
function appearance(){
  root.classList.toggle('dark',dark)
  $('#theme use').setAttribute('href',dark?'#sun':'#moon')
  $('#theme').title=strings[locale][dark?'light':'dark']
  $('#theme').setAttribute('aria-label',$('#theme').title)
  paint(dark)
}
function translate(){
  root.lang=locale
  const docsRoot = /\/website\/(index\.html)?$/.test(location.pathname)
    ? '../docs/docs/' : 'docs/'
  $('[data-t="docs"]').href = docsRoot + (locale === 'en' ? 'en/index.html' : 'index.html')
  const t=strings[locale]
  document.title='AJ-MCP 2026 · '+t.heading
  $('meta[name=description]').content=t.desc
  document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t[el.dataset.t])
  $('select').value=locale
  $('#locale').textContent=$('select').selectedOptions[0].text
  $('#clip').title=t.copy
  $('#clip').setAttribute('aria-label',t.copy)
  $('#toggle').setAttribute('aria-label',t.menu)
  showStep(step)
  appearance()
}
$('select').onchange=e=>{
  locale=e.target.value
  preference('lang',locale)
  translate()
}
$('#theme').onclick=()=>{
  dark=!dark
  preference('theme',dark?'dark':'light')
  appearance()
}
function menu(open){
  $('#nav').classList.toggle('open',open)
  $('#toggle').setAttribute('aria-expanded',open)
}
document.addEventListener('click',e=>menu(Boolean(e.target.closest('#toggle'))&&!$('#nav').classList.contains('open')))
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
tabs.forEach((tab,index)=>tab.onclick=()=>showStep(index))
$('#clip').onclick=async()=>{
  try{
    await navigator.clipboard.writeText(commands[step])
    $('#hint').textContent=strings[locale].copied
  }catch{
    const range=document.createRange()
    range.selectNodeContents($('code'))
    const selection=getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    $('#hint').textContent=strings[locale].manual
  }
  clearTimeout(timer)
  timer=setTimeout(()=>showStep(step),2600)
}
translate()
new ResizeObserver(()=>paint(dark)).observe($('#world'))
