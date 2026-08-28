declare module 'pdf-lib-encrypt' {
  export function configure(pdfLib: unknown): void;

  export function lock(
    bytes: Uint8Array,
    password: string,
    options?: { algo?: 'aes256' | 'rc4'; permissions?: number },
  ): Promise<Uint8Array>;

  export function unlockInPlace(pdfDoc: unknown, password: string): Promise<boolean>;
}
