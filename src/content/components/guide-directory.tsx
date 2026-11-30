import {localized,type Locale} from '@/content/site-content';
import {articles} from '@/content/editorial';

export function GuideDirectoryContent({locale='en'}:{locale?:Locale}){const hi=locale==='hi';return <><p>{hi?'ये शिक्षण के लिए छोटे परिचय हैं, पूर्ण निर्धारित पूजा विधि नहीं।':'These introductions support learning and reflection; they are not a complete prescribed ritual.'}</p><div className="article-links">{articles.map(a=><a key={a.slug} href={localized(`/guides/${a.slug}`,locale)}><h2>{a.title[locale]}</h2><p>{a.summary[locale]}</p></a>)}</div></>;}
