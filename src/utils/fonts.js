// Loads the subsetted Noto / Cormorant faces (one family per subset file) and
// returns a CSS font stack for each script key, e.g. stacks.jp -> '"lw-jp-0","lw-jp-1",serif'.
import manifest from '../fonts/manifest.json'

const urls = import.meta.glob('../fonts/*.woff2', { eager: true, query: '?url', import: 'default' })

// Full Cormorant Garamond Latin (every A-Z/a-z), kept outside src/fonts because
// tools/build_fonts.py wipes that folder. It fills letters the subsets lack, so a
// custom MESSAGE or NAME in App.jsx always draws in the same typeface.
import latinFullUrl from '../fonts-extra/cormorant-garamond-latin-600-normal.woff2?url'
const LATIN_FULL = 'lw-latin-full'

const FALLBACK = '"Nirmala UI","Noto Sans","Segoe UI","Yu Gothic","Malgun Gothic","Microsoft YaHei","Leelawadee UI",serif'

export async function loadFonts() {
  const stacks = {}
  await Promise.all(
    manifest.map(async (m) => {
      const url = urls[`../fonts/${m.file}`]
      ;(stacks[m.key] ||= []).push(m.family)
      try {
        const face = new FontFace(m.family, `url(${url})`, { weight: '600', style: 'normal' })
        await face.load()
        document.fonts.add(face)
      } catch (e) {
        console.warn('font failed', m.family, e)
      }
    })
  )
  try {
    const face = new FontFace(LATIN_FULL, `url(${latinFullUrl})`, { weight: '600', style: 'normal' })
    await face.load()
    document.fonts.add(face)
    ;(stacks.latin ||= []).push(LATIN_FULL)
  } catch (e) {
    console.warn('font failed', LATIN_FULL, e)
  }
  // Latin families follow every script's own faces, so a Latin name added to a
  // Hindi or Arabic sentence is drawn in the same Cormorant as the English ones.
  const latin = (stacks.latin || []).slice().sort()
  for (const k in stacks) {
    const fams = stacks[k].slice().sort()
    if (k !== 'latin') fams.push(...latin)
    stacks[k] = fams.map((f) => `"${f}"`).join(',') + ',' + FALLBACK
  }
  return stacks
}
