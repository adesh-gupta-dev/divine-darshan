'use client';
import Image from 'next/image';
import {Component,type ReactNode} from 'react';
import {reportDiagnostic} from '@/integrations/monitoring/diagnostics';
import {DeityIllustration} from '@/features/deities/components/deity-illustration';
import type {Deity} from '@/features/deities/domain/deities';

class SceneBoundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return {failed:true};}componentDidCatch(){reportDiagnostic('application_crash');}render(){return this.state.failed?this.props.fallback:this.props.children;}}
function Fallback({deity,onEnter}:{deity:Deity;onEnter:()=>void}){return <button className="fallback" aria-label={`Illustrated darshan - 3D interactions require WebGL. Enter ${deity.name} worship`} onClick={onEnter}>{deity.id==='shiva'?<Image unoptimized width={1200} height={630} src="/temple.svg" alt="Illustrated stone Shiva lingam in a temple"/>:<DeityIllustration deity={deity}/>}<span className="fallback-tag">Illustrated darshan - 3D interactions require WebGL</span></button>}

export {SceneBoundary,Fallback};
