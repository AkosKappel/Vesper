import { Component } from '@angular/core';

@Component({
  selector: 'app-tonight',
  template: `
    <main class="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center gap-4 px-6">
      <h1 class="text-5xl font-semibold tracking-tight text-star">Vesper</h1>
      <p class="text-xl text-slate-300">See what is worth looking up for tonight.</p>
    </main>
  `,
})
export class Tonight {}
