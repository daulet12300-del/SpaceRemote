// Каждое сообщение Android TV Remote передаётся как varint-длина + protobuf-байты.

export function encodeFrame(payload: Uint8Array): Uint8Array {
  const header: number[] = [];
  let n = payload.length;
  do {
    let b = n & 0x7f;
    n >>>= 7;
    if (n) b |= 0x80;
    header.push(b);
  } while (n);
  const out = new Uint8Array(header.length + payload.length);
  out.set(header, 0);
  out.set(payload, header.length);
  return out;
}

export class FrameReader {
  private buf: Uint8Array = new Uint8Array(0);

  constructor(private onFrame: (frame: Uint8Array) => void) {}

  push(chunk: Uint8Array): void {
    const merged = new Uint8Array(this.buf.length + chunk.length);
    merged.set(this.buf, 0);
    merged.set(chunk, this.buf.length);
    this.buf = merged;

    for (;;) {
      let shift = 0;
      let len = 0;
      let pos = 0;
      let complete = false;
      while (pos < this.buf.length) {
        const b = this.buf[pos++];
        len |= (b & 0x7f) << shift;
        shift += 7;
        if (!(b & 0x80)) {
          complete = true;
          break;
        }
      }
      if (!complete || this.buf.length < pos + len) return;
      const frame = this.buf.slice(pos, pos + len);
      this.buf = this.buf.slice(pos + len);
      this.onFrame(frame);
    }
  }
}
