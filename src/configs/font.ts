// ============================================================
// 字体配置 - 智能回退体系
// ============================================================
// 核心策略：利用 CSS font-family 回退链自动处理未知字体
// 1. 保留原始字体名 → local() 优先匹配本地安装的字体
// 2. 按字体风格分类追加回退 → 衬线/无衬线/手写/等宽
// 3. 最终回退到系统中文字体 → 保证中文能正常显示
// ============================================================

// ---- 字体分类 ----
export enum FontCategory {
  SANS_SERIF = 'sans-serif', //所有无衬线 -> 雅黑、黑体、Arial、思源黑、阿里普惠
  SERIF = 'serif', //所有衬线 -> 宋体、楷体、仿宋、Times、思源宋
  MONOSPACE = 'monospace', //所有等宽	-> Courier、Consolas、代码字体
  CURSIVE = 'cursive', //手写/书法	-> 奶糖体、康康体、文楷、行书
  FANTASY = 'fantasy', //装饰/艺术	-> 圆体、艺术字、可爱体
}


// ---- 已知字体的分类映射 ----
// key: 字体名（可能出现在 PPT 中的各种写法）
// value: 字体分类
const FONT_CATEGORY_MAP: Record<string, FontCategory> = {
  // 系统中文字体 - 无衬线
  '微软雅黑': FontCategory.SANS_SERIF,
  'Microsoft YaHei': FontCategory.SANS_SERIF,
  'MicrosoftYaHei': FontCategory.SANS_SERIF,
  'Microsoft YaHei Light': FontCategory.SANS_SERIF,
  '黑体': FontCategory.SANS_SERIF,
  'SimHei': FontCategory.SANS_SERIF,
  '华文细黑': FontCategory.SANS_SERIF,
  'STXiHei': FontCategory.SANS_SERIF,
  '等线': FontCategory.SANS_SERIF,
  'DengXian': FontCategory.SANS_SERIF,
  '等线 Light': FontCategory.SANS_SERIF,

  // 系统中文字体 - 衬线
  '宋体': FontCategory.SERIF,
  'SimSun': FontCategory.SERIF,
  'NSimSun': FontCategory.SERIF,
  '新宋体': FontCategory.SERIF,
  '楷体': FontCategory.SERIF,
  'KaiTi': FontCategory.SERIF,
  'KaiTi_GB2312': FontCategory.SERIF,
  '仿宋': FontCategory.SERIF,
  'FangSong': FontCategory.SERIF,
  'FangSong_GB2312': FontCategory.SERIF,
  '华文楷体': FontCategory.SERIF,
  'STKaiti': FontCategory.SERIF,
  '华文宋体': FontCategory.SERIF,
  'STSong': FontCategory.SERIF,
  '华文仿宋': FontCategory.SERIF,
  'STFangSong': FontCategory.SERIF,

  // 开源中文字体 - 无衬线
  '思源黑体': FontCategory.SANS_SERIF,
  'Source Han Sans': FontCategory.SANS_SERIF,
  '阿里巴巴普惠体': FontCategory.SANS_SERIF,
  'MiSans': FontCategory.SANS_SERIF,
  '得意黑': FontCategory.SANS_SERIF,
  '优设标题黑': FontCategory.SANS_SERIF,
  '峰广明锐体': FontCategory.SANS_SERIF,
  '摄图摩登小方体': FontCategory.SANS_SERIF,
  '素材集市酷方体': FontCategory.SANS_SERIF,
  '锐字真言体': FontCategory.SANS_SERIF,

  // 开源中文字体 - 衬线
  '思源宋体': FontCategory.SERIF,
  'Source Han Serif': FontCategory.SERIF,
  '文鼎PL宋体': FontCategory.SERIF,
  '文鼎PL楷体': FontCategory.SERIF,
  '朱雀仿宋': FontCategory.SERIF,
  '霞鹜文楷': FontCategory.SERIF,

  // 开源中文字体 - 手写/装饰
  '仓耳小丸子': FontCategory.CURSIVE,
  '喵喵奶糖': FontCategory.CURSIVE,
  '糯米奶团体': FontCategory.CURSIVE,
  '站酷快乐体': FontCategory.CURSIVE,
  '字制区喜脉体': FontCategory.CURSIVE,
  '素材集市康康体': FontCategory.CURSIVE,
  '途牛类圆体': FontCategory.FANTASY,

  // 英文字体 - 无衬线
  'Arial': FontCategory.SANS_SERIF,
  'Helvetica': FontCategory.SANS_SERIF,
  'Segoe UI': FontCategory.SANS_SERIF,
  'Calibri': FontCategory.SANS_SERIF,
  'Inter': FontCategory.SANS_SERIF,
  'Roboto': FontCategory.SANS_SERIF,
  'Open Sans': FontCategory.SANS_SERIF,
  'OpenSans': FontCategory.SANS_SERIF,
  'Montserrat': FontCategory.SANS_SERIF,
  'Source Sans Pro': FontCategory.SANS_SERIF,
  'SourceSansPro': FontCategory.SANS_SERIF,

  // 英文字体 - 衬线
  'Times New Roman': FontCategory.SERIF,
  'Georgia': FontCategory.SERIF,
  'Merriweather': FontCategory.SERIF,
  'Literata': FontCategory.SERIF,
  'Source Serif 4': FontCategory.SERIF,
  'SourceSerif4': FontCategory.SERIF,

  // 英文字体 - 等宽
  'Courier New': FontCategory.MONOSPACE,
  'Consolas': FontCategory.MONOSPACE,
  'JetBrains Mono': FontCategory.MONOSPACE,
  'JetBrainsMono': FontCategory.MONOSPACE,

  // ---- FONTS 列表中 value 的映射（仅列上面没有的） ----
  // 当编辑器从字体选择器设置字体时，fontname 存的是 FONTS.value
  // 需要这些映射才能让 buildFontFamily() 正确生成回退链
  'WenDingPLKaiTi': FontCategory.SERIF,
  'WenDingPLSongTi': FontCategory.SERIF,
  'ZhuQueFangSong': FontCategory.SERIF,
  'AlibabaPuHuiTi': FontCategory.SANS_SERIF,
  'DeYiHei': FontCategory.SANS_SERIF,
  'CangerXiaowanzi': FontCategory.FANTASY,
  'YousheTitleBlack': FontCategory.SANS_SERIF,
  'FengguangMingrui': FontCategory.SANS_SERIF,
  'ShetuModernSquare': FontCategory.SANS_SERIF,
  'ZcoolHappy': FontCategory.CURSIVE,
  'ZizhiQuXiMai': FontCategory.CURSIVE,
  'SucaiJishiKangkang': FontCategory.CURSIVE,
  'SucaiJishiCoolSquare': FontCategory.SANS_SERIF,
  'TuniuRounded': FontCategory.FANTASY,
  'RuiziZhenyan': FontCategory.SANS_SERIF,
}

