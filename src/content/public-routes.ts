import {deityIds,shrines} from '@/content/site-content';
import {articles} from '@/content/editorial';

export const informationSlugs=['temple','guides','about','help','privacy','terms','cookies','contact','preferences','festivals','daily-darshan'] as const;
export const publicPaths=['/',...informationSlugs.map(s=>`/${s}`),...deityIds.map(id=>`/temple/${id}`),...articles.map(a=>`/guides/${a.slug}`)];
export type InformationSlug=typeof informationSlugs[number];
export const shallowInformationSlugs=informationSlugs.filter(slug=>slug!=='temple'&&slug!=='guides');
export function isDeityId(value:string):value is keyof typeof shrines{return deityIds.includes(value as keyof typeof shrines);}
export function isArticleSlug(value:string){return articles.some(article=>article.slug===value);}
export function isInformationSlug(value:string):value is InformationSlug{return informationSlugs.includes(value as InformationSlug);}
export const infoDescriptions:Record<string,{en:string;hi:string}>={
 temple:{en:'Explore eight Hindu deity shrines with unique introductions, cultural context, accessible guidance and optional interactive 3D pooja.',hi:'आठ हिंदू देव-स्वरूपों के मंदिर, सांस्कृतिक परिचय, सुलभ मार्गदर्शन और वैकल्पिक 3D पूजा देखें।'},
 guides:{en:'Read practical introductions to virtual pooja, traditional samagri, mantra and aarti, with English and Hindi explanations.',hi:'आभासी पूजा, सामग्री, मंत्र और आरती के सरल हिंदी और अंग्रेज़ी परिचय पढ़ें।'},
 about:{en:'Learn how Divine Darshan supports quiet reflection through optional 3D shrines, accessible guidance and privacy-conscious choices.',hi:'जानें कि Divine Darshan वैकल्पिक 3D मंदिर, सुलभ मार्गदर्शन और गोपनीयता विकल्प कैसे प्रदान करता है।'},
 help:{en:'Get help with WebGL, keyboard and touch controls, reduced motion, audio settings and privacy choices in Divine Darshan.',hi:'WebGL, कीबोर्ड, स्पर्श, कम-गति, ध्वनि और गोपनीयता विकल्पों की सहायता पाएँ।'},
 privacy:{en:'Understand local devotional preferences, optional analytics consent, anonymous diagnostics, feedback handling and hosting limitations.',hi:'स्थानीय धार्मिक पसंद, वैकल्पिक विश्लेषण सहमति, पहचान-रहित निदान और प्रतिक्रिया के व्यवहार को समझें।'},
 terms:{en:'Read the educational-use terms, artwork and audio rights, device requirements and operator review limitations for Divine Darshan.',hi:'Divine Darshan के शैक्षिक उपयोग, कला और ध्वनि अधिकार, उपकरण आवश्यकताएँ तथा समीक्षा की सीमाएँ पढ़ें।'},
 cookies:{en:'See which essential preferences are stored and how optional analytics, consent withdrawal and limited recording work.',hi:'आवश्यक स्टोरेज, वैकल्पिक विश्लेषण, सहमति वापसी और सीमित रिकॉर्डिंग की जानकारी देखें।'},
 contact:{en:'Report application or accessibility issues, find configured operator contact details or download a private feedback draft.',hi:'ऐप या पहुँच-योग्यता की समस्या बताएँ, उपलब्ध संपर्क जानकारी देखें या निजी प्रतिक्रिया ड्राफ़्ट डाउनलोड करें।'},
 preferences:{en:'Accept, reject, customize or withdraw optional analytics, masked informational recording and anonymous diagnostics consent.',hi:'वैकल्पिक विश्लेषण, मास्क की गई रिकॉर्डिंग और पहचान-रहित निदान की सहमति स्वीकारें, अस्वीकारें या बदलें।'},
 festivals:{en:'Learn about Hindu festival observances and related shrines, with guidance to verify dates against a local panchang.',hi:'हिंदू पर्वों और संबंधित मंदिरों के बारे में जानें तथा स्थानीय पंचांग से तिथियाँ जाँचें।'},
 'daily-darshan':{en:'Make space for daily reflection, choose a shrine and optionally create a private recurring calendar reminder without an account.',hi:'दैनिक चिंतन के लिए समय चुनें, मंदिर देखें और बिना खाते के निजी दैनिक कैलेंडर स्मरण बनाएँ।'},
};
