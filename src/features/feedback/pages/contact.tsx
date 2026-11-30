import {siteConfig,integrations} from '@/config/server';
import type {Locale} from '@/content/site-content';
import {FeedbackForm} from '@/features/feedback/components/feedback-form';

export function ContactContent({locale='en'}:{locale?:Locale}){const hi=locale==='hi';return <><p>{hi?'तकनीकी सहायता या पहुँच-योग्यता संबंधी समस्या बताएँ। निजी या धार्मिक विवरण साझा न करें।':'Report technical or accessibility issues without sharing personal or devotional details.'}</p>{siteConfig.contact?<p><a href={`mailto:${siteConfig.contact}`}>{siteConfig.contact}</a></p>:<p>{hi?'संचालक का सार्वजनिक संपर्क ईमेल अभी कॉन्फ़िगर नहीं है।':'The operator has not configured a public contact email yet.'}</p>}{siteConfig.operator&&<p>{siteConfig.operator}</p>}<FeedbackForm enabled={integrations.feedback} locale={locale}/></>;}
