import * as protobuf from 'protobufjs';

// Поля взяты из открытых описаний протокола (polo для сопряжения, remotemessage для пульта).
const POLO_PROTO = `
syntax = "proto2";
package polo;

message OuterMessage {
  enum Status {
    STATUS_OK = 200;
    STATUS_ERROR = 400;
    STATUS_BAD_CONFIGURATION = 401;
    STATUS_BAD_SECRET = 402;
  }
  required uint32 protocol_version = 1 [default = 1];
  required Status status = 2;
  optional PairingRequest pairing_request = 10;
  optional PairingRequestAck pairing_request_ack = 11;
  optional Options options = 20;
  optional Configuration configuration = 30;
  optional ConfigurationAck configuration_ack = 31;
  optional Secret secret = 40;
  optional SecretAck secret_ack = 41;
}
message PairingRequest {
  required string service_name = 1;
  optional string client_name = 2;
}
message PairingRequestAck {
  optional string server_name = 1;
}
message Options {
  message Encoding {
    enum EncodingType {
      ENCODING_TYPE_UNKNOWN = 0;
      ENCODING_TYPE_ALPHANUMERIC = 1;
      ENCODING_TYPE_NUMERIC = 2;
      ENCODING_TYPE_HEXADECIMAL = 3;
      ENCODING_TYPE_QRCODE = 4;
    }
    required EncodingType type = 1;
    required uint32 symbol_length = 2;
  }
  enum RoleType {
    ROLE_TYPE_UNKNOWN = 0;
    ROLE_TYPE_INPUT = 1;
    ROLE_TYPE_OUTPUT = 2;
  }
  repeated Encoding input_encodings = 1;
  repeated Encoding output_encodings = 2;
  optional RoleType preferred_role = 3;
}
message Configuration {
  required Options.Encoding encoding = 1;
  required Options.RoleType client_role = 2;
}
message ConfigurationAck {}
message Secret {
  required bytes secret = 1;
}
message SecretAck {
  required bytes secret = 1;
}
`;

const REMOTE_PROTO = `
syntax = "proto3";
package remote;

message RemoteDeviceInfo {
  string model = 1;
  string vendor = 2;
  int32 unknown1 = 3;
  string unknown2 = 4;
  string package_name = 5;
  string app_version = 6;
}
message RemoteConfigure {
  int32 code1 = 1;
  RemoteDeviceInfo device_info = 2;
}
message RemoteSetActive {
  int32 active = 1;
}
message RemoteError {
  bool value = 1;
}
message RemotePingRequest {
  int32 val1 = 1;
  int32 val2 = 2;
}
message RemotePingResponse {
  int32 val1 = 1;
}
message RemoteKeyInject {
  RemoteKeyCode key_code = 1;
  RemoteDirection direction = 2;
}
message RemoteAppLinkLaunchRequest {
  string app_link = 1;
}
message RemoteAppInfo {
  int32 counter = 1;
  string label = 10;
  string app_package = 12;
}
message RemoteTextFieldStatus {
  int32 counter_field = 1;
  string value = 2;
  int32 start = 3;
  int32 end = 4;
  int32 int5 = 5;
  string label = 6;
}
message RemoteImeKeyInject {
  RemoteAppInfo app_info = 1;
  RemoteTextFieldStatus text_field_status = 2;
}
message RemoteImeShowRequest {
  RemoteTextFieldStatus remote_text_field_status = 2;
}
message RemoteImeObject {
  int32 start = 1;
  int32 end = 2;
  string value = 3;
}
message RemoteEditInfo {
  int32 insert = 1;
  RemoteImeObject text_field_status = 2;
}
message RemoteImeBatchEdit {
  int32 ime_counter = 1;
  int32 field_counter = 2;
  repeated RemoteEditInfo edit_info = 3;
}
message RemoteMessage {
  RemoteConfigure remote_configure = 1;
  RemoteSetActive remote_set_active = 2;
  RemoteError remote_error = 3;
  RemotePingRequest remote_ping_request = 8;
  RemotePingResponse remote_ping_response = 9;
  RemoteKeyInject remote_key_inject = 10;
  RemoteImeKeyInject remote_ime_key_inject = 20;
  RemoteImeBatchEdit remote_ime_batch_edit = 21;
  RemoteImeShowRequest remote_ime_show_request = 22;
  RemoteAppLinkLaunchRequest remote_app_link_launch_request = 90;
}
enum RemoteDirection {
  UNKNOWN_DIRECTION = 0;
  START_LONG = 1;
  END_LONG = 2;
  SHORT = 3;
}
enum RemoteKeyCode {
  KEYCODE_UNKNOWN = 0;
  KEYCODE_HOME = 3;
  KEYCODE_BACK = 4;
  KEYCODE_0 = 7;
  KEYCODE_1 = 8;
  KEYCODE_2 = 9;
  KEYCODE_3 = 10;
  KEYCODE_4 = 11;
  KEYCODE_5 = 12;
  KEYCODE_6 = 13;
  KEYCODE_7 = 14;
  KEYCODE_8 = 15;
  KEYCODE_9 = 16;
  KEYCODE_DPAD_UP = 19;
  KEYCODE_DPAD_DOWN = 20;
  KEYCODE_DPAD_LEFT = 21;
  KEYCODE_DPAD_RIGHT = 22;
  KEYCODE_DPAD_CENTER = 23;
  KEYCODE_VOLUME_UP = 24;
  KEYCODE_VOLUME_DOWN = 25;
  KEYCODE_POWER = 26;
  KEYCODE_ENTER = 66;
  KEYCODE_SEARCH = 84;
  KEYCODE_MENU = 82;
  KEYCODE_MEDIA_PLAY_PAUSE = 85;
  KEYCODE_MEDIA_NEXT = 87;
  KEYCODE_MEDIA_PREVIOUS = 88;
  KEYCODE_MEDIA_REWIND = 89;
  KEYCODE_MEDIA_FAST_FORWARD = 90;
  KEYCODE_INFO = 165;
  KEYCODE_CHANNEL_UP = 166;
  KEYCODE_CHANNEL_DOWN = 167;
  KEYCODE_SETTINGS = 176;
  KEYCODE_TV_INPUT = 178;
  KEYCODE_VOLUME_MUTE = 164;
}
`;

const polo = protobuf.parse(POLO_PROTO, { keepCase: true }).root;
const remote = protobuf.parse(REMOTE_PROTO, { keepCase: true }).root;

export const OuterMessage = polo.lookupType('polo.OuterMessage');
export const RemoteMessage = remote.lookupType('remote.RemoteMessage');

// Числовые значения из enum, чтобы не зависеть от поиска вложенных типов.
export const STATUS_OK = 200;
export const ENCODING_HEX = 3;
export const ROLE_INPUT = 1;
export const DIRECTION_SHORT = 3;

// Битовые флаги функций пульта: PING | KEY | IME | POWER | VOLUME | APP_LINK.
// IME (4) нужен, чтобы телевизор присылал состояние текстового поля и принимал введённый текст.
export const ACTIVE_FEATURES = 1 | 2 | 4 | 32 | 64 | 512;
