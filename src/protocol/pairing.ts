import { Channel } from './channel';
import { computeSecret, publicParamsFromDer, publicParamsFromPem, Credentials } from './cert';
import { OuterMessage, STATUS_OK, ENCODING_HEX, ROLE_INPUT } from './proto';

export const PAIRING_PORT = 6467;

// Сопряжение: телевизор показывает 6-значный PIN, который вводит пользователь.
// getPin вызывается, когда телевизор готов принять PIN.
export async function pairTelevision(
  host: string,
  creds: Credentials,
  getPin: () => Promise<string>,
): Promise<void> {
  const ch = await Channel.connect(host, PAIRING_PORT, creds, OuterMessage);
  try {
    ch.send({
      protocol_version: 2,
      status: STATUS_OK,
      pairing_request: { service_name: 'atvremote', client_name: 'SpaceRemote' },
    });
    await expect(ch, 'pairing_request_ack');

    ch.send({
      protocol_version: 2,
      status: STATUS_OK,
      options: {
        preferred_role: ROLE_INPUT,
        input_encodings: [{ type: ENCODING_HEX, symbol_length: 6 }],
      },
    });
    await expect(ch, 'options');

    ch.send({
      protocol_version: 2,
      status: STATUS_OK,
      configuration: {
        encoding: { type: ENCODING_HEX, symbol_length: 6 },
        client_role: ROLE_INPUT,
      },
    });
    await expect(ch, 'configuration_ack');

    const pin = (await getPin()).trim();
    if (!/^[0-9a-fA-F]{6}$/.test(pin)) throw new Error('PIN должен состоять из 6 hex-символов');

    const client = publicParamsFromPem(creds.certPem);
    const server = publicParamsFromDer(ch.peerCertificateDer());
    const secret = computeSecret(client, server, pin);
    if (secret[0] !== parseInt(pin.slice(0, 2), 16)) {
      throw new Error('Неверный PIN. Посмотрите код на экране телевизора и попробуйте снова.');
    }

    ch.send({ protocol_version: 2, status: STATUS_OK, secret: { secret } });
    await expect(ch, 'secret_ack');
  } finally {
    ch.close();
  }
}

async function expect(ch: Channel, field: string): Promise<void> {
  const msg = await ch.next();
  if (msg.status !== STATUS_OK) {
    throw new Error(`Телевизор вернул ошибку сопряжения (статус ${msg.status})`);
  }
  const key = field.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
  if (msg[field] === undefined && msg[key] === undefined) {
    throw new Error(`Ожидали ${field}, получили другое сообщение`);
  }
}
