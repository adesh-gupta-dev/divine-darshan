'use client';


export function TempleLighting({low}:{low:boolean}){return <><ambientLight intensity={.55} color="#d3b99c"/><hemisphereLight args={['#f8dfaf','#372921',1.2]}/><directionalLight position={[-3,5,2]} intensity={3.1} color="#ffe0aa" castShadow={!low} shadow-mapSize-width={1024} shadow-mapSize-height={1024} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6}/><spotLight position={[1.8,3.7,2.2]} target-position={[0,1,-.45]} angle={.5} penumbra={.8} intensity={18} color="#ffc47b" distance={9}/><pointLight position={[0,2,-3.5]} color="#d58b37" intensity={9} distance={7}/></>;}
