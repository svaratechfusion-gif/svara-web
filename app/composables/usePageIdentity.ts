/**
 * PUBLISH THE PAGE'S IDENTITY TO THE DOCUMENT.
 *
 * A registry nobody can see is a document, and documents drift. This puts each
 * page's declared identity on <html> as data attributes, which buys three things
 * a file on its own cannot:
 *
 *   1. CSS CAN RESPOND.   `html[data-posture="still"]` is a real selector, so a
 *      page declared still can damp motion globally rather than by every
 *      component remembering to.
 *   2. IT IS INSPECTABLE.  Open any page, look at <html>, and the page tells you
 *      what it is supposed to be doing. Reviewers stop having to guess.
 *   3. IT IS CHECKABLE.   A future audit can crawl the site and compare declared
 *      posture against what actually renders.
 *
 * It deliberately does NOT try to enforce anything at runtime. Blocking a
 * component because the registry disagrees would turn a design conversation into
 * a build error, and the registry is the newer, less-tested of the two.
 */
import { watch } from 'vue'
import { identityFor, type PageIdentity } from '~~/lib/grammar/identity'

export function usePageIdentity(): { identity: () => PageIdentity | null } {
  const route = useRoute()

  function apply(path: string): void {
    if (typeof document === 'undefined') return
    const id = identityFor(path)
    const root = document.documentElement
    if (!id) {
      root.removeAttribute('data-identity')
      root.removeAttribute('data-posture')
      return
    }
    root.setAttribute('data-identity', id.route === '/' ? 'home' : id.route.slice(1))
    root.setAttribute('data-posture', id.posture)
  }

  watch(() => route.path, apply, { immediate: true })

  return { identity: () => identityFor(route.path) }
}
