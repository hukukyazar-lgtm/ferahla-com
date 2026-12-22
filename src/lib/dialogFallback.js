import { useEffect } from 'react'

/**
 * Safari gibi `<dialog closedby="any">` desteklemeyen tarayıcılar için
 * backdrop tıklamasında kapatma (light-dismiss) fallback'i.
 */
export function useDialogLightDismiss(dialogRef) {
  useEffect(() => {
    const dialog = dialogRef?.current
    if (!dialog || typeof HTMLDialogElement === 'undefined' || 'closedBy' in HTMLDialogElement.prototype) {
      return
    }
    const outside = (e) => {
      const r = dialog.getBoundingClientRect()
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
    }
    let pressedOutside = false
    const onDown = (e) => {
      pressedOutside = outside(e)
    }
    const onUp = (e) => {
      if (pressedOutside && outside(e) && dialog.open) dialog.close()
    }
    dialog.addEventListener('pointerdown', onDown)
    dialog.addEventListener('pointerup', onUp)
    return () => {
      dialog.removeEventListener('pointerdown', onDown)
      dialog.removeEventListener('pointerup', onUp)
    }
  }, [dialogRef])
}
