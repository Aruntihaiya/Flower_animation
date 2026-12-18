import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import languages from './utils/languageData.json'
import { loadFonts } from './utils/fonts'
import { buildAtlas } from './utils/textAtlas'
import { buildFlower } from './utils/petalCoordinates'
import Experience from './components/Experience'

// What the flower says.
//   ''            -> "I love you" in all 117 languages (default)
//   'I Like You'  -> every sentence becomes this text instead (any language works,
//                    e.g. 'मुझे तुम पसंद हो')
export const MESSAGE = ''

// Every sentence ends with this name. Set it to '' for no name.
export const NAME = 'Riyal'

const scriptOf = (t) =>
  /[\u0900-\u097F]/.test(t) ? 'devanagari' : /[\u0600-\u06FF]/.test(t) ? 'arabic' : 'latin'
const base = MESSAGE
  ? languages.map((p) => ({ ...p, text: MESSAGE, font: scriptOf(MESSAGE), rtl: scriptOf(MESSAGE) === 'arabic' }))
  : languages
const phrases = NAME ? base.map((p) => ({ ...p, text: `${p.text} ${NAME}` })) : base

// No titles, captions, counts or controls on screen: the sentences are the only text.
// (Press R to replay the growth.)
export default function App() {
  const [data, setData] = useState(null)
  const [playId, setPlayId] = useState(0)

  useEffect(() => {
    loadFonts().then((stacks) => {
      const atlas = buildAtlas(phrases, stacks)
      const small = Math.min(window.innerWidth, window.innerHeight) < 700
      const t0 = performance.now()
      const flower = buildFlower(atlas.entries, { density: small ? 0.6 : 1 })
      console.info(`[flower] ${flower.count} sentences · ${flower.languages} languages · ${(performance.now() - t0) | 0} ms`)
      setData({ atlas, flower })
    })
    const onKey = (e) => (e.key === 'r' || e.key === 'R') && setPlayId((n) => n + 1)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      camera={{ fov: 38, near: 0.05, far: 250, position: [3, 2, 4] }}
    >
      {data && <Experience key={playId} atlas={data.atlas} flower={data.flower} playId={playId} />}
    </Canvas>
  )
}
