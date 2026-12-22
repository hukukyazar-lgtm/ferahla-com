import { useRouter } from './routerContext'
import { withBase } from './basePath'

/** History API tabanlı link; yeni sekme / orta tıklama davranışını korur. */
export function Link({ to, onClick, children, ...props }) {
  const { navigate } = useRouter()
  return (
    <a
      href={withBase(to)}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        navigate(to)
      }}
      {...props}
    >
      {children}
    </a>
  )
}