// ---- 字体别名映射 ----
// key: PPT中的原始字体名
// value: 风格最接近的可用 web font 名（即 PPTist 中 @font-face 注册的字体名）
// 用途: 当某个字体没有本地安装时，优先用这个 web font 替代，而不是只按分类回退
// ⚠️ 新增字体别名时，需要同步修改 pptxtojson/src/fontStyle.js 中的 FONT_ALIAS_MAP
export const FONT_ALIAS_MAP: Record<string, string> = {
  // WPS 装饰字体 → 风格接近的开源字体
  '喵喵奶糖': 'SucaiJishiKangkang',
  '糯米奶团体': 'SucaiJishiKangkang',
  '素材集市康康体': 'SucaiJishiKangkang',
  '苍耳粗体': 'SucaiJishiKangkang',       // 和喵喵奶糖风格接近
  '素材集市酷方体': 'SucaiJishiCoolSquare',
  '仓耳小丸子': 'CangerXiaowanzi',
  '途牛类圆体': 'TuniuRounded',
  '站酷快乐体': 'ZcoolHappy',
  '字制区喜脉体': 'ZizhiQuXiMai',
  '锐字真言体': 'RuiziZhenyan',
  // 英文字体替代
  'Times New Roman': 'Merriweather',
  'Arial': 'Inter',
  'Calibri': 'OpenSans',
  'Courier New': 'JetBrainsMono',
}

