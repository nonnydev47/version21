declare module '@ffmpeg/ffmpeg' {
  export function createFFmpeg(options?: {
    log?: boolean;
    corePath?: string;
  }): any;
  export function fetchFile(file: File | string): Promise<Uint8Array>;
}
