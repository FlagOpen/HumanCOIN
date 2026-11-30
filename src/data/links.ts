import type { Bi } from '@/content'

/**
 * The two GitHub destinations the release ships: using the dataset and
 * collecting more of it. Shared by the masthead, the cover action and the
 * footer so the labels can never drift apart.
 */
export interface GithubLink {
  id: string
  href: string
  label: Bi
  desc: Bi
}

export const GITHUB_LINKS: GithubLink[] = [
  {
    id: 'usage',
    href: 'https://github.com/FlagOpen/HumanCOIN',
    label: { en: 'Data usage', zh: '数据使用' },
    desc: { en: 'Dataset, on-disk format and readers', zh: '数据集、磁盘格式与读取' },
  },
  {
    id: 'collection',
    href: 'https://github.com/FlagOpen/HumanCOIN-Collect',
    label: { en: 'Data collection', zh: '数据采集' },
    desc: { en: 'Station, recorders and QC', zh: '工位、recorder 与 QC' },
  },
]
