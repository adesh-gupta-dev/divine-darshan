import type {Metadata} from 'next';
import '@/styles/globals.css';
import {siteConfig,integrations} from '@/config/server';
import {DocumentLanguage} from '@/components/navigation/language-link';
import {PrivacyProvider} from '@/features/privacy/components/privacy-provider';

export const metadata:Metadata={metadataBase:new URL(siteConfig.origin),title:{default:'Divine Darshan',template:'%s | Divine Darshan'},description:'Visit eight interactive deity shrines with 3D darshan and introductory devotional guides.',manifest:'/manifest.webmanifest',icons:{icon:[{url:'/icon.svg',type:'image/svg+xml'},{url:'/icons/icon-192.png',type:'image/png',sizes:'192x192'}],apple:'/icons/icon-192.png'},verification:siteConfig.verification?{google:siteConfig.verification}:undefined,referrer:'no-referrer',robots:{index:siteConfig.indexable,follow:true}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body data-clarity-mask="true"><a href="#main-content" className="skip-link">Skip to main content</a><PrivacyProvider config={integrations}><DocumentLanguage/>{children}</PrivacyProvider></body></html>}
