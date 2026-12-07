import type { AppMessages } from '../messages';
import type { SiteRouteId } from './site-config';

type FaqCategory = keyof AppMessages['discovery']['categories'];
export type FaqEntry = {
  id: string;
  category: Exclude<FaqCategory, 'all'>;
  question: string;
  answer: string;
  href: string;
  linkLabel: string;
};

export const faqTopics = [
  { id: 'availability', category: 'start', route: 'download' },
  { id: 'writing', category: 'start', route: 'feature', anchor: 'writing-guide' },
  { id: 'photos', category: 'meeting', route: 'feature', anchor: 'story-conversationWindow' },
  { id: 'match', category: 'meeting', route: 'feature', anchor: 'story-conversationWindow' },
  { id: 'busy', category: 'meeting', route: 'feature', anchor: 'story-conversationWindow' },
  { id: 'pricing', category: 'billing', route: 'pricing', anchor: 'plans-title' },
  { id: 'creditUse', category: 'billing', route: 'pricing', anchor: 'credits-title' },
  { id: 'renewal', category: 'billing', route: 'pricing', anchor: 'credits-title' },
  { id: 'account', category: 'start', route: 'security' },
  { id: 'help', category: 'start', route: 'download' },
  { id: 'discovery', category: 'meeting', route: 'feature' },
  { id: 'reading', category: 'meeting', route: 'feature' },
  { id: 'emptyFeed', category: 'meeting', route: 'feature' },
  { id: 'ranking', category: 'meeting', route: 'feature' },
  { id: 'pause', category: 'meeting', route: 'feature' },
  { id: 'inactivity', category: 'meeting', route: 'pricing', anchor: 'credits-title' },
  { id: 'drafts', category: 'meeting', route: 'feature' },
  { id: 'conversations', category: 'meeting', route: 'feature' },
  { id: 'notifications', category: 'privacy', route: 'feature' },
  { id: 'sourceCode', category: 'privacy', route: 'security' },
  { id: 'location', category: 'privacy', route: 'security' },
  { id: 'moderation', category: 'privacy', route: 'security' },
  { id: 'privacy', category: 'privacy', route: 'security' },
] as const satisfies readonly {
  id: keyof AppMessages['faq']['items'];
  category: FaqEntry['category'];
  route: SiteRouteId;
  anchor?: string;
}[];

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
}

export function filterFaq(entries: readonly FaqEntry[], search: string, category: string) {
  const words = normalize(search).trim().split(/\s+/).filter(Boolean);
  return entries.filter(entry => {
    if (category !== 'all' && entry.category !== category) return false;
    const content = normalize(`${entry.question} ${entry.answer}`);
    return words.every(word => content.includes(word));
  });
}
