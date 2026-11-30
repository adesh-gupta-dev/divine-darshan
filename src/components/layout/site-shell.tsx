import {LanguageLink} from '@/components/navigation/language-link';
import {localized,type Locale} from '@/content/site-content';
import {breadcrumbs} from '@/seo/metadata';
import {jsonLd} from '@/seo/json-ld';

export function SiteHeader({locale='en',path='/'}:{locale?:Locale;path?:string}){
 const hi=locale==='hi';return <header className="site-header"><a className="brand" href={localized('/',locale)}><span className="om" aria-hidden="true">ॐ</span><span lang="en">Divine Darshan<small>THE SACRED EXPERIENCE</small></span></a><nav aria-label={hi?'मुख्य नेविगेशन':'Main navigation'}><a href={localized('/temple',locale)}>{hi?'मंदिर':'Shrines'}</a><a href={localized('/guides',locale)}>{hi?'पूजा मार्गदर्शन':'Guidance'}</a><a href={localized('/daily-darshan',locale)}>{hi?'दैनिक दर्शन':'Daily darshan'}</a><a href={localized('/help',locale)}>{hi?'सहायता':'Help'}</a></nav><LanguageLink locale={locale} path={path}/></header>;
}
export function SiteFooter({locale='en'}:{locale?:Locale}){const hi=locale==='hi';return <footer className="site-footer" lang={locale}><span lang="en">Divine Darshan</span><nav aria-label={hi?'साइट जानकारी':'Site information'}>{[['/about',hi?'परिचय':'About'],['/privacy',hi?'गोपनीयता':'Privacy'],['/terms',hi?'नियम':'Terms'],['/cookies',hi?'कुकी नीति':'Cookies'],['/contact',hi?'संपर्क':'Contact'],['/preferences',hi?'गोपनीयता विकल्प':'Privacy preferences']].map(([href,label])=><a key={href} href={localized(href,locale)}>{label}</a>)}</nav><small>{hi?'शांत चिंतन और सीखने के लिए।':'For quiet reflection and learning.'}</small></footer>;}
export function Breadcrumbs({items}:{items:{name:string;path:string}[]}){return <><nav className="breadcrumbs" aria-label="Breadcrumb"><ol>{items.map((item,index)=><li key={item.path}>{index===items.length-1?<span aria-current="page">{item.name}</span>:<a href={item.path}>{item.name}</a>}</li>)}</ol></nav><script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(breadcrumbs(items))}}/></>;}
