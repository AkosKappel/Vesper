import { Injectable } from '@angular/core';
import type { Calculations } from './calculations.worker';

/** Runs the long calculations in a Web Worker, so the page stays responsive. */
@Injectable({ providedIn: 'root' })
export class Calculator {
  run<Name extends keyof Calculations>(
    name: Name,
    request: Parameters<Calculations[Name]>[0],
    abort: AbortSignal,
  ): Promise<ReturnType<Calculations[Name]>> {
    return new Promise((resolve, reject) => {
      const worker = new Worker(new URL('./calculations.worker', import.meta.url));
      const finish = (action: () => void) => {
        worker.terminate();
        action();
      };
      worker.onmessage = ({ data }) => finish(() => resolve(data));
      worker.onerror = ({ message }) => finish(() => reject(new Error(message)));
      abort.addEventListener('abort', () => finish(() => reject(abort.reason)));
      worker.postMessage({ name, request });
    });
  }
}
