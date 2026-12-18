export function notify(msg: string) { window.dispatchEvent(new CustomEvent('rm-toast', { detail: msg })) }
export async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); notify('Copied to clipboard') }
  catch { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); notify(ok ? 'Copied to clipboard' : 'Copy failed: select the text and press Ctrl+C') }
}