// ---- 每个分类的回退字体链 ----
const CATEGORY_FALLBACK: Record<FontCategory, string> = {
  [FontCategory.SANS_SERIF]: '"Microsoft YaHei", "SourceHanSans", sans-serif',
  [FontCategory.SERIF]: '"SimSun", "SourceHanSerif", serif',
  [FontCategory.MONOSPACE]: '"JetBrains Mono", "Consolas", monospace',
  [FontCategory.CURSIVE]: '"LXGWWenKai", "KaiTi", cursive',
  [FontCategory.FANTASY]: '"CangerXiaowanzi", "Microsoft YaHei", fantasy',
}

// ---- 推断字体分类 ----
export function inferFontCategory(fontName: string): FontCategory {
  // 精确匹配
  if (FONT_CATEGORY_MAP[fontName]) return FONT_CATEGORY_MAP[fontName]

  // 模糊匹配：中文字体名常见关键词
  const lower = fontName.toLowerCase()

  // 无衬线关键词
  if (/黑|hei|sans|gothic|grotesk/i.test(fontName)) return FontCategory.SANS_SERIF
  // 衬线关键词
  if (/宋|song|serif|roman|明朝|mincho/i.test(fontName)) return FontCategory.SERIF
  // 楷体/仿宋归衬线
  if (/楷|kai|仿|fang/i.test(fontName)) return FontCategory.SERIF
  // 等宽关键词
  if (/mono|consol|courier|code/i.test(lower)) return FontCategory.MONOSPACE
  // 手写/书法关键词
  if (/手写|行|草|cursive|hand|script|calligrap/i.test(fontName)) return FontCategory.CURSIVE
  // 装饰/圆体/艺术关键词
  if (/圆|艺术|装饰|fantasy|fun|happy|可爱|胖|童|cool/i.test(fontName)) return FontCategory.FANTASY

  // 默认：无衬线（最安全的选择）
  return FontCategory.SANS_SERIF
}

// ---- 生成完整的 font-family 回退链 ----
// 流程: 原始字体名 → 别名web font → 分类回退链
// 例: "苍耳粗体" → "苍耳粗体", "SucaiJishiKangkang", "LXGWWenKai", "KaiTi", cursive
// 浏览器渲染逻辑：先找本地"苍耳粗体" → 本地/web "SucaiJishiKangkang" → 分类回退链
export function buildFontFamily(fontName: string): string {
  if (!fontName) return ''

  const category = inferFontCategory(fontName)
  const fallback = CATEGORY_FALLBACK[category]
  const alias = FONT_ALIAS_MAP[fontName]

  if (alias) {
    return `"${fontName}", "${alias}", ${fallback}`
  }
  return `"${fontName}", ${fallback}`
}

// ---- 字体按需加载 ----
// 已加载的字体缓存（避免重复加载）
const loadedFonts = new Set<string>()

// FONTS value → woff2 文件名映射（大多数一致，少数不一致的在此列出）
const FONT_FILE_MAP: Record<string, string> = {
  'MicrosoftYaHei': 'MicrosoftYaHei',
  'MicrosoftYaHeiBold': 'MicrosoftYaHeiBold',
}

// 获取字体文件名（默认与 value 一致）
function getFontFileName(fontValue: string): string {
  return FONT_FILE_MAP[fontValue] || fontValue
}

/**
 * 按需加载字体（使用 FontFace API）
 * 只在字体真正被使用时才下载对应的 woff2 文件
 * @param fontValue - FONTS 列表中的 value（如 'SourceHanSans'）
 * @returns Promise<boolean> - 是否加载成功
 */
export async function loadFont(fontValue: string): Promise<boolean> {
  if (!fontValue || loadedFonts.has(fontValue)) return true

  const fileName = getFontFileName(fontValue)
  const url = `/src/assets/fonts/${fileName}.woff2`

  try {
    const font = new FontFace(fontValue, `url(${url})`, {
      display: 'swap',
    })
    const loaded = await font.load()
    document.fonts.add(loaded)
    loadedFonts.add(fontValue)
    return true
  }
  catch (e) {
    console.warn(`[FontLoader] 加载字体失败: ${fontValue}`, e)
    return false
  }
}

/**
 * 批量按需加载字体
 * @param fontValues - 字体 value 列表
 */
export async function loadFonts(fontValues: string[]): Promise<void> {
  await Promise.allSettled(fontValues.map(v => loadFont(v)))
}

/**
 * 从幻灯片元素中提取使用的字体名，并按需加载
 * 扫描文本元素的 font-family，提取出需要加载的字体
 */
