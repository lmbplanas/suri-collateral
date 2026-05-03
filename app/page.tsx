'use client'

import { useState } from 'react'
import styles from './page.module.css'

const ASSET_TYPES = [
  { value: 'social_post', label: 'Social Post' },
  { value: 'ad_copy', label: 'Ad Copy (OOH/Paid)' },
  { value: 'ooh_billboard', label: 'Billboard Headline' },
  { value: 'push_notification', label: 'Push Notification' },
  { value: 'email_subject', label: 'Email Subject + Preview' },
  { value: 'market_card_copy', label: 'Market Card Copy' },
  { value: 'onboarding_copy', label: 'Onboarding Microcopy' },
  { value: 'press_blurb', label: 'Press Blurb' },
  { value: 'deck_slide', label: 'Deck Slide' },
  { value: 'campaign_brief', label: 'Campaign Brief' },
]

const LANGUAGE_OPTIONS = [
  { value: '', label: 'Both (EN + Tagalog)' },
  { value: 'English', label: 'English only' },
  { value: 'Filipino', label: 'Filipino / Tagalog only' },
]

export default function Home() {
  const [assetType, setAssetType] = useState('social_post')
  const [language, setLanguage] = useState('')
  const [brief, setBrief] = useState('')
  const [output, setOutput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)

  async function handleGenerate() {
    if (!brief.trim()) return
    setLoading(true)
    setOutput('')
    setError('')
    setCopied(false)
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assetType, language, brief }),
      })
      const data = await res.json()
      if (data.error) setError(data.error)
      else setOutput(data.content)
    } catch {
      setError('Request failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  function handleCopy() {
    if (!output) return
    navigator.clipboard.writeText(output)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <div className={styles.logo}>
          <span className={styles.logoMark} />
          <span className={styles.wordmark}>suri</span>
        </div>
        <div className={styles.badge}>COLLATERAL STUDIO</div>
      </header>

      <div className={styles.hero}>
        <h1 className={styles.headline}>
          The brand that bets<br />on the Philippines.
        </h1>
        <p className={styles.sub}>Generate on-brand marketing assets — ads, social posts, OOH, decks, and more.</p>
      </div>

      <section className={styles.form}>
        <div className={styles.row}>
          <div className={styles.fieldGroup}>
            <label className={styles.label}>ASSET TYPE</label>
            <div className={styles.selectWrap}>
              <select
                className={styles.select}
                value={assetType}
                onChange={e => setAssetType(e.target.value)}
              >
                {ASSET_TYPES.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.label}>LANGUAGE</label>
            <div className={styles.selectWrap}>
              <select
                className={styles.select}
                value={language}
                onChange={e => setLanguage(e.target.value)}
              >
                {LANGUAGE_OPTIONS.map(l => (
                  <option key={l.value} value={l.value}>{l.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className={styles.fieldGroup}>
          <label className={styles.label}>BRIEF</label>
          <textarea
            className={styles.textarea}
            placeholder="What do you need? e.g. 'Launch post for our new weather market — lean Tagalog, fun, GCash CTA'"
            value={brief}
            onChange={e => setBrief(e.target.value)}
            rows={4}
            onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleGenerate() }}
          />
          <span className={styles.hint}>⌘↵ to generate</span>
        </div>

        <button
          className={styles.cta}
          onClick={handleGenerate}
          disabled={loading || !brief.trim()}
        >
          {loading ? (
            <span className={styles.spinner} />
          ) : (
            'Generate asset'
          )}
        </button>
      </section>

      {error && (
        <div className={styles.error}>{error}</div>
      )}

      {output && (
        <section className={styles.output}>
          <div className={styles.outputHeader}>
            <span className={styles.outputLabel}>OUTPUT</span>
            <button className={styles.copyBtn} onClick={handleCopy}>
              {copied ? '✓ Copied' : 'Copy'}
            </button>
          </div>
          <div className={styles.outputBody}>
            <MarkdownRenderer content={output} />
          </div>
        </section>
      )}

      <footer className={styles.footer}>
        <span>SURI.PH</span>
        <span className={styles.dot} />
        <span>Brand@Suri.ph</span>
      </footer>
    </main>
  )
}

function MarkdownRenderer({ content }: { content: string }) {
  // Simple markdown: bold, code blocks, inline code, headers, bullet lists
  const lines = content.split('\n')
  const elements: React.ReactNode[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]

    if (line.startsWith('```')) {
      const codelines: string[] = []
      i++
      while (i < lines.length && !lines[i].startsWith('```')) {
        codelines.push(lines[i])
        i++
      }
      elements.push(
        <pre key={i} className="codeblock">{codelines.join('\n')}</pre>
      )
    } else if (line.startsWith('### ')) {
      elements.push(<h3 key={i} className="md-h3">{inline(line.slice(4))}</h3>)
    } else if (line.startsWith('## ')) {
      elements.push(<h2 key={i} className="md-h2">{inline(line.slice(3))}</h2>)
    } else if (line.startsWith('# ')) {
      elements.push(<h1 key={i} className="md-h1">{inline(line.slice(2))}</h1>)
    } else if (line.startsWith('- ') || line.startsWith('* ')) {
      const items: string[] = []
      while (i < lines.length && (lines[i].startsWith('- ') || lines[i].startsWith('* '))) {
        items.push(lines[i].slice(2))
        i++
      }
      elements.push(
        <ul key={i} className="md-ul">
          {items.map((item, idx) => <li key={idx}>{inline(item)}</li>)}
        </ul>
      )
      continue
    } else if (line.trim() === '') {
      elements.push(<br key={i} />)
    } else {
      elements.push(<p key={i} className="md-p">{inline(line)}</p>)
    }
    i++
  }

  return <>{elements}</>
}

function inline(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>
    if (part.startsWith('`') && part.endsWith('`')) return <code key={i} className="md-code">{part.slice(1, -1)}</code>
    return part
  })
}
