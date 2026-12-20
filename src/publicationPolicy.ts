import type { PublicationTarget } from './shortVideoBrief';

// Only these adapters can be used for account operations. Manual records are not adapters.
export type ProgrammaticPublisherPlatform = 'bilibili' | 'douyin' | 'tencent' | 'youtube';

export function automaticPlatform(value: string): ProgrammaticPublisherPlatform | null {
  switch (value.trim().toLowerCase()) {
    case 'b站': case 'bilibili': return 'bilibili';
    case '抖音': case 'douyin': return 'douyin';
    case '视频号': case '微信视频号': case 'wechat-channels': case 'tencent': return 'tencent';
    case 'youtube': return 'youtube';
    default: return null;
  }
}

export function normalizePublisherPlatform(value: string) {
  const platform = automaticPlatform(value);
  if (!platform) throw new Error(`暂不支持程序化操作，${value} 仅限人工处理。`);
  return platform;
}

export function canStartUpload(status: PublicationTarget['status']) {
  return status === 'approved' || status === 'failed';
}

export function hasSubmission(status: PublicationTarget['status']) {
  return ['uploading', 'submitted', 'scheduled', 'published'].includes(status);
}
