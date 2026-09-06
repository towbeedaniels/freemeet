type RoomInfo = {
  hostIdentity?: string;
  passcode?: string;
};

const rooms = new Map<string, RoomInfo>();

function ensureRoom(name: string): RoomInfo {
  let info = rooms.get(name);
  if (!info) {
    info = {};
    rooms.set(name, info);
  }
  return info;
}

export function getRoomInfo(name: string): RoomInfo {
  return rooms.get(name) ?? {};
}

export function setHostIdentity(name: string, identity: string) {
  ensureRoom(name).hostIdentity = identity;
}

export function getHostIdentity(name: string): string | undefined {
  return ensureRoom(name).hostIdentity;
}

export function isHost(name: string, identity: string): boolean {
  return getHostIdentity(name) === identity;
}

export function setPasscode(name: string, passcode: string) {
  ensureRoom(name).passcode = passcode;
}

export function clearPasscode(name: string) {
  const info = rooms.get(name);
  if (info) info.passcode = undefined;
}

export function isLocked(name: string): boolean {
  return Boolean(getRoomInfo(name).passcode);
}

export function verifyPasscode(name: string, passcode: string): boolean {
  const info = rooms.get(name);
  if (!info?.passcode) return true;
  return info.passcode === passcode;
}