export function loadFontsFromSlides(slides: any[]): void {
  const fontValues = new Set<string>()

  for (const slide of slides) {
    if (!slide?.elements) continue
    for (const el of slide.elements) {
      // 文本元素
      if (el.type === 'text' && el.content) {
        extractFontValues(el.content, fontValues)
      }
      // 表格元素
      if (el.type === 'table' && el.data) {
        for (const row of el.data) {
          for (const cell of row) {
            if (cell?.content) extractFontValues(cell.content, fontValues)
          }
        }
      }
    }
  }

  if (fontValues.size > 0) {
    loadFonts([...fontValues])
  }
}

// ---- 解析字体名，返回显示名和完整 fallback 链 ----
export function resolveFontFamily(fontName: string): string {
  if (!fontName) return ''
  return buildFontFamily(fontName)
}

// ---- FONTS 列表（编辑器中的字体选择器） ----
export const FONTS = [
  { label: '默认字体', value: '' },
  // 系统中文字体
  { label: '微软雅黑', value: 'MicrosoftYaHei' },
  { label: '黑体', value: 'SimHei' },
  { label: '宋体', value: 'SimSun' },
  { label: '楷体', value: 'KaiTi' },
  { label: '仿宋', value: 'FangSong' },
  { label: '华文楷体', value: 'STKaiti' },
  { label: '华文宋体', value: 'STSong' },
  { label: '华文细黑', value: 'STXiHei' },
  { label: '华文仿宋', value: 'STFangSong' },
  // 开源免费字体
  { label: '思源黑体', value: 'SourceHanSans' },
  { label: '思源宋体', value: 'SourceHanSerif' },
  { label: '文鼎PL楷体', value: 'WenDingPLKaiTi' },
  { label: '文鼎PL宋体', value: 'WenDingPLSongTi' },
  { label: '朱雀仿宋', value: 'ZhuQueFangSong' },
  { label: '霞鹜文楷', value: 'LXGWWenKai' },
  { label: '阿里巴巴普惠体', value: 'AlibabaPuHuiTi' },
  { label: 'MiSans', value: 'MiSans' },
  { label: '得意黑', value: 'DeYiHei' },
  { label: '仓耳小丸子', value: 'CangerXiaowanzi' },
  { label: '优设标题黑', value: 'YousheTitleBlack' },
  { label: '峰广明锐体', value: 'FengguangMingrui' },
  { label: '摄图摩登小方体', value: 'ShetuModernSquare' },
  { label: '站酷快乐体', value: 'ZcoolHappy' },
  { label: '字制区喜脉体', value: 'ZizhiQuXiMai' },
  { label: '素材集市康康体', value: 'SucaiJishiKangkang' },
  { label: '素材集市酷方体', value: 'SucaiJishiCoolSquare' },
  { label: '途牛类圆体', value: 'TuniuRounded' },
  { label: '锐字真言体', value: 'RuiziZhenyan' },
  { label: 'Source Serif 4', value: 'SourceSerif4' },
  { label: 'JetBrains Mono', value: 'JetBrainsMono' },
  { label: 'Literata', value: 'Literata' },
  { label: 'Inter', value: 'Inter' },
  { label: 'Roboto', value: 'Roboto' },
  { label: 'Open Sans', value: 'OpenSans' },
  { label: 'Montserrat', value: 'Montserrat' },
  { label: 'Source Sans Pro', value: 'SourceSansPro' },
  { label: 'Merriweather', value: 'Merriweather' },
]

// ---- HTML 内容中字体提取（需要在 FONTS 之后定义） ----
const FONT_VALUE_SET = new Set(FONTS.map(f => f.value).filter(Boolean))

function extractFontValues(html: string, result: Set<string>) {
  // 匹配 font-family: ...; 中的完整值（支持多值回退链）
  const matches = html.matchAll(/font-family:\s*([^;]+);/g)
  for (const match of matches) {
    const familyStr = match[1]
    // 按逗号分割，去掉引号，检查每个字体名
    const names = familyStr.split(',').map(s => s.trim().replace(/"/g, '').replace(/'/g, ''))
    for (const name of names) {
      if (FONT_VALUE_SET.has(name)) {
        result.add(name)
      }
    }
  }
}
