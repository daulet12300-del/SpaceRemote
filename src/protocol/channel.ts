import TcpSocket from 'react-native-tcp-socket';
import * as forge from 'node-forge';
import { Buffer } from 'buffer';
import { encodeFrame, FrameReader } from './framing';
import type { Credentials } from './cert';

type Waiter = { resolve: (m: any) => void; reject: (e: Error) => void };

// Одно TLS-соединение с телевизором: отправка и получение protobuf-сообщений с очередью.
export class Channel {
  private reader: FrameReader;
  private queue: any[] = [];
  private waiters: Waiter[] = [];
  private failure: Error | null = null;

  constructor(private socket: any, private type: any) {
    this.reader = new FrameReader((frame) => this.push(this.type.decode(frame)));
    socket.on('data', (data: any) => this.reader.push(new Uint8Array(data)));
    socket.on('error', (err: any) => this.fail(new Error(describe(err))));
    socket.on('close', () => this.fail(new Error('телевизор закрыл соединение')));
  }

  static connect(host: string, port: number, creds: Credentials, type: any): Promise<Channel> {
    return new Promise((resolve, reject) => {
      // connectTLS — документированный способ открыть TLS-соединение в react-native-tcp-socket.
      const socket: any = (TcpSocket as any).connectTLS(
        {
          host,
          port,
          key: creds.keyPem,
          cert: creds.certPem,
          rejectUnauthorized: false,
        },
        () => resolve(new Channel(socket, type)),
      );
      socket.on('error', (err: any) => reject(new Error(describe(err))));
    });
  }

  send(message: object): void {
    const bytes = this.type.encode(this.type.create(message)).finish();
    this.socket.write(Buffer.from(encodeFrame(bytes)));
  }

  next(): Promise<any> {
    if (this.queue.length) return Promise.resolve(this.queue.shift());
    if (this.failure) return Promise.reject(this.failure);
    return new Promise((resolve, reject) => this.waiters.push({ resolve, reject }));
  }

  // На iOS getPeerCertificate асинхронный (возвращает Promise), поэтому его нужно ждать.
  // Открытый ключ телевизора берём из поля pubkey (DER RSAPublicKey в base64).
  async peerPublicParams(): Promise<{ n: string; e: string }> {
    const info = await this.socket.getPeerCertificate();
    if (!info) throw new Error('телевизор не отдал сертификат TLS');
    if (info.pubkey) {
      const der = Buffer.from(String(info.pubkey), 'base64').toString('binary');
      // RSAPublicKey ::= SEQUENCE { modulus INTEGER, publicExponent INTEGER }
      const seq: any = forge.asn1.fromDer(der);
      return { n: intToHex(seq.value[0].value), e: intToHex(seq.value[1].value) };
    }
    if (info.modulus && info.exponent) {
      return { n: stripHex(info.modulus), e: stripHex(info.exponent) };
    }
    throw new Error('в сертификате телевизора нет открытого ключа');
  }

  close(): void {
    try {
      this.socket.destroy();
    } catch {
      // уже закрыто
    }
  }

  private push(message: any): void {
    const waiter = this.waiters.shift();
    if (waiter) waiter.resolve(message);
    else this.queue.push(message);
  }

  private fail(err: Error): void {
    this.failure = this.failure ?? err;
    while (this.waiters.length) this.waiters.shift()!.reject(this.failure);
  }
}

function describe(err: any): string {
  if (!err) return 'неизвестная ошибка';
  const parts = [err.code, err.message].filter(Boolean);
  return parts.length ? parts.join(': ') : String(err);
}

function stripHex(value: string): string {
  let v = String(value).replace(/^0x/i, '').replace(/:/g, '').toLowerCase();
  v = v.replace(/^0+(?=.)/, '');
  return v;
}

function intToHex(bytes: string): string {
  return forge.util.bytesToHex(bytes).replace(/^0+(?=.)/, '');
}
