export interface Video {
  id: string;
  title: string;
  description: string | null;
  publicId: string;
  originalSize: string;
  compressedSize: string;
  duration: string;
  createdAt: Date;
  updatedAt: Date;
}
