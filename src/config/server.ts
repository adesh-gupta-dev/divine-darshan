import 'server-only';
import {readEnvironment} from '@/config/environment';

export const {siteConfig,integrations,privateConfig}=readEnvironment(process.env);
