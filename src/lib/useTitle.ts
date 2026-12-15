import { useEffect } from 'react'
import { brand } from '../data/site'

/** Sets the browser tab title for a page. */
export const useTitle = (t: string) =>
  useEffect(() => {
    document.title = `${t} | ${brand.name}`
  }, [t])
