import { Injectable } from '@angular/core';
import { Pass } from './pass';
import { PassRequest } from './passes';

/** Calculates passes in a Web Worker, so the page stays responsive. */
@Injectable({ providedIn: 'root' })
export class PassFinder {
  find(request: PassRequest, abort: AbortSignal): Promise<Pass[]> {
    return new Promise<Pass[]>((resolve, reject) => {
      const worker = new Worker(new URL('./passes.worker', import.meta.url));
      const finish = (action: () => void) => {
        worker.terminate();
        action();
      };
      worker.onmessage = ({ data }) => finish(() => resolve(data));
      worker.onerror = ({ message }) => finish(() => reject(new Error(message)));
      abort.addEventListener('abort', () => finish(() => reject(abort.reason)));
      worker.postMessage(request);
    });
  }
}
