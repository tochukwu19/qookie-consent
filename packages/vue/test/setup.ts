import { vi } from 'vitest'

// jsdom has <dialog> but not its methods. The real behaviour (focus, Escape, the
// top layer) is covered in a browser by e2e/.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true
}
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  if (!this.open) return
  this.open = false
  this.dispatchEvent(new Event('close'))
}

// Component CSS isn't loaded here, so the banner would warn in every test.
vi.spyOn(console, 'warn').mockImplementation(() => {})
