import { Channel } from './channel';
import { Credentials } from './cert';
import { RemoteMessage, ACTIVE_FEATURES, DIRECTION_SHORT } from './proto';

export const REMOTE_PORT = 6466;

// Сессия пульта: отвечает на служебные сообщения телевизора и отправляет нажатия клавиш.
export class RemoteSession {
  private closed = false;

  private constructor(private ch: Channel, private onClose: () => void) {
    this.loop();
  }

  static async connect(host: string, creds: Credentials, onClose: () => void): Promise<RemoteSession> {
    const ch = await Channel.connect(host, REMOTE_PORT, creds, RemoteMessage).catch((e) => {
      throw new Error(`подключение к порту 6466: ${e.message}`);
    });
    return new RemoteSession(ch, onClose);
  }

  press(keyCode: number): void {
    if (this.closed) throw new Error('Нет соединения с телевизором');
    this.ch.send({ remote_key_inject: { key_code: keyCode, direction: DIRECTION_SHORT } });
  }

  close(): void {
    this.closed = true;
    this.ch.close();
  }

  private async loop(): Promise<void> {
    try {
      for (;;) {
        const msg = await this.ch.next();
        if (msg.remote_configure) {
          this.ch.send({
            remote_configure: {
              code1: ACTIVE_FEATURES,
              device_info: {
                model: 'SpaceRemote',
                vendor: 'Apple',
                unknown1: 1,
                unknown2: '1',
                package_name: 'com.daulet.spaceremote',
                app_version: '1.0.0',
              },
            },
          });
        } else if (msg.remote_set_active) {
          this.ch.send({ remote_set_active: { active: ACTIVE_FEATURES } });
        } else if (msg.remote_ping_request) {
          this.ch.send({ remote_ping_response: { val1: msg.remote_ping_request.val1 } });
        }
      }
    } catch {
      // Соединение закрыто: сообщаем интерфейсу
    } finally {
      if (!this.closed) {
        this.closed = true;
        this.onClose();
      }
    }
  }
}
