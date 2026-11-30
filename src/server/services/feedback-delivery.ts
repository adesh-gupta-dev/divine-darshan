import 'server-only';
import {privateConfig} from '@/config/server';
import type {FeedbackMessage} from '@/features/feedback/lib/validation';

export async function deliverFeedback(message:FeedbackMessage){
 const response=await fetch(privateConfig.feedbackWebhookUrl,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({category:message.category,message:message.message}),signal:AbortSignal.timeout(4000),redirect:'error'});
 return response.ok;
}
