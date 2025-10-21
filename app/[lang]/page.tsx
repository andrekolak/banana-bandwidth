import OnePager from './OnePager'
import { getDictionary, type Locale } from './dictionaries'

export const dynamic = 'force-static'

export function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'mn' }]
}

export default async function Page({ params }: { params: { lang: Locale } }) {
  const dict = await getDictionary(params.lang)
  return <OnePager dict={dict} lang={params.lang} />
}
