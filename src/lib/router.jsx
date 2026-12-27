import { useRouter } from './routerContext'
import { withBase } from './basePath'
import { localizePath, stripLangPrefix } from '../i18n/config'

/** History API tabanlı link; yeni sekme / orta tıklama davranışını korur ve dil önekini otomatik ekler. */
export function Link({ to, raw = false, onClick, children, ...props }) {
  const { navigate, lang } = useRouter()
  const target = raw ? to : localizePath(to, lang)
  return (
    <a
      href={withBase(target)}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        if (raw) {
          const parsed = stripLangPrefix(to)
          navigate(parsed.path, { lang: parsed.lang })
        } else {
          navigate(to)
        }
      }}
      {...props}
    >
      {children}
    </a>
  )
}
