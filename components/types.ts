export type WebFrameProps = {
  url: string;
  nonce: number;
  ua: string;
  incognito: boolean;
  night: boolean;
  noImages: boolean;
  adBlock: boolean;
  desktop: boolean;
  onPage: (url: string, title: string, done: boolean) => void;
  onProgress: (p: number) => void;
};

export type WebFrameHandle = {
  back: () => boolean;
  forward: () => boolean;
  reload: () => void;
};
