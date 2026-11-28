import { Channel } from './channel';
import { Credentials } from './cert';
import { RemoteMessage, ACTIVE_FEATURES, DIRECTION_SHORT } from './proto';

export const REMOTE_PORT = 6466;

export type FieldStatus = { label: string; value: string };

type Options = {
  onClose: () => void;
  onField: (status: FieldStatus | null) => void;
};

// Сессия пульта: служебные сообщения, нажатия клавиш и ввод текста в поле на телевизоре.
export class RemoteSession {
  private alive = true;
  private imeCounter = 0;
  private fieldCounter = 0;

  private constructor(private ch: Channel, private opts: Options) {
    this.loop();
  }

  static async connect(host: string, creds: Credentials, opts: Options): Promise<RemoteSession> {
    const ch = await Channel.connect(host, REMOTE_PORT, creds, RemoteMessage).catch((e) => {
      throw new Error(`подключение к порту 6466: ${e.message}`);
    });
    return new RemoteSession(ch, opts);
  }

  isAlive(): boolean {
    return this.alive;
  }

  // Открыто ли текстовое поле на телевизоре, в которое можно вставить текст.
  isTextReady(): boolean {
    return this.alive && this.fieldCounter > 0;
  }

  press(keyCode: number): boolean {
    if (!this.alive) return false;
    try {
      this.ch.send({ remote_key_inject: { key_code: keyCode, direction: DIRECTION_SHORT } });
      return true;
    } catch {
      this.markDead();
      return false;
    }
  }

  // Вставляет строку в текущее поле на телевизоре одним сообщением (поддерживает кириллицу).
  sendText(text: string): boolean {
    if (!this.alive || !text) return false;
    try {
      this.ch.send({
        remote_ime_batch_edit: {
          ime_counter: this.imeCounter,
          field_counter: this.fieldCounter,
          edit_info: [
            {
              insert: 1,
              text_field_status: { start: text.length, end: text.length, value: text },
            },
          ],
        },
      });
      return true;
    } catch {
      this.markDead();
      return false;
    }
  }

  close(): void {
    this.alive = false;
    this.ch.close();
  }

  private markDead(): void {
    if (!this.alive) return;
    this.alive = false;
    this.ch.close();
    this.opts.onClose();
  }

  private reportField(tf: any): void {
    if (!tf) return;
    this.fieldCounter = tf.counter_field || this.fieldCounter;
    this.opts.onField({ label: tf.label || '', value: tf.value || '' });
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
                app_version: '1.2.0',
              },
            },
          });
        } else if (msg.remote_set_active) {
          this.ch.send({ remote_set_active: { active: ACTIVE_FEATURES } });
        } else if (msg.remote_ping_request) {
          this.ch.send({ remote_ping_response: { val1: msg.remote_ping_request.val1 } });
        } else if (msg.remote_ime_key_inject) {
          const inj = msg.remote_ime_key_inject;
          if (inj.app_info?.counter) this.imeCounter = inj.app_info.counter;
          this.reportField(inj.text_field_status);
        } else if (msg.remote_ime_show_request) {
          this.reportField(msg.remote_ime_show_request.remote_text_field_status);
        } else if (msg.remote_ime_batch_edit) {
          const b = msg.remote_ime_batch_edit;
          if (!this.imeCounter) this.imeCounter = b.ime_counter;
          if (!this.fieldCounter) this.fieldCounter = b.field_counter;
        }
      }
    } catch {
      // Соединение оборвалось
    } finally {
      this.markDead();
    }
  }
}
