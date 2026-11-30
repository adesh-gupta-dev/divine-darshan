import {localized,type Locale} from '@/content/site-content';
import {SiteHeader,SiteFooter,Breadcrumbs} from '@/components/layout/site-shell';
import {PrivacyPreferences} from '@/features/privacy/components/privacy-preferences';
import {infoTitles} from '@/content/page-titles';
import {ShrineDirectoryContent} from '@/features/deities/pages/shrine-directory';
import {GuideDirectoryContent} from '@/content/components/guide-directory';
import {AboutContent} from '@/content/components/about';
import {HelpContent} from '@/content/components/help';
import {PrivacyPolicyContent} from '@/features/privacy/pages/privacy-policy';
import {TermsContent} from '@/content/components/terms';
import {CookiePolicyContent} from '@/features/privacy/pages/cookie-policy';
import {ContactContent} from '@/features/feedback/pages/contact';
import {DailyDarshanContent} from '@/features/darshan/pages/daily-darshan';
import {FestivalContent} from '@/content/components/festivals';

export function InformationPage({slug,locale='en'}:{slug:string;locale?:Locale}){
 const hi=locale==='hi',title=infoTitles[slug][locale],path=`/${slug}`;
 return <><SiteHeader locale={locale} path={path}/><main id="main-content" className="site-main information-main wrap" lang={locale} data-clarity-mask="true"><Breadcrumbs items={[{name:hi?'मुखपृष्ठ':'Home',path:localized('/',locale)},{name:title,path:localized(path,locale)}]}/><h1>{title}</h1>
 {slug==='temple'&&<ShrineDirectoryContent locale={locale}/>}
 {slug==='guides'&&<GuideDirectoryContent locale={locale}/>}
 {slug==='about'&&<AboutContent locale={locale}/>}
 {slug==='help'&&<HelpContent locale={locale}/>}
 {slug==='privacy'&&<PrivacyPolicyContent locale={locale}/>}
 {slug==='terms'&&<TermsContent locale={locale}/>}
 {slug==='cookies'&&<CookiePolicyContent locale={locale}/>}
 {slug==='contact'&&<ContactContent locale={locale}/>}
 {slug==='preferences'&&<PrivacyPreferences locale={locale}/>}
 {slug==='daily-darshan'&&<DailyDarshanContent locale={locale}/>}
 {slug==='festivals'&&<FestivalContent locale={locale}/>}
 </main><SiteFooter locale={locale}/></>;
}
