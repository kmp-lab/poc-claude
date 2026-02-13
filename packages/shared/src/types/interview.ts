export interface Interview {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string | null;
  linkUrl: string;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
}
