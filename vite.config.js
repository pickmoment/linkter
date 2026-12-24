import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'

export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'include-font-licenses',
      generateBundle() {
        for (const [name, file] of Object.entries({
          Galmuri: 'galmuri/dist/LICENSE.txt',
          Gaegu: '@fontsource/gaegu/LICENSE',
          Pretendard: 'pretendard/dist/LICENSE.txt',
          ...Object.fromEntries(
            [
              'nanum-myeongjo',
              'great-vibes',
              'gowun-batang',
              'song-myung',
              'hahmlet',
              'gowun-dodum',
              'do-hyeon',
              'nanum-gothic-coding',
              'nanum-pen-script',
              'nanum-brush-script',
              'hi-melody',
              'gamja-flower',
            ].map((name) => [name, '@fontsource/' + name + '/LICENSE']),
          ),
        })) {
          this.emitFile({
            type: 'asset',
            fileName: 'licenses/' + name + '.txt',
            source: readFileSync('node_modules/' + file),
          })
        }
      },
    },
  ],
})
