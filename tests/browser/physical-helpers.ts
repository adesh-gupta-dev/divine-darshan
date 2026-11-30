import {test,expect,type Page} from '@playwright/test';
import * as THREE from 'three';
import {CAMERA,framingFov} from '@/features/temple/domain/camera-layout';
import {type Point3} from '@/lib/three/types';
import {shrineRituals} from '@/features/pooja/domain/physical-rituals';
export const status=(p:Page)=>p.locator('[data-physical-state]');
export async function enter(p:Page){await p.goto('/?deity=shiva');await expect(p.locator('[data-object="water"]')).toHaveCount(1,{timeout:60000});await p.waitForTimeout(1200);}
export async function source(p:Page,id:string){const b=await p.locator(`[data-object="${id}"]`).boundingBox();if(!b)throw new Error('Missing '+id);return {x:b.x+b.width/2,y:b.y+b.height/2};}
export async function projector(p:Page){const b=await p.locator('canvas').boundingBox();if(!b)throw new Error('No canvas');const c=new THREE.PerspectiveCamera(framingFov(b.width/b.height),b.width/b.height,CAMERA.near,CAMERA.far);c.position.set(...CAMERA.position);c.lookAt(new THREE.Vector3(...CAMERA.target));c.updateMatrixWorld();return(point:Point3)=>{const v=new THREE.Vector3(...point).project(c);return{x:b.x+(v.x+1)*b.width/2,y:b.y+(1-v.y)*b.height/2};};}
export async function screen(p:Page,point:Point3){return(await projector(p))(point);}
export async function pick(p:Page,id:string){const a=await source(p,id);await p.mouse.move(a.x,a.y);await p.mouse.down();await expect(status(p)).toHaveAttribute('data-held','true');await expect(p.locator('.physical-target')).toBeVisible();}
export async function drag(p:Page,id:string,target?:Point3){await pick(p,id);const item=shrineRituals('shiva',true).objects.find(o=>o.ritual===id)!;const b=await screen(p,target??item.zone.center);await p.mouse.move(b.x,b.y,{steps:3});await p.waitForTimeout(150);}
export async function idle(p:Page){await expect(status(p)).toHaveAttribute('data-physical-state','IDLE');}

