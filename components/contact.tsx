'use client'

import { type FormEvent, useEffect, useRef, useState } from 'react'

// A Contact button and the form it opens over the blurred page. The native
// dialog gives Escape to close and keeps keyboard focus inside while open.
// Nothing is sent yet: `send` is where the message will go once there is a
// service for it, and until then the form says so.
export function Contact({ children, className }: { children: string; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (open && !dialog.current?.open) dialog.current?.showModal()
  }, [open])

  // The form words its own reminders, instead of the browser's pop-up boxes.
  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const missing = event.currentTarget.querySelector<HTMLInputElement | HTMLTextAreaElement>('input:invalid, textarea:invalid')
    if (missing) {
      missing.focus()
      setNotice(missing.name === 'email' && missing.value ? 'Please check the email address.' : `Please add your ${missing.name}.`)
      return
    }
    setNotice('Messages can’t be sent from here just yet. Please check back soon.')
  }

  return <>
    <button type="button" className={`contact-open ${className ?? ''}`.trim()} aria-haspopup="dialog" aria-expanded={open} onClick={() => { setNotice(''); setOpen(true) }}>{children}</button>
    <dialog ref={dialog} className="contact-dialog" aria-label="Contact" onClose={() => setOpen(false)}
      // A click on the blurred space around the form closes it.
      onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close() }}>
      <button type="button" className="contact-close" aria-label="Close" onClick={() => dialog.current?.close()}>×</button>
      <form className="contact-form" noValidate onSubmit={send}>
        <h2>Contact</h2>
        <label>Name<input name="name" autoComplete="name" required autoFocus /></label>
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Message<textarea name="message" rows={5} required /></label>
        <button type="submit" className="contact-send">Send</button>
        <p role="status">{notice}</p>
      </form>
    </dialog>
  </>
}
