import {notFound} from 'next/navigation';
import {ArticlePage} from '@/content/components/article-page';
import {articles} from '@/content/editorial';
import {isArticleSlug} from '@/content/public-routes';
import {articleMetadata} from '@/seo/public-page-metadata';

type Props={params:Promise<{article:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return articles.map(article=>({article:article.slug}));}
export async function generateMetadata({params}:Props){const {article}=await params;if(!isArticleSlug(article))notFound();return articleMetadata(article,'hi');}
export default async function Page({params}:Props){const {article}=await params;if(!isArticleSlug(article))notFound();return <ArticlePage slug={article} locale="hi"/>}
