// src/types/ai-rsc.d.ts
declare module 'ai/rsc' {
  export function createStreamableValue<T = any>(initialValue: T): {
    value: any;
    update: (chunk: any) => void;
    done: (final?: any) => void;
  };

  // readStreamableValue is used by the client to iterate stream deltas.
  export function readStreamableValue(streamable: any): AsyncIterable<any>;
}
