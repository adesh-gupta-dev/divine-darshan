import {SiteHeader,SiteFooter} from '@/components/layout/site-shell';

export default function NotFound(){return <><SiteHeader/><main id="main-content" className="site-main information-main wrap"><p className="eyebrow">404</p><h1>This page could not be found</h1><p>The shrine or guide may have moved. You can return home or choose from the eight public shrines.</p><div className="choice-buttons"><a className="btn btn-primary" href="/">Return home</a><a className="btn btn-outline" href="/temple">Explore shrines</a></div></main><SiteFooter/></>;}
