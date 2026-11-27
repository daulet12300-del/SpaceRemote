import * as forge from 'node-forge';

export type Credentials = { certPem: string; keyPem: string };

// Клиентский сертификат нужен телевизору, чтобы связать пульт с ним.
// Генерируется один раз и сохраняется на телефоне.
export function generateCredentials(): Credentials {
  const keys = forge.pki.rsa.generateKeyPair({ bits: 2048, e: 0x10001 });
  const cert = forge.pki.createCertificate();
  cert.publicKey = keys.publicKey;
  cert.serialNumber = '01' + Date.now().toString(16);
  cert.validity.notBefore = new Date();
  cert.validity.notAfter = new Date();
  cert.validity.notAfter.setFullYear(cert.validity.notBefore.getFullYear() + 20);
  const attrs = [{ name: 'commonName', value: 'SpaceRemote' }];
  cert.setSubject(attrs);
  cert.setIssuer(attrs);
  cert.sign(keys.privateKey, forge.md.sha256.create());
  return {
    certPem: forge.pki.certificateToPem(cert),
    keyPem: forge.pki.privateKeyToPem(keys.privateKey),
  };
}

// Модуль и экспонента в виде hex без лишних ведущих байтов, как в эталонной реализации.
export function publicParamsFromPem(certPem: string): { n: string; e: string } {
  const cert = forge.pki.certificateFromPem(certPem);
  return publicParams(cert);
}

export function publicParamsFromDer(der: Uint8Array): { n: string; e: string } {
  let binary = '';
  for (let i = 0; i < der.length; i++) binary += String.fromCharCode(der[i]);
  const cert = forge.pki.certificateFromAsn1(forge.asn1.fromDer(binary));
  return publicParams(cert);
}

function publicParams(cert: forge.pki.Certificate): { n: string; e: string } {
  const pk = cert.publicKey as forge.pki.rsa.PublicKey;
  return { n: pk.n.toString(16), e: pk.e.toString(16) };
}

// SHA-256 от (модуль клиента, экспонента клиента, модуль сервера, экспонента сервера, последние 2 байта PIN).
export function computeSecret(
  client: { n: string; e: string },
  server: { n: string; e: string },
  pin: string,
): Uint8Array {
  const md = forge.md.sha256.create();
  const feed = (hex: string) => md.update(forge.util.hexToBytes(padEven(hex)), 'raw');
  feed(client.n);
  feed(client.e);
  feed(server.n);
  feed(server.e);
  md.update(forge.util.hexToBytes(pin.slice(2)), 'raw');
  const digest = md.digest().getBytes();
  const out = new Uint8Array(digest.length);
  for (let i = 0; i < digest.length; i++) out[i] = digest.charCodeAt(i);
  return out;
}

function padEven(hex: string): string {
  return hex.length % 2 ? '0' + hex : hex;
}
