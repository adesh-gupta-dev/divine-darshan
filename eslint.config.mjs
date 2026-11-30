import {FlatCompat} from '@eslint/eslintrc';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const compat=new FlatCompat({baseDirectory:path.dirname(fileURLToPath(import.meta.url))});
// Full-document links intentionally prevent recording SDKs carrying into shrine sessions.
export default [{ignores:['node_modules/**','.next/**','.next-production/**','.tmp/**','test-results/**','public/**','assets/**','next-env.d.ts']},...compat.extends('next/core-web-vitals','next/typescript'),{rules:{'@next/next/no-html-link-for-pages':'off','@typescript-eslint/no-unused-vars':['warn',{argsIgnorePattern:'^_',varsIgnorePattern:'^_'}],'@typescript-eslint/no-explicit-any':'warn'}}];
