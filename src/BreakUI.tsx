import { useMemo, useState } from 'react'
import { createEmbed, createField, emptyMessage, initialMessage } from './lib/payload'
import type { AttachmentState } from './types'
import { isComposerRoute } from './lib/routes'
import Composer from './Composer'
import Landing from './components/Landing'

const cases = { demo: 'Demo data', worst: 'Worst case', empty: 'Empty', one: 'One', max: 'Max', invalid: 'Invalid' }
const email = 'bartholomew.fitzgerald@northwind-industries-holdings.example.com'
const url = 'https://example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a?tab=comments&filter=unresolved'
const names = ['Aleksandra Wiśniewska-Kowalczyk', 'J', 'Đặng Thị Ngọc Hân', '王秀英', 'نور الهدى عبد الرحمن', '👩🏽‍💻 Priya', '  Sam   Lee ', 'Ólafur Darri Ólafsson', 'Jo', 'Seán O’Brien']
const report = 'Relatório trimestral de disponibilidade dos serviços de atendimento e suporte. '
const fill = (length: number) => report.repeat(Math.ceil(length / report.length)).slice(0, length)
function fixture(mode: string) {
  const message = emptyMessage()
  const attachments: AttachmentState[] = []
  if (mode === 'demo') return { message: initialMessage(), attachments }
  if (mode === 'empty') return { message, attachments }
  if (mode === 'one') {
    message.username = 'J'
    message.embeds = [{ ...createEmbed(), title: 'Jo', fields: [{ ...createField(), name: 'Total', value: '1' }] }]
  } else {
    const max = mode === 'max'
    const invalid = mode === 'invalid'
    message.username = max ? '👩🏽‍💻 ' + fill(72) : invalid ? fill(81) : email
    message.avatarUrl = location.origin + '/missing-avatar.png'
    message.content = max ? fill(4000) : '**Atualização** · 👩🏽‍💻 Priya · 王秀英\n' + url + '\n<b>Equipe</b> &amp;'
    message.threadName = fill(100)
    message.appliedTags = Array.from({length: 5}, (_, i) => '12345678901234567' + i).join(',')
    message.mentions = ['users','roles','everyone']
    message.embeds = names.slice(0, max ? 10 : 3).map((authorName, i) => ({
      ...createEmbed(), authorName, authorUrl: url, authorIconUrl: i ? '' : location.origin + '/missing-icon.png',
      title: i ? 'Benachrichtigungseinstellungen' : invalid ? fill(257) : max ? fill(256) : email,
      url, description: max && !i ? fill(4096) : 'مرحبا بالعالم · รายงาน · **1.284** usuários',
      timestamp: invalid ? '2026-02-31' : ['2025-12-31T23:30:00-08:00','1970-01-01T00:00:00Z','2035-06-01T12:30:00Z'][i%3],
      footerText: i ? '' : max ? fill(2048) : email,
      footerIconUrl: i ? '' : location.origin + '/missing-icon.png',
      thumbnailUrl: i ? '' : location.origin + '/missing-thumb.png', thumbnailAlt: 'Imagem indisponível',
      fields: Array.from({length: max ? 25 : 3}, (_, j) => ({
        ...createField(), inline: true, name: max && !i && !j ? fill(256) : names[j%10],
        value: max && !i && !j ? fill(1024) : [email, '9f8e7d6c-5b4a-4c3d-8e2f-1a0b9c8d7e6f', 'R$ 12.345.678,90'][j%3],
      })),
    }))
  }
  for (let i = 0; i < (mode === 'max' ? 10 : mode === 'one' ? 1 : 2); i++) {
    const name = 'Relatório de disponibilidade trimestral (revisado) v' + (12+i) + '.txt'
    attachments.push({ id: String(i), file: new File([report], name, {type:'text/plain'}), description: i ? email : '' })
  }
  if (mode === 'worst') {
    for (const [width, height] of [[4000, 200], [200, 4000]]) {
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')!
      ctx.fillStyle = '#009489'
      ctx.fillRect(0, 0, width, height)
      const bytes = Uint8Array.from(atob(canvas.toDataURL().split(',')[1]), c => c.charCodeAt(0))
      const file = new File([bytes], `arte-${width}x${height}.png`, { type: 'image/png' })
      const embed = message.embeds[width > height ? 1 : 2]
      embed.imageUrl = 'attachment://' + file.name
      attachments.push({ id: file.name, file, description: '', mediaKey: 'imageUrl', embedId: embed.id })
    }
  }
  return { message, attachments }
}

export default function BreakUI() {
  const [mode, setMode] = useState(new URLSearchParams(location.search).get('data') || 'demo')
  const draft = useMemo(() => fixture(mode), [mode])
  return <>
    {isComposerRoute() ? <Composer key={mode} fixture={draft} /> :
      <Landing key={mode} fixture={mode === 'demo' ? undefined : draft} enter={async url => location.assign(url)} />}
    <style>{`#root * {animation:none!important;transition:none!important;scroll-behavior:auto!important}`}</style>
    <div role="group" aria-label="Test data" style={{position:'fixed',bottom:6,left:'50%',transform:'translateX(-50%)',zIndex:9999,display:'flex',flexWrap:'wrap',justifyContent:'center',width:'max-content',maxWidth:'96vw',background:'#ccc',padding:3,borderRadius:16}}>
      {Object.entries(cases).map(([id,label]) => <button key={id} type="button" aria-pressed={mode===id}
        style={{font:'12px system-ui',background:mode===id?'white':'transparent',color:'#222',padding:'5px 7px',borderRadius:14,cursor:'pointer'}}
        onClick={() => {
          const next = new URL(location.href)
          next.searchParams.set('data',id)
          history.replaceState(null,'',next)
          setMode(id)
        }}>{label}</button>)}
    </div>
  </>
}
