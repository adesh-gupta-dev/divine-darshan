'use client';
import {useEffect} from 'react';
import {reportDiagnostic} from '@/integrations/monitoring/diagnostics';

export default function ErrorPage({reset}:{error:Error&{digest?:string};reset:()=>void}){useEffect(()=>reportDiagnostic('application_crash'),[]);return <main id="main-content" className="site-main information-main wrap"><h1>The page could not be displayed</h1><p>Your local preferences remain on this device.</p><button className="btn btn-primary" onClick={reset}>Try again</button> <a className="btn btn-outline" href="/">Return home</a></main>;}
