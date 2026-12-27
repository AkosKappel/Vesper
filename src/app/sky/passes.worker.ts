import { findPasses, PassRequest } from './passes';

addEventListener('message', ({ data }: MessageEvent<PassRequest>) => {
  postMessage(findPasses(data));
});
